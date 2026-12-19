import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("hasil pencarian menampilkan cuplikan di sekitar kecocokan", async ({ page }) => {
  const text = `${"a".repeat(80)} KATAUNIK ${"b".repeat(80)}`;
  await page.getByLabel("Contoh catatan").fill(text);
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await page.getByLabel("Cari contoh catatan").fill("kataunik");
  const result = page.getByRole("listitem").filter({ hasText: "KATAUNIK" });
  await expect(result.locator("p")).toHaveText(`…${"a".repeat(59)} KATAUNIK ${"b".repeat(59)}…`);
  await result.getByRole("button", { name: "Buka catatan" }).click();
  await expect(page.getByText(text)).toBeVisible();
  await expect(page.getByText(text).locator("..")).toBeFocused();
});

test("cuplikan mempertahankan karakter Unicode di sekitar hasil", async ({ page }) => {
  const text = `${"😀".repeat(65)}İ KATA ${"🌿".repeat(65)}`;
  await page.getByLabel("Contoh catatan").fill(text);
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await page.getByLabel("Cari contoh catatan").fill("kata");
  await expect(page.getByRole("listitem").locator("p")).toHaveText(`…${"😀".repeat(58)}İ KATA ${"🌿".repeat(59)}…`);
});

test("menolak catatan kosong dan mempertahankan draf saat pindah halaman", async ({ page }) => {
  const draft = page.getByLabel("Contoh catatan");
  const add = page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" });
  await expect(add).toBeDisabled();
  await draft.fill("   ");
  await expect(add).toBeDisabled();
  await draft.fill("Contoh fiktif untuk pengujian.");
  await page.getByRole("button", { name: "Saya", exact: true }).click();
  await page.getByRole("button", { name: "Hari Ini" }).click();
  await expect(draft).toHaveValue("Contoh fiktif untuk pengujian.");
});

test("menghapus satu lanjutan sementara tanpa mengubah bagian lain", async ({ page }) => {
  await page.getByLabel("Contoh catatan").fill("Catatan awal fiktif");
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await page.getByRole("button", { name: "Buka contoh" }).click();
  const draft = page.getByLabel("Tulis contoh lanjutan");
  for (const text of ["Lanjutan pertama fiktif", "Lanjutan kedua fiktif"]) {
    await draft.fill(text);
    await page.getByRole("button", { name: "Tambahkan contoh lanjutan" }).click();
  }
  const first = page.locator("li.entry").filter({ hasText: "Lanjutan pertama fiktif" });
  page.once("dialog", (dialog) => dialog.dismiss());
  await first.getByRole("button", { name: "Hapus lanjutan" }).click();
  await expect(first).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await first.getByRole("button", { name: "Hapus lanjutan" }).click();
  await expect(first).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Contoh lanjutan" })).toBeFocused();
  await expect(page.getByText("Catatan awal fiktif")).toBeVisible();
  await expect(page.getByText("Lanjutan kedua fiktif")).toBeVisible();
  await page.getByRole("button", { name: "Kembali ke Jurnal" }).click();
  await page.getByLabel("Cari contoh catatan").fill("Lanjutan pertama fiktif");
  await expect(page.getByText("Belum menemukan contoh yang cocok.")).toBeVisible();
});

test("edit dan draf lanjutan tetap utuh ketika penambahan terhalang", async ({ page }) => {
  await page.getByLabel("Contoh catatan").fill("Catatan fiktif");
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await page.getByRole("button", { name: "Buka contoh" }).click();
  await page.getByRole("button", { name: "Edit catatan awal" }).click();
  const edit = page.getByLabel("Edit catatan awal");
  const continuation = page.getByLabel("Tulis contoh lanjutan");
  await edit.fill("Edit fiktif belum disimpan");
  await continuation.fill("Lanjutan fiktif belum ditambahkan");
  await page.getByRole("button", { name: "Tambahkan contoh lanjutan" }).click();
  await expect(edit).toHaveValue("Edit fiktif belum disimpan");
  await expect(continuation).toHaveValue("Lanjutan fiktif belum ditambahkan");
  await expect(page.getByRole("status")).toContainText("Simpan atau batalkan edit");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await page.getByRole("button", { name: "Tambahkan contoh lanjutan" }).click();
  await expect(page.getByText("Lanjutan fiktif belum ditambahkan")).toBeVisible();
});

