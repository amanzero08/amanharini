-- Contoh upgrade forward-only: timestamp nullable, belum merupakan lifecycle soft delete.
BEGIN;
ALTER TABLE m1_migration_test.entries ADD COLUMN deleted_at timestamptz;
ALTER TABLE m1_migration_test.continuations ADD COLUMN deleted_at timestamptz;
COMMIT;
