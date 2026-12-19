-- Assertions dijalankan setelah fresh atau upgrade; semua data sintetis.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'm1_migration_test' AND table_name = 'entries' AND column_name = 'deleted_at') OR
     NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'm1_migration_test' AND table_name = 'continuations' AND column_name = 'deleted_at') THEN
    RAISE EXCEPTION 'Upgrade columns missing';
  END IF;
  IF has_table_privilege('anon', 'm1_migration_test.entries', 'SELECT') OR
     has_table_privilege('authenticated', 'm1_migration_test.entries', 'DELETE') THEN
    RAISE EXCEPTION 'Unexpected grant';
  END IF;
END $$;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
INSERT INTO m1_migration_test.entries (id, owner_id, content) VALUES ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'sintetis A');
INSERT INTO m1_migration_test.continuations (id, entry_id, owner_id, content) VALUES ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'sintetis A');
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false);
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM m1_migration_test.entries) OR EXISTS (SELECT 1 FROM m1_migration_test.continuations) THEN RAISE EXCEPTION 'RLS isolation failed'; END IF;
  BEGIN
    INSERT INTO m1_migration_test.continuations (id, entry_id, owner_id, content) VALUES ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'parent salah');
    RAISE EXCEPTION 'Cross-owner parent allowed';
  EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;
RESET ROLE;
