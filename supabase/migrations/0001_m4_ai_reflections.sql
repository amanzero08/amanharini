CREATE TABLE "ai_reflections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid DEFAULT auth.uid() NOT NULL,
	"entry_id" uuid NOT NULL,
	"idempotency_key" text NOT NULL,
	"content" text NOT NULL,
	"response_type" text DEFAULT 'reflection' NOT NULL,
	"source_version" text NOT NULL,
	"is_stale" boolean DEFAULT false NOT NULL,
	"provider" text NOT NULL,
	"model" text NOT NULL,
	"prompt_version" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "ai_reflections_user_entry_idempotency_unique" UNIQUE("user_id","entry_id","idempotency_key"),
	CONSTRAINT "ai_reflections_content_non_empty" CHECK (length(trim("ai_reflections"."content")) > 0),
	CONSTRAINT "ai_reflections_idempotency_non_empty" CHECK (length(trim("ai_reflections"."idempotency_key")) > 0),
	CONSTRAINT "ai_reflections_response_type_valid" CHECK ("ai_reflections"."response_type" IN ('reflection', 'safety_fallback'))
);
--> statement-breakpoint
ALTER TABLE "ai_reflections" ADD CONSTRAINT "ai_reflections_entry_user_fk" FOREIGN KEY ("entry_id","user_id") REFERENCES "public"."entries"("id","user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_reflections_entry_user_created_idx" ON "ai_reflections" USING btree ("entry_id","user_id","created_at" DESC NULLS LAST,"id" DESC NULLS LAST) WHERE "ai_reflections"."deleted_at" IS NULL;
;--> statement-breakpoint
ALTER TABLE "public"."ai_reflections" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."ai_reflections" FROM PUBLIC, anon, authenticated;--> statement-breakpoint
GRANT SELECT ON TABLE "public"."ai_reflections" TO authenticated;--> statement-breakpoint
GRANT INSERT ("id", "user_id", "entry_id", "idempotency_key", "content", "response_type", "source_version", "is_stale", "provider", "model", "prompt_version") ON TABLE "public"."ai_reflections" TO authenticated;--> statement-breakpoint
GRANT UPDATE ("is_stale", "deleted_at") ON TABLE "public"."ai_reflections" TO authenticated;--> statement-breakpoint
CREATE POLICY "ai_reflections_owner_policy" ON "public"."ai_reflections" TO authenticated USING ((SELECT auth.uid()) = "user_id") WITH CHECK ((SELECT auth.uid()) = "user_id");--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."enforce_ai_reflection_fields"() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := now();
    NEW.deleted_at := NULL;
    RETURN NEW;
  END IF;
  NEW.id := OLD.id;
  NEW.user_id := OLD.user_id;
  NEW.entry_id := OLD.entry_id;
  NEW.idempotency_key := OLD.idempotency_key;
  NEW.content := OLD.content;
  NEW.response_type := OLD.response_type;
  NEW.source_version := OLD.source_version;
  NEW.provider := OLD.provider;
  NEW.model := OLD.model;
  NEW.prompt_version := OLD.prompt_version;
  NEW.created_at := OLD.created_at;
  IF OLD.is_stale THEN
    NEW.is_stale := true;
  END IF;
  IF OLD.deleted_at IS NOT NULL THEN
    NEW.deleted_at := OLD.deleted_at;
  ELSIF NEW.deleted_at IS NOT NULL THEN
    NEW.deleted_at := now();
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."mark_ai_reflections_stale"() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE target_entry_id uuid;
BEGIN
  IF OLD.content IS NOT DISTINCT FROM NEW.content OR NEW.deleted_at IS NOT NULL THEN
    RETURN NEW;
  END IF;
  IF TG_TABLE_NAME = 'entries' THEN
    target_entry_id := NEW.id;
  ELSE
    target_entry_id := NEW.entry_id;
  END IF;
  UPDATE "public"."ai_reflections"
  SET "is_stale" = true
  WHERE "entry_id" = target_entry_id
    AND "user_id" = NEW.user_id
    AND "deleted_at" IS NULL
    AND "is_stale" = false;
  RETURN NEW;
END;
$$;--> statement-breakpoint
REVOKE ALL ON FUNCTION "public"."enforce_ai_reflection_fields"() FROM PUBLIC, anon;--> statement-breakpoint
REVOKE ALL ON FUNCTION "public"."mark_ai_reflections_stale"() FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION "public"."enforce_ai_reflection_fields"() TO authenticated;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION "public"."mark_ai_reflections_stale"() TO authenticated;--> statement-breakpoint
CREATE TRIGGER "ai_reflections_enforce_fields" BEFORE INSERT OR UPDATE ON "public"."ai_reflections" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_ai_reflection_fields"();--> statement-breakpoint
CREATE TRIGGER "entries_mark_ai_stale" AFTER UPDATE ON "public"."entries" FOR EACH ROW EXECUTE FUNCTION "public"."mark_ai_reflections_stale"();--> statement-breakpoint
CREATE TRIGGER "entry_continuations_mark_ai_stale" AFTER UPDATE ON "public"."entry_continuations" FOR EACH ROW EXECUTE FUNCTION "public"."mark_ai_reflections_stale"();
