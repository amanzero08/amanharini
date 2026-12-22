import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

test.describe("M1 Hardening: Auth, Session, CSRF, Input Validation, and Mutation Races", () => {
  test("unauthenticated or malformed session redirects /app to /login and fails closed on API (401/403/405)", async ({ page, context, request }) => {
    await page.goto("/app");
    await expect(page).toHaveURL(/\/login$/);
    const origin = new URL(page.url()).origin;

    // Malformed auth cookie must also fail closed
    await context.addCookies([
      { name: "sb-127-auth-token", value: "malformed.jwt.token", url: origin },
    ]);
    await page.goto("/app");
    await expect(page).toHaveURL(/\/login$/);

    const unauthGet = await request.get("/api/journal");
    expect(unauthGet.status()).toBe(401);

    const badOriginPost = await request.post("/api/journal", {
      headers: { Origin: "https://evil.example" },
      data: { content: "csrf test" },
    });
    expect(badOriginPost.status()).toBe(403);

    const unauthPost = await request.post("/api/journal", {
      headers: { Origin: origin },
      data: { content: "unauth test" },
    });
    expect(unauthPost.status()).toBe(401);

    const unsupportedPut = await request.put("/api/journal", {
      headers: { Origin: origin },
      data: { content: "put test" },
    });
    expect(unsupportedPut.status()).toBe(405);
  });

  test("Account A CRUD, input validation, forged fields, mutation races, idempotent delete, and uniform 404 isolation", async ({ browser }) => {
    const emailA = `synth-a-${randomUUID()}@example.com`;
    const emailB = `synth-b-${randomUUID()}@example.com`;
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

    // Input validation: malformed JSON, whitespace-only, oversized, bad UUID
    const badJson = await pageA.request.post("/api/journal", {
      headers: { Origin: origin, "Content-Type": "application/json" },
      data: "{bad-json",
    });
    expect(badJson.status()).toBe(400);

    const emptyPost = await pageA.request.post("/api/journal", {
      headers: { Origin: origin },
      data: { content: "   \n\t  " },
    });
    expect(emptyPost.status()).toBe(400);

    const hugePost = await pageA.request.post("/api/journal", {
      headers: { Origin: origin },
      data: { content: "a".repeat(50_001) },
    });
    expect(hugePost.status()).toBe(400);

    const badUuidPatch = await pageA.request.patch("/api/journal/not-a-uuid", {
      headers: { Origin: origin },
      data: { content: "x", expectedVersion: 1 },
    });
    expect(badUuidPatch.status()).toBe(400);

    // Forged system fields in POST are ignored/overridden
    const forgedPost = await pageA.request.post("/api/journal", {
      headers: { Origin: origin },
      data: {
        content: "Catatan M1 sintetis A",
        user_id: "00000000-0000-0000-0000-000000000999",
        version: 99,
        created_at: "1999-01-01T00:00:00Z",
        deleted_at: "1999-01-01T00:00:00Z",
      },
    });
    expect(forgedPost.status()).toBe(201);
    const { entry: created } = await forgedPost.json();
    expect(created.version).toBe(1);
    expect(new Date(created.created_at).getFullYear()).toBeGreaterThanOrEqual(2026);

    await pageA.reload();
    await pageA.getByRole("button", { name: "Journal" }).click();
    await expect(pageA.getByText("Catatan M1 sintetis A")).toBeVisible();
    await expect(pageA.getByText("Versi 1")).toBeVisible();

    // Valid edit increments version 1 -> 2
    const validEdit = await pageA.request.patch(`/api/journal/${created.id}`, {
      headers: { Origin: origin },
      data: { content: "Catatan M1 revisi v2", expectedVersion: 1 },
    });
    expect(validEdit.status()).toBe(200);
    const { entry: updatedV2 } = await validEdit.json();
    expect(updatedV2.version).toBe(2);

    // Stale edit (expectedVersion: 1) -> 409 VERSION_CONFLICT
    const staleEdit = await pageA.request.patch(`/api/journal/${created.id}`, {
      headers: { Origin: origin },
      data: { content: "Stale overwrite", expectedVersion: 1 },
    });
    expect(staleEdit.status()).toBe(409);
    const staleJson = await staleEdit.json();
    expect(staleJson.code).toBe("VERSION_CONFLICT");

    // UI Edit vs Delete race: reload to see v2, open edit textarea, delete behind the scenes, submit edit -> draft preserved!
    await pageA.reload();
    await pageA.getByRole("button", { name: "Journal" }).click();
    await pageA.getByRole("button", { name: "Edit" }).click();
    const editBox = pageA.locator("li.entry textarea");
    await editBox.fill("Draf edit yang harus tetap utuh");

    const bgDelete = await pageA.request.patch(`/api/journal/${created.id}`, {
      headers: { Origin: origin },
      data: { action: "delete", expectedVersion: 2 },
    });
    expect(bgDelete.status()).toBe(200);
    const { entry: deletedV3 } = await bgDelete.json();
    expect(deletedV3.deleted_at).toBeTruthy();

    await pageA.getByRole("button", { name: "Simpan perubahan" }).click();
    await expect(pageA.getByRole("status").first()).toContainText("Catatan sudah dihapus sebelumnya.");
    await expect(editBox).toHaveValue("Draf edit yang harus tetap utuh");

    // Repeated delete -> idempotent 200 without overwriting deleted_at
    const repeatDelete = await pageA.request.patch(`/api/journal/${created.id}`, {
      headers: { Origin: origin },
      data: { action: "delete", expectedVersion: 2 },
    });
    expect(repeatDelete.status()).toBe(200);
    const repeatJson = await repeatDelete.json();
    expect(repeatJson.alreadyDeleted).toBe(true);

    // Account B isolation: cross-account PATCH matches nonexistent UUID 404 identically
    const ctxB = await browser.newContext();
    const pageB = await ctxB.newPage();
    await pageB.goto("/login");
    await pageB.getByRole("button", { name: "Belum punya akun? Daftar" }).click();
    await pageB.getByLabel("Email sintetis").fill(emailB);
    await pageB.getByLabel("Kata sandi").fill(password);
    await pageB.getByRole("button", { name: "Daftar" }).click();
    await expect(pageB).toHaveURL(/\/app$/);

    const crossPatch = await pageB.request.patch(`/api/journal/${created.id}`, {
      headers: { Origin: origin },
      data: { content: "Hijack", expectedVersion: 2 },
    });
    const missingPatch = await pageB.request.patch(`/api/journal/${randomUUID()}`, {
      headers: { Origin: origin },
      data: { content: "Missing", expectedVersion: 1 },
    });
    expect(crossPatch.status()).toBe(404);
    expect(missingPatch.status()).toBe(404);
    expect(await crossPatch.json()).toEqual(await missingPatch.json());

    // Sign out redirects to /login and invalidates session
    await pageA.getByRole("button", { name: "Me" }).click();
    await pageA.getByRole("button", { name: "Keluar" }).click();
    await expect(pageA).toHaveURL(/\/login$/);
    const afterSignOut = await pageA.request.get("/api/journal");
    expect(afterSignOut.status()).toBe(401);

    await ctxA.close();
    await ctxB.close();
  });
});
