-- Local MVP Seed Data (Non-Production)
-- Executed automatically by `supabase db reset --local`.
-- Creates 1 local demo account (`demo@amanharini.local` / `AmanhariniLokal123!`)
-- with 5 realistic Indonesian journal entries, continuations, and sample reflections.

DO $$
DECLARE
  demo_user_id uuid := '11111111-1111-4111-8111-111111111111';
  e1_id uuid := '22222222-2222-4222-8222-222222222201';
  e2_id uuid := '22222222-2222-4222-8222-222222222202';
  e3_id uuid := '22222222-2222-4222-8222-222222222203';
  e4_id uuid := '22222222-2222-4222-8222-222222222204';
  e5_id uuid := '22222222-2222-4222-8222-222222222205';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = demo_user_id) THEN
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      demo_user_id,
      'authenticated',
      'authenticated',
      'demo@amanharini.local',
      extensions.crypt('AmanhariniLokal123!', extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Pengguna Lokal"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    INSERT INTO auth.identities (
      id,
      user_id,
      provider_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      demo_user_id,
      demo_user_id::text,
      jsonb_build_object('sub', demo_user_id::text, 'email', 'demo@amanharini.local'),
      'email',
      now(),
      now(),
      now()
    );
  END IF;

  INSERT INTO public.profiles (user_id, display_name, timezone, locale)
  VALUES (demo_user_id, 'Pengguna Lokal', 'Asia/Jakarta', 'id-ID')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_settings (user_id, ai_enabled)
  VALUES (demo_user_id, true)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.entries (id, user_id, content, source_type)
  VALUES
    (e5_id, demo_user_id, 'Mengalah di antrean pagi agar seorang ayah dengan anaknya bisa lebih cepat sampai.', 'text'),
    (e4_id, demo_user_id, 'Ternyata kegagalan proyek bulan lalu mengajariku cara berhenti dan menyusun ulang prioritas dengan lebih tenang.', 'text'),
    (e3_id, demo_user_id, 'Melihat petugas parkir membantu seorang nenek menyeberang saat gerimis mulai turun.', 'text'),
    (e2_id, demo_user_id, 'Ibu menelepon hanya untuk memastikan aku sudah makan malam.', 'text'),
    (e1_id, demo_user_id, 'Tadi sore rekan kerja mendengarkan ceritaku tanpa terburu-buru.', 'text')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.entry_continuations (id, entry_id, user_id, content)
  VALUES (
    '33333333-3333-4333-8333-333333333301',
    e1_id,
    demo_user_id,
    'Aku jadi sadar aku juga ingin lebih hadir waktu orang lain bercerita.'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.ai_reflections (
    id, user_id, entry_id, idempotency_key, content, response_type, source_version, is_stale, provider, model, prompt_version
  ) VALUES
    (
      '44444444-4444-4444-8444-444444444401',
      demo_user_id,
      e1_id,
      'seed-e1-reflection',
      'Didengarkan dengan utuh sering kali jadi kebaikan yang paling terasa.',
      'reflection',
      '1',
      false,
      'seed',
      'local-seed-v1',
      'seed-v1'
    ),
    (
      '44444444-4444-4444-8444-444444444402',
      demo_user_id,
      e2_id,
      'seed-e2-reflection',
      'Perhatian sederhana yang tetap hangat.',
      'reflection',
      '1',
      false,
      'seed',
      'local-seed-v1',
      'seed-v1'
    )
  ON CONFLICT (user_id, entry_id, idempotency_key) DO NOTHING;
END $$;
