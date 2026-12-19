// Local-only experiment: temporary tables and synthetic Auth users, not a migration.
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";

const container = "supabase_db_amanharini_newconcept";
const statusText = execFileSync("supabase", ["status", "-o", "env"], { encoding: "utf8", shell: process.platform === "win32", stdio: ["ignore", "pipe", "ignore"] });
const status = Object.fromEntries(statusText.split(/\r?\n/).map((line) => line.match(/^([A-Z_]+)="(.*)"$/)).filter(Boolean).map((match) => [match[1], match[2]]));
const url = new URL(status.API_URL);
assert.equal(url.protocol, "http:");
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.port, "54321");
assert.ok(status.ANON_KEY && status.SERVICE_ROLE_KEY, "Local API keys unavailable");
function sql(query) {
  return execFileSync("docker", ["exec", "-i", container, "psql", "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-U", "postgres", "-d", "postgres"], { input: query, encoding: "utf8" }).trim();
}
async function request(path, { token = status.ANON_KEY, key = status.ANON_KEY, method = "GET", body, prefer } = {}) {
  const response = await fetch(new URL(path, url), { method, headers: { apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const text = await response.text();
  let data; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: response.status, data };
}
const users = [];
let createdTables = false;
try {
  assert.equal(sql("SELECT (to_regclass('public.m1_test_entries') IS NULL AND to_regclass('public.m1_test_continuations') IS NULL)::text;"), "true", "Test tables already exist; refusing to modify them");
  sql(`BEGIN;
    CREATE TABLE public.m1_test_entries (id uuid PRIMARY KEY, owner_id uuid NOT NULL, content text NOT NULL, UNIQUE(id, owner_id));
    CREATE TABLE public.m1_test_continuations (id uuid PRIMARY KEY, entry_id uuid NOT NULL, owner_id uuid NOT NULL, content text NOT NULL, FOREIGN KEY(entry_id, owner_id) REFERENCES public.m1_test_entries(id, owner_id));
    ALTER TABLE public.m1_test_entries ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.m1_test_continuations ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.m1_test_entries, public.m1_test_continuations FROM anon, authenticated, PUBLIC;
    GRANT SELECT, INSERT, UPDATE, DELETE ON public.m1_test_entries, public.m1_test_continuations TO authenticated;
    CREATE POLICY owner_only ON public.m1_test_entries TO authenticated USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));
    CREATE POLICY owner_only ON public.m1_test_continuations TO authenticated USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));
    NOTIFY pgrst, 'reload schema'; COMMIT;`);
  createdTables = true;
  for (const label of ["a", "b"]) {
    const email = `m1-${label}-${randomUUID()}@example.invalid`;
    const password = `Test-${randomUUID()}-Aa1!`;
    const created = await request("/auth/v1/admin/users", { method: "POST", key: status.SERVICE_ROLE_KEY, token: status.SERVICE_ROLE_KEY, body: { email, password, email_confirm: true } });
    assert.equal(created.status, 200, `Create synthetic user ${label}: ${created.status}`);
    users.push(created.data.id);
    const login = await request("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });
    assert.equal(login.status, 200, `Sign in ${label}: ${login.status}`);
    users[users.length - 1] = { id: created.data.id, token: login.data.access_token };
  }
  const [a, b] = users;
  const entry = randomUUID(), child = randomUUID();
  const table = "/rest/v1/m1_test_entries", children = "/rest/v1/m1_test_continuations";
  let ready = false;
  for (let i = 0; i < 30; i++) {
    const probe = await request(table, { token: a.token });
    if (probe.status === 200) { ready = true; break; }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert.ok(ready, "PostgREST did not load test tables");
  let r = await request(table, { token: a.token, method: "POST", body: { id: entry, owner_id: a.id, content: "contoh sintetis" } });
  assert.equal(r.status, 201, "A inserts entry");
  r = await request(children, { token: a.token, method: "POST", body: { id: child, entry_id: entry, owner_id: a.id, content: "lanjutan sintetis" } });
  assert.equal(r.status, 201, "A inserts continuation");
  for (const [path, id] of [[table, entry], [children, child]]) {
    const target = `${path}?id=eq.${id}`;
    r = await request(path, { token: a.token }); assert.equal(r.status, 200); assert.equal(r.data.length, 1, "A reads own data");
    r = await request(path, { token: b.token }); assert.equal(r.status, 200); assert.equal(r.data.length, 0, "B cannot read A");
    r = await request(path); assert.ok(r.status === 401 || r.status === 403, "Anonymous denied");
    r = await request(target, { token: b.token, method: "PATCH", body: { content: "ubah" }, prefer: "return=representation" }); assert.equal(r.status, 200); assert.equal(r.data.length, 0, "B cannot update A");
    r = await request(target, { token: b.token, method: "DELETE", prefer: "return=representation" }); assert.equal(r.status, 200); assert.equal(r.data.length, 0, "B cannot delete A");
  }
  r = await request(table, { token: b.token, method: "POST", body: { id: randomUUID(), owner_id: a.id, content: "palsu" } }); assert.equal(r.status, 403, "Forged owner denied");
  r = await request(children, { token: b.token, method: "POST", body: { id: randomUUID(), entry_id: entry, owner_id: b.id, content: "parent salah" } }); assert.equal(r.status, 409, "Cross-owner parent denied");
  r = await request(table, { token: a.token }); assert.equal(r.data.length, 1); assert.equal(r.data[0].content, "contoh sintetis");
  r = await request(children, { token: a.token }); assert.equal(r.data.length, 1); assert.equal(r.data[0].content, "lanjutan sintetis");
  console.log("PASS: local Auth + Data API owner isolation scenarios");
} finally {
  let cleanupFailed = false;
  if (createdTables) {
    try { sql("DROP TABLE public.m1_test_continuations; DROP TABLE public.m1_test_entries; NOTIFY pgrst, 'reload schema';"); }
    catch { console.error("Cleanup failed: inspect m1_test tables manually"); cleanupFailed = true; }
  }
  for (const user of users) {
    try {
      const id = typeof user === "string" ? user : user.id;
      const result = await request(`/auth/v1/admin/users/${id}`, { method: "DELETE", key: status.SERVICE_ROLE_KEY, token: status.SERVICE_ROLE_KEY });
      if (result.status !== 200) throw new Error(`status ${result.status}`);
    } catch { console.error("Cleanup failed: inspect synthetic Auth users manually"); cleanupFailed = true; }
  }
  if (cleanupFailed) process.exitCode = 1;
}
