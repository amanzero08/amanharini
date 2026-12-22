import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("tema dan navigasi prototipe tetap responsif", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const theme = page.getByRole("button", { name: /Ubah tema tampilan/ });
  await theme.click();
  await theme.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Jurnal", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Jurnal" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test("tema eksplisit mengikuti pilihan meskipun sistem menggunakan tema gelap", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.getByRole("button", { name: /Ubah tema tampilan/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
});

test("catatan terakhir dapat dibuka dari Today tanpa meminta refleksi", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Belum punya akun? Daftar" }).click();
  await page.getByLabel("Email sintetis").fill(`ui-${randomUUID()}@example.com`);
  await page.getByLabel("Kata sandi").fill("SyntheticPassword123!");
  await page.getByRole("button", { name: "Daftar" }).click();
  await expect(page).toHaveURL(/\/app$/);
  await page.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)").fill("Momen fiktif untuk tampilan Today");
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect(page.getByRole("status").first()).toContainText("Catatan sintetis tersimpan di database lokal.");
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(page.getByText("Momen fiktif untuk tampilan Today")).toBeVisible();
  await page.getByRole("button", { name: "Buka catatan terakhir" }).click();
  await expect(page.getByRole("heading", { name: "Detail Catatan" })).toBeVisible();
  await expect(page.getByText("Tanggapan simulasi AI M4 ditambahkan.")).toHaveCount(0);
});
