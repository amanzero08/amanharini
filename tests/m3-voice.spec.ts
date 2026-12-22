import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

type MockMediaOptions = {
  denyPermission?: boolean;
  noMediaRecorder?: boolean;
  delayMs?: number;
  failOnce?: boolean;
};

function installMockMediaScript() {
  return ({ denyPermission, noMediaRecorder, delayMs, failOnce }: MockMediaOptions) => {
    const win = window as unknown as {
      __M3_TRACK_STOP_COUNT__: number;
      __AMANHARINI_TEST_STT__?: { delayMs?: number; failOnce?: boolean };
      MediaRecorder?: unknown;
    };
    win.__M3_TRACK_STOP_COUNT__ = 0;
    win.__AMANHARINI_TEST_STT__ = { delayMs, failOnce };

    if (noMediaRecorder) {
      Object.defineProperty(window, "MediaRecorder", { value: undefined, configurable: true });
      return;
    }

    const mockDevices = {
      getUserMedia: async () => {
        if (denyPermission) {
          throw new DOMException("Permission denied", "NotAllowedError");
        }
        return {
          getTracks: () => [
            {
              stop: () => {
                win.__M3_TRACK_STOP_COUNT__ += 1;
              },
            },
          ],
        };
      },
    };
    Object.defineProperty(navigator, "mediaDevices", { value: mockDevices, configurable: true });

    class MockMediaRecorder {
      state = "inactive";
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      static isTypeSupported() {
        return true;
      }
      start() {
        this.state = "recording";
      }
      stop() {
        this.state = "inactive";
        this.ondataavailable?.({ data: new Blob(["synthetic-audio"], { type: "audio/webm" }) });
        this.onstop?.();
      }
    }
    Object.defineProperty(window, "MediaRecorder", { value: MockMediaRecorder, configurable: true });
  };
}

async function signUpToApp(page: import("@playwright/test").Page) {
  const email = `m3-${randomUUID()}@example.com`;
  await page.goto("/login");
  await page.getByRole("button", { name: "Belum punya akun? Daftar" }).click();
  await page.getByLabel("Email sintetis").fill(email);
  await page.getByLabel("Kata sandi").fill("SyntheticPassword123!");
  await page.getByRole("button", { name: "Daftar" }).click();
  await expect(page).toHaveURL(/\/app$/);
}

