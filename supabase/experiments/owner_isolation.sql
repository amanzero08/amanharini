-- Eksperimen sintetis saja. Tidak untuk migration, produksi, atau data pengguna.
-- Seluruh objek dan data dibatalkan pada akhir transaksi; jalankan dengan ON_ERROR_STOP.
BEGIN;
CREATE SCHEMA m1_experiment;
CREATE TABLE m1_experiment.entries (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL,
  content text NOT NULL CHECK (length(trim(content)) > 0),
  UNIQUE (id, owner_id)
);
CREATE TABLE m1_experiment.continuations (
  id uuid PRIMARY KEY,
  entry_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  content text NOT NULL CHECK (length(trim(content)) > 0),
  FOREIGN KEY (entry_id, owner_id) REFERENCES m1_experiment.entries (id, owner_id)
);
ALTER TABLE m1_experiment.entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE m1_experiment.continuations ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA m1_experiment TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON m1_experiment.entries, m1_experiment.continuations TO authenticated;
CREATE POLICY owner_entries ON m1_experiment.entries TO authenticated
  USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY owner_continuations ON m1_experiment.continuations TO authenticated
  USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
INSERT INTO m1_experiment.entries VALUES ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'contoh A');
INSERT INTO m1_experiment.continuations VALUES ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'lanjutan A');
DO $$ BEGIN
  IF (SELECT count(*) FROM m1_experiment.entries) <> 1 OR (SELECT count(*) FROM m1_experiment.continuations) <> 1 THEN
    RAISE EXCEPTION 'Owner A tidak dapat membaca data sendiri';
  END IF;
END $$;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
DO $$ DECLARE n integer; BEGIN
  IF EXISTS (SELECT 1 FROM m1_experiment.entries) OR EXISTS (SELECT 1 FROM m1_experiment.continuations) THEN
    RAISE EXCEPTION 'B dapat membaca data A';
  END IF;
  UPDATE m1_experiment.entries SET content = 'ubah B';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 0 THEN RAISE EXCEPTION 'B dapat mengubah data A'; END IF;
  DELETE FROM m1_experiment.continuations;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 0 THEN RAISE EXCEPTION 'B dapat menghapus lanjutan A'; END IF;
  BEGIN
    INSERT INTO m1_experiment.entries VALUES ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'pemalsuan');
    RAISE EXCEPTION 'B dapat memalsukan owner';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    INSERT INTO m1_experiment.continuations VALUES ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'parent salah');
    RAISE EXCEPTION 'B dapat memakai parent A';
  EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$ BEGIN
  IF has_schema_privilege(current_user, 'm1_experiment', 'USAGE') THEN
    RAISE EXCEPTION 'Anonymous memiliki akses schema';
  END IF;
END $$;
RESET ROLE;
DO $$ BEGIN
  IF (SELECT count(*) FROM m1_experiment.entries) <> 1 OR (SELECT count(*) FROM m1_experiment.continuations) <> 1 THEN
    RAISE EXCEPTION 'Data sintetis berubah secara tidak sah';
  END IF;
END $$;
ROLLBACK;
