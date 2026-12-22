import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { buildTelemetryEvent } from "../src/lib/telemetry/ops";

async function signUpToApp(page: import("@playwright/test").Page, prefix: string, password = "SyntheticPassword123!") {
  const email = `${prefix}-${randomUUID()}@example.com`;
  await page.goto("/login");
  await page.getByRole("button", { name: "Belum punya akun? Daftar" }).click();
  await page.getByLabel("Email sintetis").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Daftar" }).click();
  await expect(page).toHaveURL(/\/app$/);
  return { email, password, origin: new URL(page.url()).origin };
}

test.describe("M5 Data Rights & Operations: Data T07, T08, T10 & Telemetry", () => {
  test("telemetry helper enforces strict allowlist and rejects sensitive keys", () => {
    const ok = buildTelemetryEvent("export.downloaded", { status_code: 200, outcome: "success", include_ai: false });
    expect(ok.event).toBe("export.downloaded");
    expect(ok.status_code).toBe(200);

    for (const forbidden of ["content", "transcript", "query", "snippet", "email", "password", "token", "body", "authorization", "cookie"]) {
      expect(() => buildTelemetryEvent("api.error", { [forbidden]: "sensitive" })).toThrow(/Prohibited telemetry metadata key/);
    }
  });

  test("Data T07: owner-only JSON export with/without AI, deleted exclusion, and cross-account isolation", async ({ browser, request }) => {
    expect((await request.post("/api/export", { data: { includeAi: false } })).status()).toBe(403);

    const ctxA = await browser.newContext();
    const pageA = await ctxA.newPage();
    const { origin } = await signUpToApp(pageA, "m5-exp-a");

    expect((await request.post("/api/export", { headers: { Origin: origin }, data: { includeAi: false } })).status()).toBe(401);

    await pageA.request.patch("/api/settings/ai", { headers: { Origin: origin }, data: { aiEnabled: true } });

    const activeRes = await pageA.request.post("/api/journal", { headers: { Origin: origin }, data: { content: "Catatan aktif ekspor" } });
    const activeEntry = (await activeRes.json()).entry;
    await pageA.request.post(`/api/journal/${activeEntry.id}/continuations`, {
      headers: { Origin: origin },
      data: { content: "Lanjutan aktif ekspor" },
    });
    await pageA.request.post(`/api/journal/${activeEntry.id}/reflection`, {
      headers: { Origin: origin },
      data: { idempotencyKey: randomUUID() },
    });

    const deletedRes = await pageA.request.post("/api/journal", { headers: { Origin: origin }, data: { content: "Catatan terhapus ekspor" } });
    const deletedEntry = (await deletedRes.json()).entry;
    await pageA.request.patch(`/api/journal/${deletedEntry.id}`, {
      headers: { Origin: origin },
      data: { action: "delete", expectedVersion: 1 },
    });

    // Seed Account B entry that must NEVER appear in A's export
    const ctxB = await browser.newContext();
    const pageB = await ctxB.newPage();
    await signUpToApp(pageB, "m5-exp-b");
    await pageB.request.post("/api/journal", { headers: { Origin: origin }, data: { content: "Rahasia B tidak boleh diekspor A" } });

    // Export without AI
    const expNoAi = await pageA.request.post("/api/export", { headers: { Origin: origin }, data: { includeAi: false } });
    expect(expNoAi.status()).toBe(200);
    expect(expNoAi.headers()["cache-control"]).toBe("no-store");
    expect(expNoAi.headers()["x-content-type-options"]).toBe("nosniff");
    const jsonNoAi = await expNoAi.json();
    expect(jsonNoAi.schema_version).toBe("amanharini.export.v1");
    expect(jsonNoAi.include_ai).toBe(false);
    expect(jsonNoAi.entries).toHaveLength(1);
    expect(jsonNoAi.entries[0].content).toBe("Catatan aktif ekspor");
    expect(jsonNoAi.entries[0].continuations).toHaveLength(1);
    expect(jsonNoAi.entries[0].ai_reflections).toBeUndefined();

    // Export with AI
    const expWithAi = await pageA.request.post("/api/export", { headers: { Origin: origin }, data: { includeAi: true } });
    expect(expWithAi.status()).toBe(200);
    const jsonWithAi = await expWithAi.json();
    expect(jsonWithAi.include_ai).toBe(true);
    expect(jsonWithAi.entries[0].ai_reflections).toHaveLength(1);

    // UI export download
    await pageA.getByRole("button", { name: "Me" }).click();
    const downloadPromise = pageA.waitForEvent("download");
    await pageA.getByRole("button", { name: "Unduh Ekspor JSON" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain("amanharini-export");

    await ctxA.close();
    await ctxB.close();
  });

  test("Data T08 & T10: reauth, partial-failure retry, post-logout non-enumerable receipt, and permanent purge", async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const { email, password, origin } = await signUpToApp(page, "m5-del");

    // Seed active and soft-deleted entries
    await page.request.post("/api/journal", { headers: { Origin: origin }, data: { content: "Aktif sebelum hapus akun" } });
    const delRes = await page.request.post("/api/journal", { headers: { Origin: origin }, data: { content: "Soft-deleted sebelum hapus akun" } });
    const delId = (await delRes.json()).entry.id;
    await page.request.patch(`/api/journal/${delId}`, { headers: { Origin: origin }, data: { action: "delete", expectedVersion: 1 } });

    // Wrong password -> 403 REAUTH_REQUIRED
    const badPass = await page.request.post("/api/account/delete", {
      headers: { Origin: origin },
      data: { password: "WrongPassword!", confirmation: "Hapus akun dan data" },
    });
    expect(badPass.status()).toBe(403);

    // Simulated partial failure -> 500, session revoked, status receipt available post-logout, retry completes idempotently
    const failDel = await page.request.post("/api/account/delete", {
      headers: { Origin: origin },
      data: { password, confirmation: "Hapus akun dan data", simulatePartialFailure: true },
    });
    expect(failDel.status()).toBe(500);
    const failJson = await failDel.json();
    expect(failJson.status).toBe("failed");
    expect(failJson.requestId).toBeTruthy();
    expect(failJson.receiptToken).toBeTruthy();

    // Session is immediately revoked
    expect((await page.request.get("/api/journal")).status()).toBe(401);

    // Non-enumerable receipt: wrong token returns 404, valid token returns failed
    expect((await page.request.get(`/api/account/deletion-status?id=${failJson.requestId}&token=${"0".repeat(64)}`)).status()).toBe(404);
    const statusBeforeRetry = await page.request.get(`/api/account/deletion-status?id=${failJson.requestId}&token=${failJson.receiptToken}`);
    expect(statusBeforeRetry.status()).toBe(200);
    expect((await statusBeforeRetry.json()).status).toBe("failed");

    // Retry post-logout idempotently completes deletion
    const retryRes = await page.request.post("/api/account/deletion-status", {
      headers: { Origin: origin },
      data: { requestId: failJson.requestId, receiptToken: failJson.receiptToken },
    });
    expect(retryRes.status()).toBe(200);
    expect((await retryRes.json()).status).toBe("completed");

    // Repeated retry remains idempotent
    const repeatRetry = await page.request.post("/api/account/deletion-status", {
      headers: { Origin: origin },
      data: { requestId: failJson.requestId, receiptToken: failJson.receiptToken },
    });
    expect(repeatRetry.status()).toBe(200);
    expect((await repeatRetry.json()).status).toBe("completed");

    // Deleted account can no longer sign in
    await page.goto("/login");
    await page.getByLabel("Email sintetis").fill(email);
    await page.getByLabel("Kata sandi").fill(password);
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page.getByRole("status")).toContainText(/invalid/i);

    await ctx.close();
  });
});
