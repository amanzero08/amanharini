import { expect, test } from "@playwright/test";

test("simulasi transkrip dapat dibatalkan atau ditinjau sebelum ditambahkan", async ({ page }) => {
  await page.goto("/");
  const draft = page.getByLabel("Contoh catatan");
  await draft.fill("Draf fiktif");
  await page.getByRole("button", { name: "Coba contoh transkrip" }).click();
  await page.getByLabel("Tinjau contoh transkrip").fill("Transkrip fiktif diedit");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Batalkan contoh transkrip" }).click();
  await expect(page.getByLabel("Tinjau contoh transkrip")).toHaveValue("Transkrip fiktif diedit");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Batalkan contoh transkrip" }).click();
  await expect(draft).toHaveValue("Draf fiktif");
  await page.getByRole("button", { name: "Coba contoh transkrip" }).click();
  await page.getByLabel("Tinjau contoh transkrip").fill("Transkrip fiktif baru");
  await page.getByRole("button", { name: "Tambahkan transkrip ke draf" }).click();
  await expect(draft).toHaveValue("Draf fiktif\nTranskrip fiktif baru");
});

test("contoh transkrip bertahan saat navigasi tetapi hilang saat halaman dimuat ulang", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Coba contoh transkrip" }).click();
  await page.getByLabel("Tinjau contoh transkrip").fill("Transkrip fiktif sementara");
  await page.getByRole("button", { name: "Saya", exact: true }).click();
  await expect(page.getByLabel("Tinjau contoh transkrip")).toBeHidden();
  await page.getByRole("button", { name: "Hari Ini" }).click();
  await expect(page.getByLabel("Tinjau contoh transkrip")).toHaveValue("Transkrip fiktif sementara");
  page.once("dialog", (dialog) => dialog.accept());
  await page.reload();
  await expect(page.getByRole("button", { name: "Coba contoh transkrip" })).toBeVisible();
  await expect(page.getByLabel("Tinjau contoh transkrip")).toHaveCount(0);
});

test("peringatan reload hanya aktif saat contoh transkrip berisi teks", async ({ page }) => {
  await page.goto("/");
  const isUnloadBlocked = () => page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true })));
  await expect.poll(isUnloadBlocked).toBe(false);
  await page.getByRole("button", { name: "Coba contoh transkrip" }).click();
  await expect.poll(isUnloadBlocked).toBe(true);
  await page.getByLabel("Tinjau contoh transkrip").fill("");
  await expect.poll(isUnloadBlocked).toBe(false);
  await page.getByLabel("Tinjau contoh transkrip").fill("Contoh fiktif");
  await page.getByRole("button", { name: "Saya", exact: true }).click();
  await expect.poll(isUnloadBlocked).toBe(true);
  await page.getByRole("button", { name: "Hari Ini" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Batalkan contoh transkrip" }).click();
  await expect.poll(isUnloadBlocked).toBe(false);
});

test("simulasi tanggapan eksplisit terpisah dan menandai sumber berubah", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Contoh catatan").fill("Sumber fiktif");
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await page.getByRole("button", { name: "Buka contoh" }).click();
  const request = page.getByRole("button", { name: "Minta contoh tanggapan" });
  await expect(request).toBeDisabled();
  await expect(page.getByText("Contoh tanggapan tetap", { exact: true })).toHaveCount(0);
  await page.getByLabel("Izinkan simulasi lokal").check();
  await request.click();
  await expect(page.getByText("Contoh tanggapan tetap", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Edit catatan awal" }).click();
  await page.getByLabel("Edit catatan awal").fill("Sumber fiktif berubah");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByText("Sumber contoh telah berubah sejak tanggapan diminta.")).toBeVisible();
  await page.getByLabel("Izinkan simulasi lokal").uncheck();
  await expect(request).toBeDisabled();
});
