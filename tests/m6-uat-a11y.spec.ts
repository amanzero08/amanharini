import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

test.describe("M6 Local Synthetic UAT & Accessibility Hardening", () => {
  for (const viewport of [
    { name: "mobile-375", width: 375, height: 812 },
    { name: "desktop-1280", width: 1280, height: 800 },
  ]) {
    test(`responsive layout, labels, headings, and disabled states at ${viewport.name}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
      const page = await ctx.newPage();

      await page.goto("/login");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const loginOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(loginOverflow).toBe(false);

      const email = `m6-a11y-${randomUUID()}@example.com`;
      await page.getByRole("button", { name: "Belum punya akun? Daftar" }).click();
      await page.getByLabel("Email sintetis").fill(email);
      await page.getByLabel("Kata sandi").fill("SyntheticPassword123!");
      await page.getByRole("button", { name: "Daftar" }).click();
      await expect(page).toHaveURL(/\/app$/);

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("button", { name: "Simpan", exact: true })).toBeDisabled();
      await expect(page.getByRole("button", { name: "Hapus akun dan data" })).toHaveCount(0); // inside closed <details>

      // Every visible input/textarea must have a non-empty accessible label
      const unlabeledCount = await page.evaluate(() => {
        const fields = Array.from(document.querySelectorAll("input, textarea"));
        return fields.filter((el) => {
          const style = window.getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") return false;
          const id = el.getAttribute("id");
          const hasLabel = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
          const wrappedByLabel = Boolean(el.closest("label"));
          const hasAria = Boolean(el.getAttribute("aria-label") || el.getAttribute("aria-labelledby"));
          return !hasLabel && !wrappedByLabel && !hasAria;
        }).length;
      });
      expect(unlabeledCount).toBe(0);

      // Expand profile & delete <details> in Me tab and check zero horizontal overflow
      await page.getByRole("button", { name: "Me" }).click();
      await expect(page.getByRole("button", { name: "Hapus akun dan data" })).toHaveCount(0); // inside closed <details>
      await page.getByText("Pengaturan Profil (Lokal)").click();
      await page.locator("summary", { hasText: "Hapus akun dan data" }).click();
      await expect(page.getByRole("button", { name: "Hapus akun dan data" })).toBeDisabled();

      const appOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(appOverflow).toBe(false);

      await ctx.close();
    });
  }

  test("keyboard-only journey, profile settings validation/persistence, and accessible inline editing", async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();

    const email = `m6-kbd-${randomUUID()}@example.com`;
    await page.goto("/login");
    await page.getByRole("button", { name: "Belum punya akun? Daftar" }).click();

    await page.getByLabel("Email sintetis").focus();
    await page.keyboard.type(email);
    await page.keyboard.press("Tab");
    await page.keyboard.type("SyntheticPassword123!");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/app$/);

    // Keyboard create entry
    const draftBox = page.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)");
    await draftBox.focus();
    await page.keyboard.type("Catatan UAT keyboard M6");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.getByText("Catatan sintetis tersimpan di database lokal.")).toBeVisible();

    // Accessible inline edit label
    await page.getByRole("button", { name: "Edit" }).click();
    await expect(page.getByLabel("Edit catatan")).toBeVisible();
    await page.getByRole("button", { name: "Batal" }).click();

    // Profile settings validation & persistence
    const origin = new URL(page.url()).origin;
    const badTz = await page.request.patch("/api/settings/profile", {
      headers: { Origin: origin },
      data: { displayName: "Uji M6", timezone: "Invalid/Zone", locale: "id-ID" },
    });
    expect(badTz.status()).toBe(400);

    await page.getByRole("button", { name: "Me" }).click();
    await page.getByText("Pengaturan Profil (Lokal)").click();
    await page.getByLabel("Nama tampilan (opsional)").fill("Penguji Sintetis M6");
    await page.getByRole("button", { name: "Simpan profil" }).click();
    await expect(page.getByText("Pengaturan profil lokal disimpan.")).toBeVisible();

    await page.reload();
    await page.getByRole("button", { name: "Me" }).click();
    await page.getByText("Pengaturan Profil (Lokal)").click();
    await expect(page.getByLabel("Nama tampilan (opsional)")).toHaveValue("Penguji Sintetis M6");

    await ctx.close();
  });
});
