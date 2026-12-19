// Hanya untuk container proyek lokal; membuat dan menghapus dua database sintetis.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";

const container = "supabase_db_amanharini_newconcept";
const databases = [];
function psql(db, query) {
  return execFileSync("docker", ["exec", "-i", container, "psql", "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-U", "postgres", "-d", db], { input: query, encoding: "utf8" }).trim();
}
const file = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const baseline = file("migration-001.sql"), upgrade = file("migration-002.sql"), check = file("migration-check.sql");
try {
  for (const mode of ["fresh", "upgrade"]) {
    const name = `m1_exp_${randomBytes(8).toString("hex")}`;
    assert.equal(psql("postgres", `SELECT count(*) FROM pg_database WHERE datname = '${name}';`), "0");
    psql("postgres", `CREATE DATABASE ${name} TEMPLATE template0;`);
    databases.push(name);
    psql(name, `CREATE SCHEMA auth;
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      GRANT USAGE ON SCHEMA auth TO authenticated;
      GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated;`);
    psql(name, baseline);
    if (mode === "upgrade") {
      psql(name, `INSERT INTO m1_migration_test.entries VALUES ('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'baseline sintetis');`);
    }
    psql(name, upgrade);
    if (mode === "upgrade") {
      assert.equal(psql(name, "SELECT count(*) FROM m1_migration_test.entries WHERE content = 'baseline sintetis' AND deleted_at IS NULL;"), "1", "Existing row not preserved");
    }
    psql(name, check);
    console.log(`PASS: ${mode} experimental SQL and isolation checks`);
  }
} finally {
  let failed = false;
  for (const name of databases) {
    try { psql("postgres", `DROP DATABASE ${name};`); }
    catch { failed = true; console.error(`Cleanup failed for ${name}; inspect manually`); }
  }
  if (failed) process.exitCode = 1;
}