test("edit yang belum disimpan tidak hilang saat menghapus lanjutan lain", async ({ page }) => {
  await page.getByLabel("Contoh catatan").fill("Catatan fiktif");
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await page.getByRole("button", { name: "Buka contoh" }).click();
  await page.getByLabel("Tulis contoh lanjutan").fill("Lanjutan fiktif");
  await page.getByRole("button", { name: "Tambahkan contoh lanjutan" }).click();
  await page.getByRole("button", { name: "Edit catatan awal" }).click();
  const editor = page.getByLabel("Edit catatan awal");
  await editor.fill("Perubahan fiktif belum disimpan");
  await page.getByRole("button", { name: "Hapus lanjutan" }).click();
  await expect(editor).toHaveValue("Perubahan fiktif belum disimpan");
  await expect(page.getByText("Lanjutan fiktif", { exact: true })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Simpan atau batalkan edit");
});

test("membuang draf hanya setelah konfirmasi dan tidak mengubah contoh tersimpan", async ({ page }) => {
  const draft = page.getByLabel("Contoh catatan");
  const discard = page.getByRole("button", { name: "Buang draf contoh" });
  await expect(discard).toBeDisabled();
  await draft.fill("Draf fiktif");
  page.once("dialog", (dialog) => dialog.dismiss());
  await discard.click();
  await expect(draft).toHaveValue("Draf fiktif");
  page.once("dialog", (dialog) => dialog.accept());
  await discard.click();
  await expect(draft).toHaveValue("");
  await draft.fill("Catatan fiktif");
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await page.getByRole("button", { name: "Buka contoh" }).click();
  const continuation = page.getByLabel("Tulis contoh lanjutan");
  await continuation.fill("Lanjutan fiktif");
  await page.getByRole("button", { name: "Tambahkan contoh lanjutan" }).click();
  await continuation.fill("Draf lanjutan fiktif");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Buang draf lanjutan" }).click();
  await expect(continuation).toHaveValue("Draf lanjutan fiktif");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Buang draf lanjutan" }).click();
  await expect(continuation).toHaveValue("");
  await expect(page.getByText("Catatan fiktif")).toBeVisible();
  await expect(page.getByText("Lanjutan fiktif", { exact: true })).toBeVisible();
});

test("menambah dan menghapus contoh sementara", async ({ page }) => {
  await page.getByLabel("Contoh catatan").fill("Contoh fiktif pertama.");
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await expect(page.getByRole("status")).toContainText("bukan penyimpanan permanen");
  await expect(page.getByText("Contoh fiktif pertama.")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Hapus contoh" }).click();
  await expect(page.getByText("Belum ada contoh.")).toBeVisible();
  await expect(page.getByRole("status")).toContainText("masih ada di memori");
  await page.getByLabel("Cari contoh catatan").fill("Contoh fiktif pertama");
  await expect(page.getByText("Belum menemukan contoh yang cocok.")).toBeVisible();
});

test("lanjutan terpisah untuk setiap contoh dan draf tetap ada saat navigasi", async ({ page }) => {
  const add = page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" });
  await page.getByLabel("Contoh catatan").fill("Awal fiktif satu");
  await add.click();
  await page.getByRole("button", { name: "Buka contoh" }).click();
  const draft = page.getByLabel("Tulis contoh lanjutan");
  const submit = page.getByRole("button", { name: "Tambahkan contoh lanjutan" });
  await draft.fill("   ");
  await expect(submit).toBeDisabled();
  await draft.fill("Lanjutan fiktif satu");
  await submit.click();
  await expect(page.getByText("Awal fiktif satu")).toBeVisible();
  await expect(page.getByText("Lanjutan fiktif satu")).toBeVisible();
  await expect(page.getByText("Lanjutan fiktif satu").locator("..")).toBeFocused();
  await draft.click();
  await page.keyboard.type("Lanjutan fiktif kedua");
  await expect(draft).toBeFocused();
  await submit.click();
  await expect(page.getByText("Lanjutan fiktif kedua").locator("..")).toBeFocused();
  await draft.fill("Draf fiktif satu");
  await page.getByRole("button", { name: "Kembali ke Jurnal" }).click();
  await expect(page.getByText("Ada lanjutan")).toBeVisible();
  await page.getByRole("button", { name: "Tulis contoh", exact: true }).click();
  await page.getByLabel("Contoh catatan").fill("Awal fiktif dua");
  await add.click();
  await page.getByRole("listitem").filter({ hasText: "Awal fiktif dua" }).getByRole("button", { name: "Buka contoh" }).click();
  await expect(draft).toHaveValue("");
  await expect(page.getByText("Lanjutan fiktif satu")).toHaveCount(0);
  await page.getByRole("button", { name: "Kembali ke Jurnal" }).click();
  await page.getByRole("listitem").filter({ hasText: "Awal fiktif satu" }).getByRole("button", { name: "Buka contoh" }).click();
  await expect(draft).toHaveValue("Draf fiktif satu");
});

test("mencari catatan dan lanjutan sementara serta membuka bagian cocok", async ({ page }) => {
  await page.getByLabel("Contoh catatan").fill("Pagi cerah fiktif");
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await page.getByRole("button", { name: "Buka contoh" }).click();
  await page.getByLabel("Tulis contoh lanjutan").fill("Perjalanan senja fiktif");
  await page.getByRole("button", { name: "Tambahkan contoh lanjutan" }).click();
  await page.getByRole("button", { name: "Kembali ke Jurnal" }).click();
  const search = page.getByLabel("Cari contoh catatan");
  await search.fill("  PAGI CERAH  ");
  await expect(page.getByText("Pagi cerah fiktif")).toBeVisible();
  await expect(page.getByRole("button", { name: "Buka catatan" })).toBeVisible();
  await search.fill("SENJA");
  await expect(page.getByText("Perjalanan senja fiktif")).toBeVisible();
  await page.getByRole("button", { name: "Buka lanjutan" }).click();
  await expect(page.getByText("Perjalanan senja fiktif").locator("..")).toBeFocused();
  const continuationDraft = page.getByLabel("Tulis contoh lanjutan");
  await continuationDraft.click();
  await page.keyboard.type("Teks fiktif baru");
  await expect(continuationDraft).toHaveValue("Teks fiktif baru");
  await expect(continuationDraft).toBeFocused();
  await page.getByRole("button", { name: "Kembali ke Jurnal" }).click();
  await expect(search).toHaveValue("SENJA");
  await search.fill("tidak ditemukan");
  await expect(page.getByText("Belum menemukan contoh yang cocok.")).toBeVisible();
  await page.getByRole("button", { name: "Hapus pencarian" }).click();
  await expect(search).toHaveValue("");
  await expect(page.getByRole("button", { name: "Buka contoh" })).toBeVisible();
});

test("contoh tidak bertahan setelah halaman dimuat ulang", async ({ page }) => {
  await page.getByLabel("Contoh catatan").fill("Contoh fiktif sementara.");
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.reload();
  await page.getByRole("button", { name: "Jurnal", exact: true }).click();
  await expect(page.getByText("Belum ada contoh.")).toBeVisible();
  await expect(page.getByText("Contoh fiktif sementara.")).toHaveCount(0);
});

 test("edit bagian sementara, validasi, pembatalan dan navigasi", async ({ page }) => {
  await page.getByLabel("Contoh catatan").fill("Awal fiktif lama");
  await page.getByRole("button", { name: "Tambahkan contoh ke Jurnal" }).click();
  await page.getByRole("button", { name: "Buka contoh" }).click();
  await page.getByLabel("Tulis contoh lanjutan").fill("Lanjutan fiktif lama");
  await page.getByRole("button", { name: "Tambahkan contoh lanjutan" }).click();
  const initialPart = page.locator("article").filter({ hasText: "Catatan awal" });
  const continuationPart = page.locator("li.entry").filter({ hasText: "Lanjutan fiktif lama" });
  const createdAt = await initialPart.locator("time").getAttribute("datetime");
  await expect(continuationPart.locator("time")).toHaveCount(1);
  await page.getByRole("button", { name: "Edit catatan awal" }).click();
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(initialPart.locator("time")).toHaveCount(1);
  await page.getByRole("button", { name: "Edit catatan awal" }).click();
  const editor = page.getByLabel("Edit catatan awal");
  await editor.fill("   ");
  await expect(page.getByRole("button", { name: "Simpan perubahan" })).toBeDisabled();
  await editor.fill("Awal fiktif baru");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Kembali ke Jurnal" }).click();
  await expect(editor).toHaveValue("Awal fiktif baru");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByText("Awal fiktif baru")).toBeVisible();
  await expect(initialPart.locator("time")).toHaveCount(2);
  await expect(initialPart.locator("time").first()).toHaveAttribute("datetime", createdAt!);
  await expect(continuationPart.locator("time")).toHaveCount(1);
  await page.getByRole("button", { name: "Edit lanjutan" }).click();
  await page.getByLabel("Edit lanjutan").fill("Lanjutan fiktif baru");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Batal edit" }).click();
  await expect(page.getByText("Lanjutan fiktif lama")).toBeVisible();
  await page.getByRole("button", { name: "Edit lanjutan" }).click();
  await page.getByLabel("Edit lanjutan").fill("Lanjutan fiktif baru");

  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.locator("li.entry").filter({ hasText: "Lanjutan fiktif baru" }).locator("time")).toHaveCount(2);
  await page.getByRole("button", { name: "Kembali ke Jurnal" }).click();
  await page.getByLabel("Cari contoh catatan").fill("Lanjutan fiktif baru");
  await expect(page.getByRole("button", { name: "Buka lanjutan" })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.reload();
  await page.getByRole("button", { name: "Jurnal", exact: true }).click();
  await expect(page.getByText("Belum ada contoh.")).toBeVisible();
});