test.describe("M3 Voice P0: Data T09-01..T09-09 Lifecycle & Cleanup", () => {
  test("T09-01 & T09-02: permission denied and unavailable device preserve draft and allow manual fallback", async ({ browser }) => {
    const ctx1 = await browser.newContext();
    const page1 = await ctx1.newPage();
    await page1.addInitScript(installMockMediaScript(), { denyPermission: true });
    await signUpToApp(page1);

    await page1.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)").fill("Draf manual tetap aman");
    await page1.getByRole("button", { name: "Mulai rekam suara" }).click();
    await expect(page1.getByText("Izin mikrofon ditolak.")).toBeVisible();
    await expect(page1.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)")).toHaveValue("Draf manual tetap aman");
    await ctx1.close();

    const ctx2 = await browser.newContext();
    const page2 = await ctx2.newPage();
    await page2.addInitScript(installMockMediaScript(), { noMediaRecorder: true });
    await signUpToApp(page2);

    await page2.getByRole("button", { name: "Mulai rekam suara" }).click();
    await expect(page2.getByText("Rekam suara tidak tersedia di browser ini.")).toBeVisible();
    await page2.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)").fill("Fallback manual berhasil");
    await page2.getByRole("button", { name: "Simpan", exact: true }).click();
    await expect(page2.getByText("Fallback manual berhasil")).toBeVisible();
    await ctx2.close();
  });

  test("T09-03, T09-07 & T09-09: record, stop, review/edit, explicit save with voice_transcript, track cleanup, and no logging", async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const consoleMessages: string[] = [];
    page.on("console", (msg) => consoleMessages.push(msg.text()));

    await page.addInitScript(installMockMediaScript(), { delayMs: 20 });
    await signUpToApp(page);

    await page.getByRole("button", { name: "Mulai rekam suara" }).click();
    await expect(page.getByRole("button", { name: "Stop & proses" })).toBeVisible();
    await page.getByRole("button", { name: "Stop & proses" }).click();

    const reviewBox = page.getByLabel("Tinjau & edit transkrip sebelum masuk ke draf");
    await expect(reviewBox).toBeVisible();
    await reviewBox.fill("Transkrip suara sintetis yang sudah ditinjau");
    await page.getByRole("button", { name: "Masukkan ke draf" }).click();

    await expect(page.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)")).toHaveValue("Transkrip suara sintetis yang sudah ditinjau");
    await page.getByRole("button", { name: "Simpan", exact: true }).click();
    await expect(page.getByText("Catatan sintetis tersimpan di database lokal.")).toBeVisible();

    const listRes = await page.request.get("/api/journal");
    const { entries } = await listRes.json();
    expect(entries[0].source_type).toBe("voice_transcript");

    const stopCount = await page.evaluate(() => (window as unknown as { __M3_TRACK_STOP_COUNT__: number }).__M3_TRACK_STOP_COUNT__);
    expect(stopCount).toBe(1);

    // T09-09: No transcript or audio string logged to console
    expect(consoleMessages.join("\n")).not.toContain("Transkrip suara sintetis");
    expect(consoleMessages.join("\n")).not.toContain("synthetic-audio");
    await ctx.close();
  });

  test("T09-04, T09-05, T09-06 & T09-08: cancel during record/transcribe, failure + retry, and unmount cleanup", async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.addInitScript(installMockMediaScript(), { delayMs: 250, failOnce: true });
    await signUpToApp(page);

    await page.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)").fill("Draf awal");

    // T09-04: Cancel during recording
    await page.getByRole("button", { name: "Mulai rekam suara" }).click();
    await page.getByRole("button", { name: "Batal rekam" }).click();
    await expect(page.getByText("Rekaman atau transkripsi dibatalkan; audio sementara dibersihkan.")).toBeVisible();
    await expect(page.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)")).toHaveValue("Draf awal");

    // T09-06: Failure preserves draft, then Retry succeeds
    await page.getByRole("button", { name: "Mulai rekam suara" }).click();
    await page.getByRole("button", { name: "Stop & proses" }).click();
    await expect(page.getByText("Simulasi kegagalan transkripsi lokal.")).toBeVisible();
    await expect(page.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)")).toHaveValue("Draf awal");

    await page.getByRole("button", { name: "Coba transkrip ulang" }).click();
    await expect(page.getByLabel("Tinjau & edit transkrip sebelum masuk ke draf")).toBeVisible();
    await page.getByRole("button", { name: "Buang transkrip" }).click();

    // T09-05: Cancel during transcription aborts in-flight request
    await page.getByRole("button", { name: "Mulai rekam suara" }).click();
    await page.getByRole("button", { name: "Stop & proses" }).click();
    await page.getByRole("button", { name: "Batalkan transkripsi" }).click();
    await expect(page.getByText("Rekaman atau transkripsi dibatalkan; audio sementara dibersihkan.")).toBeVisible();
    await page.waitForTimeout(300);
    await expect(page.getByLabel("Tinjau & edit transkrip sebelum masuk ke draf")).toHaveCount(0);

    // T09-08: Unmount cleanup stops active tracks when navigating away
    await page.getByRole("button", { name: "Mulai rekam suara" }).click();
    await expect(page.getByRole("button", { name: "Stop & proses" })).toBeVisible();
    const beforeUnmountStops = await page.evaluate(() => (window as unknown as { __M3_TRACK_STOP_COUNT__: number }).__M3_TRACK_STOP_COUNT__);
    await page.goto("/");
    // Verify we navigated cleanly; evaluate on new page isn't needed—let's test unmount within /app via opening detail instead!
    await page.goto("/app");
    await page.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)").fill("Catatan untuk unmount test");
    await page.getByRole("button", { name: "Simpan", exact: true }).click();
    await expect(page.getByText("Catatan untuk unmount test")).toBeVisible();
    await page.getByRole("button", { name: "Today" }).click();
    await page.getByRole("button", { name: "Mulai rekam suara" }).click();
    const stopsBeforeDetail = await page.evaluate(() => (window as unknown as { __M3_TRACK_STOP_COUNT__: number }).__M3_TRACK_STOP_COUNT__);
    await page.getByRole("button", { name: "Journal" }).click();
    await expect(page.getByRole("heading", { name: "Arsip Catatan Pribadi" })).toBeVisible();
    const stopsAfterDetail = await page.evaluate(() => (window as unknown as { __M3_TRACK_STOP_COUNT__: number }).__M3_TRACK_STOP_COUNT__);
    expect(stopsAfterDetail).toBeGreaterThan(stopsBeforeDetail);
    expect(beforeUnmountStops).toBeGreaterThanOrEqual(3);

    await ctx.close();
  });
});
