import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

test.describe("M2 Journal Core: Continuations, Lifecycle, and Data T06-01..T06-11 Search", () => {
  test("continuations CRUD, optimistic version conflict, parent-deleted lifecycle, and cross-account isolation", async ({ browser }) => {
    const emailA = `m2-a-${randomUUID()}@example.com`;
    const emailB = `m2-b-${randomUUID()}@example.com`;
    const password = "SyntheticPassword123!";

    const ctxA = await browser.newContext();
    const pageA = await ctxA.newPage();
    await pageA.goto("/login");
    await pageA.getByRole("button", { name: "Belum punya akun? Daftar" }).click();
    await pageA.getByLabel("Email sintetis").fill(emailA);
    await pageA.getByLabel("Kata sandi").fill(password);
    await pageA.getByRole("button", { name: "Daftar" }).click();
    await expect(pageA).toHaveURL(/\/app$/);
    const origin = new URL(pageA.url()).origin;

    await pageA.getByLabel("Catatan sintetis (tersimpan di Supabase lokal)").fill("Catatan induk M2");
    await pageA.getByRole("button", { name: "Simpan catatan" }).click();
    await expect(pageA.getByText("Catatan induk M2")).toBeVisible();

    await pageA.getByRole("button", { name: "Buka" }).click();
    await expect(pageA.getByRole("heading", { name: "Detail Catatan" })).toBeVisible();

    await pageA.getByLabel("Tambah lanjutan").fill("Lanjutan pertama M2");
    await pageA.getByRole("button", { name: "Tambahkan lanjutan" }).click();
    await expect(pageA.getByText("Lanjutan pertama M2")).toBeVisible();

    const listRes = await pageA.request.get("/api/journal");
    const { entries } = await listRes.json();
    const entryId = entries[0].id;

    const contRes = await pageA.request.get(`/api/journal/${entryId}/continuations`);
    expect(contRes.status()).toBe(200);
    const { continuations } = await contRes.json();
    expect(continuations).toHaveLength(1);
    const contId = continuations[0].id;

    // Edit continuation v1 -> v2, stale v1 -> 409 VERSION_CONFLICT
    const editOk = await pageA.request.patch(`/api/journal/continuations/${contId}`, {
      headers: { Origin: origin },
      data: { content: "Lanjutan revisi v2", expectedVersion: 1 },
    });
    expect(editOk.status()).toBe(200);

    const editStale = await pageA.request.patch(`/api/journal/continuations/${contId}`, {
      headers: { Origin: origin },
      data: { content: "Stale", expectedVersion: 1 },
    });
    expect(editStale.status()).toBe(409);

    // Account B cannot read, create, or mutate Account A's continuations
    const ctxB = await browser.newContext();
    const pageB = await ctxB.newPage();
    await pageB.goto("/login");
    await pageB.getByRole("button", { name: "Belum punya akun? Daftar" }).click();
    await pageB.getByLabel("Email sintetis").fill(emailB);
    await pageB.getByLabel("Kata sandi").fill(password);
    await pageB.getByRole("button", { name: "Daftar" }).click();
    await expect(pageB).toHaveURL(/\/app$/);

    expect((await pageB.request.get(`/api/journal/${entryId}/continuations`)).status()).toBe(404);
    expect(
      (
        await pageB.request.post(`/api/journal/${entryId}/continuations`, {
          headers: { Origin: origin },
          data: { content: "Cross-account child" },
        })
      ).status()
    ).toBe(404);
    expect(
      (
        await pageB.request.patch(`/api/journal/continuations/${contId}`, {
          headers: { Origin: origin },
          data: { content: "Cross-account edit", expectedVersion: 2 },
        })
      ).status()
    ).toBe(404);

    // Soft-deleting parent entry hides continuations and blocks child mutations
    const delParent = await pageA.request.patch(`/api/journal/${entryId}`, {
      headers: { Origin: origin },
      data: { action: "delete", expectedVersion: 1 },
    });
    expect(delParent.status()).toBe(200);

    expect((await pageA.request.get(`/api/journal/${entryId}/continuations`)).status()).toBe(404);
    expect(
      (
        await pageA.request.post(`/api/journal/${entryId}/continuations`, {
          headers: { Origin: origin },
          data: { content: "After parent deleted" },
        })
      ).status()
    ).toBe(409);
    expect(
      (
        await pageA.request.patch(`/api/journal/continuations/${contId}`, {
          headers: { Origin: origin },
          data: { content: "Edit after parent deleted", expectedVersion: 2 },
        })
      ).status()
    ).toBe(409);
    const delChildAfterParent = await pageA.request.patch(`/api/journal/continuations/${contId}`, {
      headers: { Origin: origin },
      data: { action: "delete", expectedVersion: 2 },
    });
    expect(delChildAfterParent.status()).toBe(200);
    expect((await delChildAfterParent.json()).alreadyDeleted).toBe(true);

    await ctxA.close();
    await ctxB.close();
  });

  test("Data T06-01..T06-11 search acceptance dataset and UI search", async ({ browser }) => {
    const emailA = `t06-a-${randomUUID()}@example.com`;
    const emailB = `t06-b-${randomUUID()}@example.com`;
    const password = "SyntheticPassword123!";

    const ctxA = await browser.newContext();
    const pageA = await ctxA.newPage();
    await pageA.goto("/login");
    await pageA.getByRole("button", { name: "Belum punya akun? Daftar" }).click();
    await pageA.getByLabel("Email sintetis").fill(emailA);
    await pageA.getByLabel("Kata sandi").fill(password);
    await pageA.getByRole("button", { name: "Daftar" }).click();
    await expect(pageA).toHaveURL(/\/app$/);
    const origin = new URL(pageA.url()).origin;

    const createEntry = async (page: typeof pageA, content: string) => {
      const res = await page.request.post("/api/journal", {
        headers: { Origin: origin },
        data: { content },
      });
      expect(res.status()).toBe(201);
      return (await res.json()).entry;
    };

    const createCont = async (page: typeof pageA, entryId: string, content: string) => {
      const res = await page.request.post(`/api/journal/${entryId}/continuations`, {
        headers: { Origin: origin },
        data: { content },
      });
      expect(res.status()).toBe(201);
      return (await res.json()).continuation;
    };

    // Seed T06 corpus
    const e1 = await createEntry(pageA, "Pagi ini minum KOPI HITAM hangat di teras, rasanya tenang.");
    await createCont(pageA, e1.id, "Sore hari lanjut jalan kaki sebentar; kopi hitam tadi masih terasa pas.");
    const c1_2 = await createCont(pageA, e1.id, "Lanjutan terhapus: kopi tubruk tidak boleh muncul di pencarian.");
    await pageA.request.patch(`/api/journal/continuations/${c1_2.id}`, {
      headers: { Origin: origin },
      data: { action: "delete", expectedVersion: 1 },
    });

    const e2 = await createEntry(pageA, "Menulis catatan dalam bahasa Indonesia—tanpa tergesa,☕ café bersama teman lama.");
    const e3 = await createEntry(pageA, "Catatan induk terhapus: syukur sore ini.");
    await createCont(pageA, e3.id, "Lanjutan aktif di bawah induk terhapus: syukur malam ini.");
    await pageA.request.patch(`/api/journal/${e3.id}`, {
      headers: { Origin: origin },
      data: { action: "delete", expectedVersion: 1 },
    });

    await createEntry(pageA, "Berlatih    bernapas   pelan, lalu tersenyum.");
    const ePagination = await createEntry(pageA, "Catatan kedua dengan kopi hitam untuk uji pagination.");

    // Seed Account B entry E5
    const ctxB = await browser.newContext();
    const pageB = await ctxB.newPage();
    await pageB.goto("/login");
    await pageB.getByRole("button", { name: "Belum punya akun? Daftar" }).click();
    await pageB.getByLabel("Email sintetis").fill(emailB);
    await pageB.getByLabel("Kata sandi").fill(password);
    await pageB.getByRole("button", { name: "Daftar" }).click();
    await expect(pageB).toHaveURL(/\/app$/);
    await createEntry(pageB, "Rahasia Account B: kopi hitam di malam hari.");

    // T06-01 & T06-05: Case differences + Parent grouping
    const t01 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("kopi hitam")}`)).json();
    expect(t01.total).toBe(2); // ePagination and e1 (not Account B's E5)
    const e1Group = t01.results.find((r: { entry: { id: string } }) => r.entry.id === e1.id);
    expect(e1Group.matches.map((m: { label: string }) => m.label)).toEqual(["Catatan awal", "Lanjutan"]);

    // T06-02: Literal multiword phrase must NOT match non-contiguous words
    const t02 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("kopi hangat")}`)).json();
    expect(t02.total).toBe(0);

    // T06-03: Whitespace & punctuation normalization
    const t03 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("  bernapas   pelan  ")}`)).json();
    expect(t03.total).toBe(1);

    // T06-04: Indonesian & Unicode
    const t04 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("café")}`)).json();
    expect(t04.total).toBe(1);
    expect(t04.results[0].entry.id).toBe(e2.id);
    expect(t04.results[0].matches[0].snippet).toContain("☕ café");

    // T06-06: Deleted continuation excluded
    const t06 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("kopi tubruk")}`)).json();
    expect(t06.total).toBe(0);

    // T06-07: Deleted parent excludes active child continuation
    const t07 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("syukur")}`)).json();
    expect(t07.total).toBe(0);

    // T06-08: Cross-account isolation
    const t08 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("Rahasia Account B")}`)).json();
    expect(t08.total).toBe(0);

    // T06-09: Empty / whitespace-only query
    const t09 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("   \n\t  ")}`)).json();
    expect(t09.total).toBe(0);
    expect(t09.results).toEqual([]);

    // T06-10: Deterministic pagination
    const p1 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("kopi hitam")}&page=1&limit=1`)).json();
    const p2 = await (await pageA.request.get(`/api/journal/search?q=${encodeURIComponent("kopi hitam")}&page=2&limit=1`)).json();
    expect(p1.results).toHaveLength(1);
    expect(p2.results).toHaveLength(1);
    expect(p1.hasMore).toBe(true);
    expect(p2.hasMore).toBe(false);
    expect(p1.results[0].entry.id).toBe(ePagination.id);
    expect(p2.results[0].entry.id).toBe(e1.id);

    // UI search + open grouped result
    await pageA.reload();
    await pageA.getByRole("button", { name: "My Journal" }).click();
    await pageA.getByLabel("Cari catatan").fill("café");
    await pageA.getByRole("button", { name: "Cari" }).click();
    await expect(pageA.getByRole("button", { name: "Reset pencarian" })).toBeVisible();
    await expect(pageA.getByText("☕ café")).toBeVisible();
    await pageA.getByRole("button", { name: "Buka" }).click();
    await expect(pageA.getByRole("heading", { name: "Detail Catatan" })).toBeVisible();

    await ctxA.close();
    await ctxB.close();
  });
});
