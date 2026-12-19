CREATE TABLE "entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid DEFAULT auth.uid() NOT NULL,
	"content" text NOT NULL,
	"source_type" text DEFAULT 'text' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "entries_id_user_id_unique" UNIQUE("id","user_id"),
	CONSTRAINT "entries_content_non_empty" CHECK (length(trim("entries"."content")) > 0),
	CONSTRAINT "entries_source_type_valid" CHECK ("entries"."source_type" IN ('text', 'voice_transcript')),
	CONSTRAINT "entries_version_positive" CHECK ("entries"."version" >= 1)
);
--> statement-breakpoint
CREATE TABLE "entry_continuations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entry_id" uuid NOT NULL,
	"user_id" uuid DEFAULT auth.uid() NOT NULL,
	"content" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "entry_continuations_content_non_empty" CHECK (length(trim("entry_continuations"."content")) > 0),
	CONSTRAINT "entry_continuations_version_positive" CHECK ("entry_continuations"."version" >= 1)
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"display_name" text,
	"timezone" text,
	"locale" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_settings" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"ai_enabled" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "entry_continuations" ADD CONSTRAINT "entry_continuations_entry_user_fk" FOREIGN KEY ("entry_id","user_id") REFERENCES "public"."entries"("id","user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "entries_user_created_idx" ON "entries" USING btree ("user_id","created_at" DESC NULLS LAST,"id" DESC NULLS LAST) WHERE "entries"."deleted_at" IS NULL;--> statement-breakpoint
CREATE INDEX "entry_continuations_entry_user_created_idx" ON "entry_continuations" USING btree ("entry_id","user_id","created_at","id") WHERE "entry_continuations"."deleted_at" IS NULL;
;--> statement-breakpoint
ALTER TABLE "public"."profiles" ADD CONSTRAINT "profiles_user_id_auth_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "public"."user_settings" ADD CONSTRAINT "user_settings_user_id_auth_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "public"."entries" ADD CONSTRAINT "entries_user_id_auth_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."user_settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."entries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."entry_continuations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."profiles" FROM PUBLIC, anon, authenticated;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."user_settings" FROM PUBLIC, anon, authenticated;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."entries" FROM PUBLIC, anon, authenticated;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."entry_continuations" FROM PUBLIC, anon, authenticated;--> statement-breakpoint
GRANT SELECT ON TABLE "public"."profiles" TO authenticated;--> statement-breakpoint
GRANT INSERT ("user_id", "display_name", "timezone", "locale") ON TABLE "public"."profiles" TO authenticated;--> statement-breakpoint
GRANT UPDATE ("display_name", "timezone", "locale") ON TABLE "public"."profiles" TO authenticated;--> statement-breakpoint
GRANT SELECT ON TABLE "public"."user_settings" TO authenticated;--> statement-breakpoint
GRANT INSERT ("user_id", "ai_enabled") ON TABLE "public"."user_settings" TO authenticated;--> statement-breakpoint
GRANT UPDATE ("ai_enabled") ON TABLE "public"."user_settings" TO authenticated;--> statement-breakpoint
GRANT SELECT ON TABLE "public"."entries" TO authenticated;--> statement-breakpoint
GRANT INSERT ("id", "user_id", "content", "source_type") ON TABLE "public"."entries" TO authenticated;--> statement-breakpoint
GRANT UPDATE ("content", "deleted_at") ON TABLE "public"."entries" TO authenticated;--> statement-breakpoint
GRANT SELECT ON TABLE "public"."entry_continuations" TO authenticated;--> statement-breakpoint
GRANT INSERT ("id", "entry_id", "user_id", "content") ON TABLE "public"."entry_continuations" TO authenticated;--> statement-breakpoint
GRANT UPDATE ("content", "deleted_at") ON TABLE "public"."entry_continuations" TO authenticated;--> statement-breakpoint
CREATE POLICY "profiles_owner_policy" ON "public"."profiles" TO authenticated USING ((SELECT auth.uid()) = "user_id") WITH CHECK ((SELECT auth.uid()) = "user_id");--> statement-breakpoint
CREATE POLICY "user_settings_owner_policy" ON "public"."user_settings" TO authenticated USING ((SELECT auth.uid()) = "user_id") WITH CHECK ((SELECT auth.uid()) = "user_id");--> statement-breakpoint
CREATE POLICY "entries_owner_policy" ON "public"."entries" TO authenticated USING ((SELECT auth.uid()) = "user_id") WITH CHECK ((SELECT auth.uid()) = "user_id");--> statement-breakpoint
CREATE POLICY "entry_continuations_owner_policy" ON "public"."entry_continuations" TO authenticated USING ((SELECT auth.uid()) = "user_id") WITH CHECK ((SELECT auth.uid()) = "user_id");--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."enforce_profile_fields"() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF TG_TABLE_NAME = 'profiles' THEN
      NEW.created_at := now();
    END IF;
    NEW.updated_at := now();
    RETURN NEW;
  END IF;
  NEW.user_id := OLD.user_id;
  IF TG_TABLE_NAME = 'profiles' THEN
    NEW.created_at := OLD.created_at;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."enforce_journal_fields"() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := now();
    NEW.updated_at := now();
    NEW.version := 1;
    NEW.deleted_at := NULL;
    RETURN NEW;
  END IF;
  NEW.id := OLD.id;
  NEW.user_id := OLD.user_id;
  IF TG_TABLE_NAME = 'entry_continuations' THEN
    NEW.entry_id := OLD.entry_id;
  END IF;
  NEW.created_at := OLD.created_at;
  NEW.updated_at := now();
  NEW.version := OLD.version + 1;
  IF OLD.deleted_at IS NOT NULL THEN
    NEW.deleted_at := OLD.deleted_at;
  ELSIF NEW.deleted_at IS NOT NULL THEN
    NEW.deleted_at := now();
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
REVOKE ALL ON FUNCTION "public"."enforce_profile_fields"() FROM PUBLIC, anon;--> statement-breakpoint
REVOKE ALL ON FUNCTION "public"."enforce_journal_fields"() FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION "public"."enforce_profile_fields"() TO authenticated;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION "public"."enforce_journal_fields"() TO authenticated;--> statement-breakpoint
CREATE TRIGGER "profiles_enforce_fields" BEFORE INSERT OR UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_profile_fields"();--> statement-breakpoint
CREATE TRIGGER "user_settings_enforce_fields" BEFORE INSERT OR UPDATE ON "public"."user_settings" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_profile_fields"();--> statement-breakpoint
CREATE TRIGGER "entries_enforce_fields" BEFORE INSERT OR UPDATE ON "public"."entries" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_journal_fields"();--> statement-breakpoint
CREATE TRIGGER "entry_continuations_enforce_fields" BEFORE INSERT OR UPDATE ON "public"."entry_continuations" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_journal_fields"();
