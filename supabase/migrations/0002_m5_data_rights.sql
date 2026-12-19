CREATE TABLE "deletion_reconciliation_log" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"deleted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deletion_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"receipt_token_hash" text NOT NULL,
	"status" text DEFAULT 'processing' NOT NULL,
	"error_code" text,
	"expires_at" timestamp with time zone DEFAULT now() + interval '7 days' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "deletion_requests_receipt_token_hash_unique" UNIQUE("receipt_token_hash"),
	CONSTRAINT "deletion_requests_status_valid" CHECK ("deletion_requests"."status" IN ('processing', 'completed', 'failed'))
);
;--> statement-breakpoint
ALTER TABLE "public"."deletion_requests" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."deletion_reconciliation_log" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."deletion_requests" FROM PUBLIC, anon, authenticated;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."deletion_reconciliation_log" FROM PUBLIC, anon, authenticated;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "public"."deletion_requests", "public"."deletion_reconciliation_log" TO service_role;--> statement-breakpoint
GRANT SELECT, DELETE ON TABLE "public"."ai_reflections", "public"."entry_continuations", "public"."entries", "public"."user_settings", "public"."profiles" TO service_role;--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."export_user_snapshot"("p_include_ai" boolean DEFAULT false) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
SELECT jsonb_build_object(
  'schema_version', 'amanharini.export.v1',
  'exported_at', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
  'include_ai', COALESCE(p_include_ai, false),
  'account', jsonb_build_object(
    'user_id', (SELECT auth.uid()),
    'profile', COALESCE(
      (SELECT jsonb_build_object('display_name', p.display_name, 'timezone', p.timezone, 'locale', p.locale)
       FROM "public"."profiles" p WHERE p.user_id = (SELECT auth.uid())),
      jsonb_build_object('display_name', null, 'timezone', null, 'locale', null)
    ),
    'settings', COALESCE(
      (SELECT jsonb_build_object('ai_enabled', s.ai_enabled)
       FROM "public"."user_settings" s WHERE s.user_id = (SELECT auth.uid())),
      jsonb_build_object('ai_enabled', false)
    )
  ),
  'entries', COALESCE(
    (SELECT jsonb_agg(
      (
        jsonb_build_object(
          'id', e.id,
          'content', e.content,
          'source_type', e.source_type,
          'version', e.version,
          'created_at', e.created_at,
          'updated_at', e.updated_at,
          'continuations', COALESCE(
            (SELECT jsonb_agg(
              jsonb_build_object(
                'id', c.id,
                'content', c.content,
                'version', c.version,
                'created_at', c.created_at,
                'updated_at', c.updated_at
              ) ORDER BY c.created_at ASC, c.id ASC
            ) FROM "public"."entry_continuations" c
              WHERE c.entry_id = e.id AND c.user_id = (SELECT auth.uid()) AND c.deleted_at IS NULL),
            '[]'::jsonb
          )
        ) || CASE WHEN COALESCE(p_include_ai, false) THEN
          jsonb_build_object(
            'ai_reflections', COALESCE(
              (SELECT jsonb_agg(
                jsonb_build_object(
                  'id', r.id,
                  'content', r.content,
                  'response_type', r.response_type,
                  'source_version', r.source_version,
                  'is_stale', r.is_stale,
                  'provider', r.provider,
                  'model', r.model,
                  'prompt_version', r.prompt_version,
                  'created_at', r.created_at
                ) ORDER BY r.created_at DESC, r.id DESC
              ) FROM "public"."ai_reflections" r
                WHERE r.entry_id = e.id AND r.user_id = (SELECT auth.uid()) AND r.deleted_at IS NULL),
              '[]'::jsonb
            )
          )
        ELSE '{}'::jsonb END
      ) ORDER BY e.created_at DESC, e.id DESC
    ) FROM "public"."entries" e WHERE e.user_id = (SELECT auth.uid()) AND e.deleted_at IS NULL),
    '[]'::jsonb
  )
);
$$;--> statement-breakpoint
REVOKE ALL ON FUNCTION "public"."export_user_snapshot"(boolean) FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION "public"."export_user_snapshot"(boolean) TO authenticated;--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."reconcile_deleted_accounts"() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE purged_count integer := 0;
BEGIN
  DELETE FROM "public"."ai_reflections" r
  USING "public"."deletion_reconciliation_log" l
  WHERE r.user_id = l.user_id;

  DELETE FROM "public"."entry_continuations" c
  USING "public"."deletion_reconciliation_log" l
  WHERE c.user_id = l.user_id;

  DELETE FROM "public"."entries" e
  USING "public"."deletion_reconciliation_log" l
  WHERE e.user_id = l.user_id;

  DELETE FROM "public"."user_settings" s
  USING "public"."deletion_reconciliation_log" l
  WHERE s.user_id = l.user_id;

  DELETE FROM "public"."profiles" p
  USING "public"."deletion_reconciliation_log" l
  WHERE p.user_id = l.user_id;

  DELETE FROM "auth"."users" u
  USING "public"."deletion_reconciliation_log" l
  WHERE u.id = l.user_id;
  GET DIAGNOSTICS purged_count = ROW_COUNT;

  RETURN purged_count;
END;
$$;--> statement-breakpoint
REVOKE ALL ON FUNCTION "public"."reconcile_deleted_accounts"() FROM PUBLIC, anon, authenticated;
