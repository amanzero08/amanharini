-- Eksperimen sintetis, bukan migration produksi. Membutuhkan role authenticated dan auth.uid().
BEGIN;
CREATE SCHEMA m1_migration_test;
CREATE TABLE m1_migration_test.entries (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL,
  content text NOT NULL CHECK (length(trim(content)) > 0),
  UNIQUE (id, owner_id)
);
CREATE TABLE m1_migration_test.continuations (
  id uuid PRIMARY KEY,
  entry_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  content text NOT NULL CHECK (length(trim(content)) > 0),
  FOREIGN KEY (entry_id, owner_id) REFERENCES m1_migration_test.entries (id, owner_id)
);
ALTER TABLE m1_migration_test.entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE m1_migration_test.continuations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON SCHEMA m1_migration_test FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA m1_migration_test FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA m1_migration_test TO authenticated;
GRANT SELECT, INSERT, UPDATE ON m1_migration_test.entries, m1_migration_test.continuations TO authenticated;
CREATE POLICY owner_entries ON m1_migration_test.entries TO authenticated
  USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY owner_continuations ON m1_migration_test.continuations TO authenticated
  USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));
COMMIT;
