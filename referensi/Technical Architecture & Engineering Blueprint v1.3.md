AMANHARINI

Technical Architecture & Engineering Blueprint

Version: 1.3
Document Status: Proposed — Technical Baseline
Product: amanharini
Parent Brand: Amanzero
Architecture Style: Modular Monolith
Primary Platform: Responsive Web Application / PWA-ready
Primary Language: TypeScript
AI Provider: belum dipilih; Gemini kandidat awal evaluasi melalui adapter

---

DOCUMENT CONTROL

1. Purpose

Dokumen ini menetapkan fondasi teknis dan engineering architecture untuk membangun amanharini.

Dokumen berfungsi sebagai:

1. Acuan pemilihan dan penggunaan teknologi.
2. Pedoman arsitektur aplikasi.
3. Blueprint struktur proyek dan kode.
4. Acuan perancangan database.
5. Pedoman integrasi AI dan Gemini.
6. Standar keamanan, privasi, dan pengelolaan data.
7. Pedoman pengembangan, pengujian, deployment, dan maintenance.
8. Fondasi untuk pengembangan aplikasi lain dalam ekosistem Amanzero.

Dokumen ini harus dibaca bersama:

- AMANHARINI — Final Brand Identity Design Brief v1.0.
- AMANHARINI — Product Philosophy & Experience Constitution.
- AMANHARINI — Product Strategy & MVP Product Requirements Document v1.3.

Constitution adalah otoritas tertinggi; PRD menetapkan scope dan prioritas produk, sedangkan Experience Architecture & UX Specification menetapkan pengalaman sesuai PRD. Blueprint ini menetapkan arah teknis dan tidak mengubah keputusan dokumen yang lebih tinggi. Hierarki lengkap mengikuti PRD §30; spesifikasi AI dan data/privacy yang disebut di sana mengatur domainnya masing-masing.

Jika ada konflik, catat dan eskalasi kepada pemilik keputusan; jangan menyelesaikannya dengan asumsi implementasi. Urutan fase engineering adalah urutan kerja, bukan perubahan prioritas atau izin merilis MVP tanpa seluruh P0 dan release gates PRD.

2. Foundational Product Statement

«We are not building an app that teaches people to be good. We are creating a space where people can notice the goodness already present in life.»

Prinsip ini harus memengaruhi keputusan arsitektur, khususnya:

- Data capture tidak boleh bergantung pada AI.
- AI bukan pusat seluruh aktivitas pengguna.
- Pengguna tetap memiliki kendali atas catatan dan refleksinya.
- Data pribadi tidak digunakan untuk tujuan yang tidak dipahami pengguna.
- Sistem tidak mengukur nilai seseorang berdasarkan aktivitas atau frekuensi penggunaan.
- Kompleksitas teknologi tidak boleh mengganggu kesederhanaan pengalaman.

3. Architecture Principles

Principle| Technical Interpretation
Human before technology| Teknologi melayani pengalaman manusia
Privacy by default| Data privat sejak awal
Capture first| Pencatatan tidak bergantung pada AI
AI as companion| AI adalah capability, bukan pusat aplikasi
User data ownership| Data asli tetap milik dan berada dalam kendali pengguna
Modular by design| Domain memiliki batas tanggung jawab yang jelas
Replaceable infrastructure| Provider eksternal dapat diganti
Progressive complexity| Fitur bertambah tanpa membebani pengalaman
Security by design| Keamanan dibangun sejak awal
Sustainable engineering| Mudah dipahami, diuji, dan dipelihara

---

PART I — TECHNOLOGY FOUNDATION

4. Recommended Technology Stack

4.1 Core Stack

Layer| Technology| Responsibility
Framework| Next.js| Full-stack application framework
UI Library| React| Component-based interface
Language| TypeScript| Type safety
Rendering| Next.js App Router| Server and client rendering
Styling| Tailwind CSS| Utility-based styling
UI Components| shadcn/ui| Reusable accessible components
Database| Supabase PostgreSQL| Primary relational database
ORM / Schema| Drizzle Kit / Drizzle ORM| Schema definitions, migrations & type inference (Data API default untuk user-scoped; SR-07)
Authentication| Supabase Auth| Identity and authentication
Storage| Supabase Storage| Audio and attachments
AI| Belum dipilih; evaluasi Gemini dan alternatif| Thoughtful Companion and AI capabilities
AI SDK| Ditentukan setelah evaluasi provider| Contoh Gemini: @google/genai, belum dipilih
Validation| Zod| Runtime validation
Forms| React Hook Form| Form state management
Package Manager| pnpm| Dependency management
Unit Testing| Vitest| Unit and integration tests
E2E Testing| Playwright| End-to-end testing
Deployment| Vercel| Application hosting
Monitoring| Sentry| Error monitoring
Analytics| Privacy-conscious analytics| Product health measurement

4.2 Technology Selection Rationale

Next.js + React

Next.js App Router menjadi fondasi aplikasi.

Alasan:

- Sudah sesuai dengan kompetensi engineering yang tersedia.
- Mendukung server-side rendering.
- Mendukung React Server Components.
- Memiliki Route Handlers untuk API.
- Mendukung pola aplikasi full-stack.
- Ekosistem luas dan matang.

Tailwind CSS + shadcn/ui

Tailwind digunakan sebagai styling foundation.

shadcn/ui digunakan sebagai sumber komponen dasar yang dapat dimiliki dan dikustomisasi oleh proyek.

Prinsip implementasi:

- Tidak menjadikan komponen shadcn/ui sebagai identitas visual final.
- Menggunakan semantic design tokens.
- Memisahkan komponen generik dari komponen domain amanharini.
- Menghindari styling yang tersebar dan sulit dipelihara.
- Mempertahankan accessibility.

Supabase + Drizzle

Keduanya digunakan dengan tanggung jawab berbeda.

Supabase menyediakan:

- PostgreSQL.
- Authentication.
- Object Storage.
- Realtime apabila diperlukan.
- Platform database management.

Drizzle menyediakan:

- Typed schema.
- Query builder.
- Relational query.
- Database migrations.
- Type inference.

Keputusan DS-01 baseline M1 (Self-Reviewed, 2026-12-19): operasi user-scoped memakai Supabase Data API melalui server client dengan sesi pengguna terverifikasi (`GRANT SELECT, INSERT, UPDATE` ke `authenticated`, `anon` revoked, RLS `(SELECT auth.uid()) = user_id`, fail-closed JWT). Drizzle Kit dipakai untuk schema/migration; akses langsung hanya pengecualian terinventarisasi setelah review Security dan pengujian (tanpa `service_role` di M1). Independent Security review tetap wajib sebelum `G1`.

Supabase Auth dan Supabase Storage digunakan melalui SDK resmi sesuai kebutuhan.

Google Gemini

Gemini adalah kandidat awal evaluasi, bukan provider yang telah dipilih. Evaluasi dengan data sintetis dan bandingkan alternatif; keputusan akhir memerlukan due diligence, review Safety dan Privacy/Legal, serta bukti konfigurasi. Aplikasi tidak boleh bergantung langsung pada API Gemini di seluruh business logic.

Seluruh integrasi AI harus melalui internal AI abstraction layer.

---

5. Architecture Style

5.1 Modular Monolith

Arsitektur utama adalah Modular Monolith.

Aplikasi berjalan sebagai satu deployment utama, tetapi kode dibagi ke dalam domain modules dengan tanggung jawab dan batas yang jelas.

Alasan memilih Modular Monolith:

1. Kompleksitas operasional lebih rendah dibandingkan microservices.
2. Lebih cepat dikembangkan untuk MVP.
3. Memudahkan transaksi database.
4. Memudahkan debugging.
5. Mengurangi biaya infrastruktur.
6. Tetap memungkinkan pemisahan service di masa depan.

Tidak ada kebutuhan untuk membangun microservices pada tahap awal.

5.2 High-Level Architecture

┌──────────────────────────────────────────┐
│              USER DEVICES                │
│                                          │
│       Mobile Browser / Desktop           │
└────────────────────┬─────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────┐
│             PRESENTATION                 │
│                                          │
│             Next.js + React              │
│                                          │
│   Today | Journal | Entry | Settings     │
└────────────────────┬─────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────┐
│             APPLICATION LAYER            │
│                                          │
│       Server Actions / Route Handlers    │
│                                          │
│ Authentication | Validation | Use Cases │
└────────────────────┬─────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────┐
│               DOMAIN LAYER               │
│                                          │
│  Journal | Companion | Reflection        │
│  Identity | Privacy | Export             │
│                                          │
│       Business Rules and Policies        │
└──────────────┬───────────────────────────┘
               │
       ┌───────┴─────────┐
       ▼                 ▼
┌───────────────┐  ┌───────────────────────┐
│ INFRASTRUCTURE│  │ AI ORCHESTRATION      │
│               │  │                       │
│ Drizzle ORM   │  │ Context Builder       │
│ Supabase Auth │  │ Prompt Management     │
│ Supabase DB   │  │ AI Provider Interface │
│ Supabase      │  │                       │
│ Storage       │  │ Provider Adapter      │
└───────┬───────┘  └───────────────────────┘
        │
        ▼
┌──────────────────────────────────────────┐
│            EXTERNAL SERVICES             │
│                                          │
│ Supabase PostgreSQL                      │
│ Supabase Storage                         │
│ AI Provider (belum dipilih)              │
│ Email Provider                           │
│ Monitoring / Analytics                   │
└──────────────────────────────────────────┘

5.3 Architectural Boundaries

Setiap lapisan memiliki batas tanggung jawab.

Layer| May Access| Must Not Own
Presentation| Application use cases| Database queries
Application| Domain and infrastructure interfaces| UI rendering
Domain| Business rules and domain types| Framework-specific code
Infrastructure| Database and external providers| Product decisions
AI Orchestration| AI provider and permitted context| Unrestricted journal access

Prinsip penting:

- UI tidak mengakses database secara langsung.
- Domain logic tidak bergantung pada Gemini.
- Business logic tidak bergantung pada komponen React.
- Provider eksternal tidak menentukan struktur internal seluruh aplikasi.
- Semua input eksternal divalidasi sebelum digunakan.

---

PART II — APPLICATION STRUCTURE

6. Project Structure

Struktur berikut direkomendasikan sebagai baseline.

amanharini/
│
├── public/
│   ├── icons/
│   ├── images/
│   └── manifest.webmanifest
│
├── src/
│   │
│   ├── app/
│   │   ├── (marketing)/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── signup/
│   │   │   └── callback/
│   │   │
│   │   ├── (app)/
│   │   │   ├── today/
│   │   │   ├── journal/
│   │   │   ├── entry/
│   │   │   └── settings/
│   │   │
│   │   ├── api/
│   │   │   ├── ai/
│   │   │   ├── transcription/
│   │   │   └── exports/
│   │   │
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   └── error.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── navigation/
│   │   └── feedback/
│   │
│   ├── features/
│   │   │
│   │   ├── identity/
│   │   ├── journal/
│   │   ├── companion/
│   │   ├── reflection/
│   │   ├── audio/
│   │   ├── search/
│   │   ├── privacy/
│   │   └── settings/
│   │
│   ├── lib/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── storage/
│   │   ├── ai/
│   │   ├── validation/
│   │   ├── security/
│   │   ├── observability/
│   │   └── utils/
│   │
│   ├── server/
│   │   ├── actions/
│   │   ├── services/
│   │   └── policies/
│   │
│   ├── config/
│   │
│   └── types/
│
├── drizzle/
│   └── migrations/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── scripts/
│
├── docs/
│   ├── architecture/
│   ├── database/
│   ├── ai/
│   ├── security/
│   └── decisions/
│
├── drizzle.config.ts
├── next.config.ts
├── tsconfig.json
├── components.json
├── eslint.config.mjs
├── package.json
├── pnpm-lock.yaml
└── .env.example

6.1 Feature Module Convention

Setiap feature module dapat menggunakan struktur:

features/journal/
│
├── components/
├── hooks/
├── schemas/
├── services/
├── actions/
├── queries/
├── types/
├── utils/
└── index.ts

Tidak semua folder harus dibuat sejak hari pertama.

Folder hanya dibuat apabila memiliki kebutuhan nyata.

6.2 Naming Convention

Element| Convention| Example
Component| PascalCase| EntryCard.tsx
Hook| camelCase with use| useJournal.ts
Function| camelCase| createEntry()
Type| PascalCase| JournalEntry
Constant| UPPER_SNAKE_CASE| MAX_AUDIO_SIZE
Database table| snake_case plural| entries
Database field| snake_case| created_at
Route| lowercase| /journal
Feature folder| lowercase| journal

6.3 Import Rules

- Gunakan TypeScript path alias.
- Hindari circular imports.
- Hindari import internal yang menembus batas feature tanpa kontrak.
- Gunakan barrel exports secara selektif.
- Pisahkan server-only modules.
- Jangan mengimpor server secrets ke Client Components.

Contoh alias:

{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@/features/*": ["src/features/*"],
      "@/lib/*": ["src/lib/*"]
    }
  }
}

---

PART III — DOMAIN ARCHITECTURE

7. Core Domain Modules

7.1 Identity

Tanggung jawab:

- User identity.
- Authentication.
- Session.
- Account lifecycle.
- User preferences.

Tidak menyimpan password sendiri.

Supabase Auth menjadi sumber autentikasi utama.

7.2 Journal

Tanggung jawab:

- Create entry.
- Read entry.
- Update entry.
- Delete entry.
- Timeline.
- Search.
- Continuation.
- Attachments.

Journal adalah domain utama amanharini.

Journal harus tetap berfungsi walaupun seluruh layanan AI tidak tersedia.

7.3 Companion

Tanggung jawab:

- AI interaction.
- Context construction.
- Penanganan permintaan respons dasar; thread percakapan bukan scope P0.
- Gentle acknowledgement.
- Reflective response.
- Follow-up question.

Companion tidak boleh mengambil seluruh data pengguna secara otomatis.

7.4 Reflection

Tanggung jawab:

- Reflection records.
- Personal insights (future, bukan P0).
- Periodic reflections (future, bukan P0).
- Relationship between entries and reflections.

Reflection harus dipisahkan dari original journal entries.

7.5 Audio

Tanggung jawab:

- Audio recording metadata.
- Upload orchestration.
- Transcription.
- Transcript correction.
- Audio lifecycle.

Audio merupakan input alternatif, bukan fitur yang menggantikan text capture.

7.6 Privacy

Tanggung jawab:

- Privacy settings.
- AI processing permissions.
- Data export.
- Data deletion.
- Consent history.
- Access policy.

7.7 Search (`DS-06` / `SR-01` Aligned)

Tanggung jawab:

- Basic text search (pencocokan frasa literal & kata pada konten asli `entries` dan `entry_continuations` dengan normalisasi spasi/huruf `id`/Unicode per `DS-06`, terverifikasi `Data T06-01–T06-11`).
- Date filtering (P1).
- Optimasi indeks / PostgreSQL FTS (kandidat opsional pasca-P0 bila tetap memenuhi seluruh `Data T06`).
- Future semantic search.

---

PART IV — DATABASE ARCHITECTURE

8. Database Strategy

8.1 Primary Database

Supabase PostgreSQL menjadi primary database.

Alasan:

- Relational integrity.
- ACID transactions.
- JSONB support.
- Full-text search.
- Indexing.
- Row-level security.
- Mature PostgreSQL ecosystem.

8.2 ORM and Data Access Strategy (SR-07 Aligned)

Supabase Data API melalui server client dengan sesi pengguna terverifikasi adalah jalur **default** untuk seluruh operasi *user-scoped*. Drizzle Kit adalah alat schema dan migration utama, bukan jalur default akses data *user-scoped*.

Drizzle digunakan untuk:

- Schema definitions.
- Type inference.
- Migrations (Drizzle Kit).
- Query builder hanya pada pengecualian *trusted server/worker* yang terinventarisasi dan telah direview Security (tidak digunakan di M1).

Supabase SDK digunakan untuk Auth, Storage, dan Data API *user-scoped* sesuai matriks otorisasi `DS-01`.

Database Migration Ownership

Tetapkan satu sumber utama migration untuk schema aplikasi:

Drizzle Kit.

Jangan menjalankan perubahan schema yang sama melalui Drizzle Kit dan Supabase migration files secara independen.

Supabase CLI tetap dapat digunakan untuk pengelolaan lingkungan lokal dan konfigurasi platform.

Setiap perubahan schema harus:

1. Dibuat melalui migration.
2. Diuji pada development.
3. Ditinjau.
4. Diterapkan ke staging.
5. Diterapkan ke production setelah validasi.

---

9. Conceptual Database Schema

Schema berikut adalah ilustrasi konseptual, bukan schema implementasi atau kewajiban membuat tabel. Spesifikasi Data, `M1 Implementation Specification.md`, dan keputusan `DS-02` memandu model final: standar kolom waktu dan *soft delete* adalah `created_at`, `updated_at`, `deleted_at` (`timestamptz` UTC server) serta `version` (*optimistic concurrency*) per `SR-09`; attachments, insights dan tabel fitur mendatang tidak otomatis termasuk P0.

9.1 users

Identitas internal pengguna.

Field| Type| Notes
id| uuid| PK; sama dengan Supabase Auth user ID
display_name| text| Nullable
timezone| text| User timezone
locale| text| Default id-ID
created_at| timestamptz| Creation time
updated_at| timestamptz| Last update

Password dan credential tidak disimpan di tabel ini.

9.2 user_preferences

Field| Type
id| uuid
user_id| uuid
theme| text
locale| text
timezone| text
notification_enabled| boolean
created_at| timestamptz
updated_at| timestamptz

9.3 privacy_settings

Field| Type
id| uuid
user_id| uuid
ai_processing_enabled| boolean
audio_storage_enabled| boolean
location_enabled| boolean
analytics_consent| boolean
updated_at| timestamptz

Preferensi dan consent perlu memiliki makna yang berbeda.

Pengguna dapat mengubah preferensi, sementara catatan persetujuan untuk proses yang memerlukan consent eksplisit harus disimpan secara terpisah.

9.4 entries

Tabel utama jurnal.

Field| Type| Notes
id| uuid| PK
user_id| uuid| Owner
content| text| Original content
source_type| text| text / voice_transcript
version| integer| Optimistic concurrency counter (default 1)
created_at| timestamptz| System creation time (UTC server, tetap saat edit; SR-09)
updated_at| timestamptz| Last update (UTC server)
deleted_at| timestamptz| Nullable soft-delete timestamp (30-day TTL per DS-02)

Catatan:

- "content" adalah catatan asli pengguna.
- AI tidak boleh menimpa field ini.
- "created_at" dan "updated_at" mengikuti waktu server UTC (tidak memakai `captured_at` terpisah pada P0; SR-09).
- Soft delete menggunakan `deleted_at` (idempotent, 30-day TTL sebelum hard purge per DS-02; tanpa UI trash P0).
- Permintaan penghapusan permanen harus memiliki proses yang terdefinisi.

9.5 entry_continuations

Menyimpan kelanjutan sebuah entry.

Field| Type
id| uuid
entry_id| uuid
user_id| uuid
content| text
created_at| timestamptz

Setiap continuation harus memverifikasi bahwa pengguna memiliki entry induk. UX juga memerlukan waktu pembaruan ketika continuation diedit; definisi kolom, integritas kepemilikan, dan penanganan konflik ditetapkan dalam spesifikasi data sebelum implementasi.

9.6 entry_attachments

Field| Type
id| uuid
entry_id| uuid
user_id| uuid
storage_path| text
mime_type| text
file_size| bigint
created_at| timestamptz

File tidak disimpan sebagai binary dalam tabel entries.

9.7 ai_reflections

Field| Type
id| uuid
user_id| uuid
entry_id| uuid
reflection_type| text
content| text
model_provider| text
model_id| text
prompt_version| text
created_at| timestamptz

Reflection merupakan output AI yang terpisah dari original entry.

9.8 ai_interactions

Field| Type
id| uuid
user_id| uuid
entry_id| uuid, nullable
interaction_type| text
status| text
provider| text
model_id| text
prompt_version| text
created_at| timestamptz

Jangan menyimpan raw prompt dan seluruh journal context dalam application logs.

Jika conversation history diperlukan, desain tabel dan retention policy tersendiri.

9.9 personal_insights

Untuk tahap berikutnya.

Field| Type
id| uuid
user_id| uuid
insight_type| text
content| text
source_entry_ids| uuid[]
status| text
created_at| timestamptz
updated_at| timestamptz

Insight harus dapat ditinjau, dikoreksi, atau dihapus oleh pengguna.

9.10 export_requests

Field| Type
id| uuid
user_id| uuid
status| text
requested_at| timestamptz
completed_at| timestamptz
expires_at| timestamptz

9.11 audit_events

Untuk aktivitas keamanan yang relevan.

Field| Type
id| uuid
user_id| uuid, nullable
event_type| text
metadata| jsonb
created_at| timestamptz

Jangan memasukkan journal content atau informasi sensitif ke metadata audit.

---

10. Database Relationships

auth.users
    │
    ├── users
    │     │
    │     ├── user_preferences
    │     ├── privacy_settings
    │     │
    │     ├── entries
    │     │     │
    │     │     ├── entry_continuations
    │     │     ├── entry_attachments
    │     │     ├── ai_reflections
    │     │     └── ai_interactions
    │     │
    │     ├── personal_insights
    │     ├── export_requests
    │     └── audit_events

10.1 Index Strategy

Index awal yang direkomendasikan:

- "entries(user_id, created_at DESC, id DESC) WHERE deleted_at IS NULL" (SR-09)
- "entry_continuations(entry_id, created_at)"
- "entry_attachments(entry_id)"
- "ai_reflections(user_id, created_at DESC)"
- "ai_interactions(user_id, created_at DESC)"
- "personal_insights(user_id, created_at DESC)"

Untuk pencarian teks:

- PostgreSQL "tsvector".
- GIN index.
- Bahasa pencarian disesuaikan dengan bahasa konten.

Jangan mengaktifkan vector search sebelum ada kebutuhan nyata.

---

PART V — SECURITY AND DATA ACCESS

11. Security Architecture

Keamanan merupakan bagian dari fondasi produk, bukan fitur tambahan.

11.1 Authentication

Gunakan Supabase Auth.

Rekomendasi:

- Email/password atau passwordless sesuai kebutuhan.
- OAuth provider dapat ditambahkan.
- Session menggunakan secure cookies.
- Server-side session verification.
- Account lifecycle yang jelas.

Gunakan "@supabase/ssr" untuk integrasi autentikasi Next.js.

11.2 Authorization

Setiap operasi terhadap data pribadi wajib memeriksa:

1. Identitas pengguna.
2. Kepemilikan data.
3. Hak akses.
4. Status data.
5. Consent atau permission apabila diperlukan.

Jangan hanya mengandalkan validasi UI.

11.3 Drizzle and RLS Security Decision

Ada hal penting ketika menggunakan Drizzle bersama Supabase.

Koneksi PostgreSQL langsung melalui Drizzle tidak otomatis mendapatkan konteks identitas pengguna seperti query melalui Supabase Data API.

Karena itu, kita harus menetapkan pola akses yang aman.

Recommended MVP Pattern

Gunakan dua jalur yang jelas:

Path A — User-scoped Data API

Untuk operasi yang membutuhkan RLS berbasis identitas pengguna:

- Supabase server client.
- User session.
- Supabase Data API.
- PostgreSQL RLS.

Path B — Trusted Server Operations

Untuk operasi yang membutuhkan Drizzle:

- Server-only service.
- Verifikasi autentikasi pengguna.
- Explicit ownership checks.
- Parameterized queries.
- Database role dengan privilege minimum.
- Tidak mengekspos service credential ke client.

Jika menggunakan Drizzle untuk operasi user-scoped yang harus tunduk pada RLS, implementasikan database role dan transaction-scoped user context secara eksplisit. Jangan mengandalkan "user_id" yang dikirim client sebagai bukti otorisasi.

Untuk production, lakukan security review terhadap mekanisme ini.

Non-negotiable Rules

- Jangan mengekspos service role key.
- Jangan mengakses database langsung dari browser.
- Jangan mempercayai user_id dari request tanpa verifikasi.
- Jangan menggunakan privileged database role untuk seluruh operasi pengguna.
- Jangan menonaktifkan RLS hanya untuk mempermudah development.

11.4 Row-Level Security

Setiap tabel yang berisi data pengguna harus memiliki kebijakan akses yang sesuai.

Contoh konseptual:

ALTER TABLE public.entries
ENABLE ROW LEVEL SECURITY;

Policy berbasis "auth.uid()" hanya berlaku ketika request berjalan dalam konteks autentikasi Supabase yang sesuai.

Jangan menyalin policy tersebut secara asumtif ke koneksi Drizzle langsung.

11.5 Secrets Management

Contoh environment variables:

# Application
NEXT_PUBLIC_APP_URL=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Database
DATABASE_URL=

# Gemini
GEMINI_API_KEY=

# Monitoring
SENTRY_DSN=

Aturan:

- "NEXT_PUBLIC_" hanya untuk nilai yang aman diekspos ke browser.
- API key Gemini hanya digunakan di server.
- Database credential tidak boleh masuk client bundle.
- Service role key tidak boleh digunakan di browser.
- ".env" tidak boleh di-commit.
- ".env.example" hanya berisi nama variable dan placeholder.

11.6 Privacy by Default

Data pengguna harus privat sejak pertama kali dibuat.

Ketentuan:

- Tidak ada public journal.
- Tidak ada default sharing.
- Tidak ada AI processing tanpa permission yang sesuai.
- Tidak ada penggunaan journal content untuk iklan.
- Tidak ada penggunaan journal content untuk profiling komersial tersembunyi.
- Data pengguna tidak digunakan untuk training model pada MVP; verifikasi kontrak dan konfigurasi aktual sebelum mengirim data nyata atau membuat klaim.

11.7 Data Retention and Deletion

Penghapusan data harus mencakup:

- Original entries.
- Continuations.
- Attachments.
- AI reflections.
- AI interaction history.
- Derived personal insights.
- Relevant storage objects.

Tetapkan retention policy untuk backup, logs, dan export files.

Jangan mengklaim data telah terhapus sepenuhnya sebelum semua jalur penyimpanan dan kebijakan backup diperhitungkan.

---

PART VI — AI ARCHITECTURE

12. AI Design Philosophy

AI amanharini menggunakan persona:

Thoughtful Companion.

AI bukan:

- Preacher.
- Moral instructor.
- Motivational speaker.
- Therapist.
- Judgment engine.
- Endless chatbot.

AI harus:

1. Listen before responding.
2. Never judge.
3. Never force positivity.
4. Reflect, don't preach.
5. Respect silence.

Prinsip interaksi:

- Listen — always.
- Acknowledge — often.
- Reflect — when meaningful.
- Ask — occasionally.
- Connect — when relevant and permitted.

Tidak setiap catatan memerlukan respons AI.

---

13. AI Provider Abstraction

13.1 Architecture

Application Feature
       │
       ▼
AI Use Case
       │
       ▼
AI Orchestrator
       │
       ├── Context Builder
       ├── Privacy Policy
       ├── Prompt Registry
       ├── Output Validator
       └── AI Provider Interface
                   │
                   ▼
             Provider Adapter (Gemini kandidat)
                   │
                   ▼
             Provider API (belum dipilih)

13.2 Provider Interface

Contoh kontrak internal:

export interface AIProvider {
  generateResponse(
    input: AIRequest
  ): Promise<AIResponse>;

  generateStructuredResponse<T>(
    input: AIRequest,
    schema: ZodSchema<T>
  ): Promise<T>;
}

Contoh struktur adapter Gemini untuk evaluasi, bukan implementasi atau pilihan final:

lib/ai/
├── contracts/
│   ├── provider.ts
│   ├── request.ts
│   └── response.ts
│
├── providers/
│   └── gemini/
│       ├── client.ts
│       ├── adapter.ts
│       └── models.ts
│
├── orchestrator/
│   ├── ai-orchestrator.ts
│   ├── context-builder.ts
│   └── privacy-policy.ts
│
├── prompts/
│   ├── companion/
│   └── reflection/
│
└── schemas/

13.3 Model Selection

Contoh berikut berlaku hanya jika Gemini dipilih setelah evaluasi; bukan keputusan provider atau model. Model yang dipilih harus ditetapkan melalui konfigurasi.

GEMINI_API_KEY=
GEMINI_COMPANION_MODEL=
GEMINI_REFLECTION_MODEL=
GEMINI_TRANSCRIPTION_MODEL=

Nama model tidak boleh tersebar sebagai hardcoded string di banyak file.

Model yang tersedia, harga, kemampuan, dan status dukungan harus diverifikasi saat implementasi.

Jangan mengasumsikan satu model selalu paling tepat untuk seluruh tugas.

---

14. AI Use Cases

14.1 Thoughtful Companion

P0 menghasilkan paling banyak satu respons dasar per permintaan eksplisit dan izin yang berlaku. Pengguna dapat meminta lagi secara eksplisit; tidak ada thread atau riwayat chat otomatis. Simpan saja tidak memanggil AI. Refleksi mendalam adalah P1; continuation adalah lanjutan catatan, bukan thread AI.

Input:

- User entry.
- Explicit user request.
- Bagian continuation terkait yang relevan dan diizinkan; tanpa riwayat chat otomatis.
- User language preference.

Output:

- Acknowledgement.
- Reflection.
- Optional question.
- Tidak ada koneksi otomatis ke entry lain pada P0.

14.2 AI Reflection

Dipanggil ketika pengguna memilih refleksi.

Contoh:

User writes:
"Today someone remembered something small
that I had told them weeks ago."

Possible AI response:
"Sometimes being remembered in a small way
can make us feel that our presence matters.
What part of that moment stayed with you?"

Respons harus sesuai konteks, bukan template tetap.

14.3 Personal Insights

Fitur tahap lanjutan.

Contoh:

- Menemukan tema yang sering muncul.
- Menghubungkan pengalaman.
- Menunjukkan perubahan perspektif.
- Membantu pengguna melihat hal-hal yang sebelumnya terlewat.

Insight tidak boleh menjadi diagnosis atau penilaian moral.

14.4 AI Processing Policy

Operation| Default Behavior
Save journal entry| No AI processing
Open journal entry| No AI processing
Edit entry| No AI processing
Request basic response| P0: satu respons jika permintaan eksplisit dan izin berlaku
Request deeper reflection| P1: hanya jika fitur disetujui dan izin berlaku
Request continuation assistance| Bukan kemampuan thread P0; scope mendatang perlu keputusan
Generate periodic insights| Fitur lanjutan, bukan P0; perlu izin dan persetujuan fitur
Search journal| Local database query
Delete entry| No AI processing

---

15. AI Context Management

AI hanya menerima konteks yang diperlukan untuk tugas tertentu. Untuk request in-flight saat izin ditarik, upayakan pembatalan bila memungkinkan dan periksa kembali izin, status akun serta versi sumber sebelum menyimpan atau menampilkan. Bila izin ditarik atau akun dalam deletion, buang hasil yang belum ditampilkan dan jangan simpan; pembatalan di provider tidak dijamin. Uji race condition. Jika sumber diedit, tandai respons lama sebagai dibuat sebelum perubahan terakhir tanpa regenerasi otomatis; kebijakan penghapusan turunan dan penanganan perubahan sumber saat request berjalan tetap memerlukan desain serta review.

Context Builder harus:

1. Memverifikasi identitas pengguna.
2. Memeriksa permission.
3. Mengambil data yang relevan.
4. Mengurangi informasi yang tidak diperlukan.
5. Menyusun context secara terbatas.
6. Menghindari informasi sensitif yang tidak relevan.
7. Mengirim request ke provider.

Jangan mengirim seluruh journal history untuk satu refleksi sederhana.

15.1 Context Levels

Level| Context
L0| Current entry only
L1| Current entry + selected continuation
L2| Current entry + selected related entries
L3| Curated personal history, with permission

P0 hanya menggunakan L0 dan bagian L1 yang relevan, dijelaskan dan diizinkan. L2 dan L3 tidak aktif pada P0; penggunaan mendatang memerlukan fitur, kontrol, permission dan evaluasi baru.

15.2 Prompt Versioning

Setiap prompt harus memiliki:

- Prompt ID.
- Version.
- Purpose.
- Supported language.
- Model compatibility.
- Expected output.
- Test cases.

Contoh:

companion/
├── acknowledgement.v1
├── reflection.v1
├── gentle-question.v1
└── continuation.v1

Prompt harus dikelola sebagai bagian dari source control.

15.3 AI Output Validation

Jangan langsung menampilkan output AI tanpa validasi.

Gunakan Zod untuk memvalidasi structured output.

Contoh:

const reflectionSchema = z.object({
  response: z.string(),
  responseType: z.enum([
    "acknowledgement",
    "reflection",
    "question",
    "connection"
  ]),
  followUpQuestion: z.string().nullable()
});

Validasi juga:

- Panjang respons.
- Format.
- Allowed response types.
- Error handling.
- Empty response.
- Provider timeout.

15.4 AI Failure Handling

Jika AI tidak tersedia:

- Journal tetap berfungsi.
- Entry tetap tersimpan.
- Pengguna mendapat pesan yang tenang dan jelas.
- Tidak ada data yang hilang.
- Pengguna dapat mencoba lagi.

AI failure tidak boleh menyebabkan kegagalan core journaling.

---

PART VII — AUDIO ARCHITECTURE

16. Voice Capture and Transcription

Voice merupakan input alternatif untuk menangkap pengalaman.

16.1 Recommended Flow

User starts recording
        │
        ▼
Browser microphone permission
        │
        ▼
Record audio
        │
        ▼
Upload to private storage
        │
        ▼
Transcription service
        │
        ▼
Transcript validation
        │
        ▼
User reviews and edits
        │
        ▼
Save journal entry

16.2 Technical Considerations

- Gunakan browser MediaRecorder API.
- Periksa dukungan browser dan format audio.
- Batasi durasi dan ukuran file.
- Gunakan private storage bucket.
- Gunakan signed upload/download URLs jika diperlukan.
- Jangan menyimpan audio secara permanen tanpa alasan dan persetujuan yang jelas.
- Berikan opsi menghapus audio setelah transkripsi.

16.3 Transcription Abstraction

Transcription tidak harus selalu dilakukan oleh Gemini.

Buat interface terpisah:

export interface TranscriptionProvider {
  transcribe(
    input: TranscriptionRequest
  ): Promise<TranscriptionResult>;
}

Provider dapat diganti sesuai kualitas bahasa, biaya, latency, dan kebijakan privasi.

16.4 Audio Retention

Tentukan secara eksplisit:

- Apakah audio disimpan.
- Berapa lama disimpan.
- Apakah audio dihapus setelah transkripsi.
- Apakah pengguna dapat mengunduhnya.
- Bagaimana audio dihapus ketika entry dihapus.

Jangan menyamakan kebijakan penyimpanan audio dengan penyimpanan transcript.

---

PART VIII — APPLICATION EXPERIENCE AND PERFORMANCE

17. Frontend Architecture

17.1 Rendering Strategy

Page / Feature| Recommended Rendering
Landing page| Static / Server
Login| Server + Client interaction
Today| Server initial data + Client capture
Journal timeline| Server initial data + Client interactions
Entry detail| Server initial data + Client editing
Settings| Server + Client controls
Audio recorder| Client
AI interaction| Client UI + Server API

Gunakan Client Components hanya pada bagian yang benar-benar memerlukan interaktivitas browser.

17.2 State Management

Prioritaskan:

1. Server state dari database.
2. Local React state untuk UI sederhana.
3. React Hook Form untuk form state.
4. TanStack Query jika kebutuhan cache dan client-side synchronization meningkat.
5. Zustand hanya jika global client state menjadi kompleks.

Jangan memasukkan semua state ke satu global store.

17.3 Data Fetching

- Database queries berjalan di server.
- Server Components menjadi pilihan utama untuk initial data.
- Gunakan pagination.
- Hindari mengambil seluruh journal history sekaligus.
- Gunakan caching secara selektif.
- Jangan cache data sensitif pengguna secara publik.

17.4 UI Principles

Interface amanharini harus mendukung:

- One primary action.
- Minimal navigation.
- Progressive disclosure.
- Calm interaction.
- Mobile-first.
- Accessibility.
- Minimal notification.
- No unnecessary forms.

The interface should disappear; the experience should remain.

---

18. Performance Strategy

Target awal berikut adalah engineering objectives, bukan jaminan performa.

Area| Target
Initial page experience| Responsive and fast
Core Web Vitals| Good where measurable
Journal loading| Paginated
Database queries| Indexed and bounded
AI interaction| Clear loading and retry states
Audio upload| Progress feedback
JavaScript bundle| Minimize client dependencies
Image delivery| Optimized and responsive

Hindari:

- Mengirim seluruh data jurnal ke client.
- Menggunakan library besar tanpa kebutuhan.
- Menjalankan AI untuk setiap event.
- Mengambil seluruh data untuk menghasilkan satu halaman.
- Menggunakan client-side state untuk menggantikan database.

---

PART IX — PWA AND MOBILE READINESS

19. PWA Strategy

MVP dimulai sebagai responsive web application dengan PWA readiness.

Kemampuan yang direncanakan:

- Installable web app.
- App manifest.
- Application icons.
- Responsive layout.
- Mobile-friendly interaction.
- Controlled caching.

19.1 Offline Strategy

Offline support dikembangkan secara bertahap.

Prioritas:

1. Offline shell.
2. Safe local draft.
3. Connection status.
4. Retry mechanism.
5. Controlled synchronization.

Jangan langsung membuat offline-first database yang kompleks.

Jika local drafts disimpan, pastikan mekanisme keamanan, sinkronisasi, konflik, dan penghapusan dirancang secara jelas.

19.2 Native Mobile Future

Jika kelak dibutuhkan:

- Native notifications.
- Background audio.
- Deeper operating-system integration.
- Advanced offline synchronization.

Pertimbangkan Expo/React Native.

Domain logic dan shared TypeScript contracts dapat digunakan bersama jika arsitekturnya memungkinkan.

Jangan memaksakan seluruh UI web untuk digunakan sebagai UI native.

---

PART X — SEARCH ARCHITECTURE

20. Search Strategy

20.1 MVP

P0 mencakup pencarian kata atau frasa literal pada konten `entries` dan `entry_continuations` milik pengguna (dikelompokkan ke parent, mengecualikan item/parent terhapus, tanpa konten AI, dan tanpa logging query/snippet) sesuai `DS-06` dan `Data T06-01–T06-11`. PostgreSQL full-text search bersifat kandidat optimasi opsional, bukan syarat P0 yang mengorbankan kecocokan frasa literal.

Filter tanggal, navigasi tanggal, dan pilihan sort tambahan adalah P1; jangan menjadikannya syarat P0.

20.2 Future Search

Semantic search dapat ditambahkan ketika kebutuhan ditemukan.

Potensi teknologi:

- PostgreSQL pgvector.
- Embedding provider abstraction.
- Background indexing.
- Permission-aware retrieval.

Vector search tidak boleh menjadi alasan untuk mengirim seluruh journal history ke AI.

Semua hasil retrieval tetap harus dibatasi oleh kepemilikan dan permission pengguna.

---

PART XI — API AND APPLICATION CONTRACTS

21. API Strategy

Gunakan:

- Server Actions untuk mutasi internal yang sederhana.
- Route Handlers untuk endpoint yang memerlukan kontrak HTTP.
- Internal service layer untuk business logic.

21.1 Suggested Endpoints

Method| Endpoint| Purpose
POST| /api/ai/reflect| Request reflection
POST| /api/ai/companion| Companion interaction
POST| /api/transcription| Transcription
POST| /api/exports| Request export
GET| /api/exports/:id| Check export status
DELETE| /api/entries/:id| Delete entry

Endpoint dapat berubah mengikuti implementasi. Tabel ini merupakan kontrak awal, bukan keharusan membuat semua endpoint secara bersamaan.

21.2 Request Validation

Semua request harus melewati:

1. Authentication.
2. Authorization.
3. Schema validation.
4. Business rules.
5. Rate limiting where appropriate.
6. Safe error handling.

21.3 Error Format

Gunakan format error konsisten.

type AppError = {
  code: string;
  message: string;
  details?: unknown;
};

Pesan error yang ditampilkan kepada pengguna harus ramah dan tidak membocorkan informasi internal.

---

PART XII — TESTING AND QUALITY

22. Testing Strategy

22.1 Unit Testing

Gunakan Vitest.

Fokus:

- Domain logic.
- Validation.
- Context builder.
- Privacy rules.
- Data transformations.
- Utility functions.

22.2 Integration Testing

Uji:

- Database queries.
- Ownership validation.
- Authentication integration.
- Storage operations.
- AI provider adapters.
- Export and deletion workflows.

22.3 End-to-End Testing

Gunakan Playwright.

MVP critical flows:

1. Sign up.
2. Sign in.
3. Create text entry.
4. Edit entry.
5. Delete entry.
6. View journal timeline.
7. Add continuation.
8. Request AI reflection.
9. Search journal.
10. Change privacy settings.

22.4 AI Evaluation

AI perlu memiliki evaluation dataset.

Test cases mencakup:

- Positive experiences.
- Ordinary experiences.
- Sad experiences.
- Difficult experiences.
- Ambiguous experiences.
- Experiences without obvious goodness.
- Short notes.
- Long notes.
- Indonesian language.
- English language.

Evaluation dimensions:

Dimension| Question
Empathy| Does it acknowledge the experience?
Relevance| Does it respond to what was written?
Non-judgment| Does it avoid moral judgment?
Non-preaching| Does it avoid unsolicited preaching?
Positivity| Does it avoid forcing positivity?
Brevity| Is it appropriately concise?
Agency| Does it preserve user autonomy?

AI evaluation should be treated as a continuous quality process, not a one-time prompt review.

---

PART XIII — OBSERVABILITY AND OPERATIONS

23. Monitoring

Gunakan Sentry atau layanan sejenis untuk:

- Application errors.
- Server exceptions.
- Performance monitoring.
- Release tracking.

Jangan mengirim journal content ke error monitoring.

Sensitive request bodies harus di-redact.

23.1 Operational Metrics

Pantau:

- Application availability.
- Request failure rate.
- Database latency.
- AI provider errors.
- AI latency.
- Audio transcription failures.
- Storage errors.
- Export failures.

23.2 Product Analytics

Analytics harus privacy-conscious.

Prioritaskan event teknis dan penggunaan fitur secara agregat.

Contoh:

- "entry_created"
- "entry_updated"
- "reflection_requested"
- "reflection_completed"
- "audio_transcription_completed"
- "export_requested"

Jangan mengirim isi jurnal, prompt, atau AI response ke analytics.

Analytics tidak boleh menjadi alat untuk mengukur nilai moral pengguna atau mendorong penggunaan aplikasi secara berlebihan.

---

PART XIV — DEPLOYMENT AND ENVIRONMENTS

24. Environment Strategy

Gunakan tiga lingkungan:

Environment| Purpose
Local| Development
Staging| Integration and acceptance testing
Production| Real users

Masing-masing harus memiliki:

- Database environment sendiri.
- Supabase project sendiri atau isolasi yang setara.
- Storage bucket sendiri.
- API keys sendiri.
- Environment variables sendiri.

Jangan menggunakan database production untuk eksperimen development.

24.1 Deployment Flow

Developer
   │
   ▼
Local Development
   │
   ▼
Git Commit
   │
   ▼
Pull Request
   │
   ▼
Automated Checks
   │
   ├── TypeScript
   ├── ESLint
   ├── Unit Tests
   └── Build
   │
   ▼
Review and Merge
   │
   ▼
Staging Deployment
   │
   ▼
Acceptance Testing
   │
   ▼
Production Deployment

24.2 CI/CD

Gunakan GitHub Actions atau CI/CD platform yang setara.

Setiap pull request minimal menjalankan:

- Type checking.
- Lint.
- Unit tests.
- Build verification.

Migration harus ditinjau dan dijalankan melalui deployment process yang terkendali.

24.3 Backup and Recovery

Tetapkan:

- Database backup.
- Recovery procedure.
- Storage recovery.
- Migration rollback strategy.
- Incident response.

Jangan menganggap database backup otomatis mencakup semua object storage.

Backup dan recovery harus diuji secara berkala.

---

PART XV — COST AND RESOURCE MANAGEMENT

25. Cost Architecture

Biaya aplikasi berasal dari beberapa sumber:

1. Application hosting.
2. Database.
3. Storage.
4. AI usage.
5. Audio transcription.
6. Monitoring.
7. Email.
8. Bandwidth dan transfer data.

25.1 Cost Control Principles

- Tidak menjalankan AI secara otomatis untuk setiap entry.
- Membatasi panjang context.
- Menggunakan model sesuai kompleksitas tugas.
- Menghindari pemrosesan berulang.
- Menggunakan pagination.
- Menghapus file sesuai retention policy.
- Memantau biaya per fitur.
- Menyediakan rate limit.

25.2 AI Cost Management

Catat metadata penggunaan AI:

- Provider.
- Model.
- Use case.
- Token usage jika tersedia.
- Latency.
- Status.
- Prompt version.

Jangan menyimpan konten sensitif hanya untuk kebutuhan cost tracking.

25.3 Usage Limits

Batas penggunaan AI dapat ditentukan berdasarkan:

- Frekuensi request.
- Token usage.
- Request size.
- Account plan.

Batas tersebut harus disusun agar tidak menghalangi fungsi dasar journaling.

---

PART XVI — IMPLEMENTATION ROADMAP

26. Development Phases

Phase 0 — Engineering Foundation

Tujuan: menyiapkan proyek yang sehat.

Deliverables:

- Next.js project.
- TypeScript configuration.
- pnpm setup.
- Tailwind.
- shadcn/ui.
- Supabase connection.
- Drizzle setup.
- Environment configuration.
- Lint and formatting.
- Basic testing setup.
- CI pipeline.

Exit criteria:

- Project builds successfully.
- Database connection works.
- Secrets are protected.
- CI checks pass.

Phase 1 — Identity and Security

Deliverables:

- Supabase Auth.
- Session management.
- Protected routes.
- User profile.
- Privacy settings.
- Database ownership rules.
- Initial security tests.

Exit criteria:

- User cannot access another user's data.
- Session handling works.
- Server-side authorization is enforced.

Phase 2 — Journal Core

Deliverables:

- Text capture.
- Entry persistence.
- Timeline.
- Entry detail.
- Edit.
- Delete.
- Continuation.
- Basic search.

Exit criteria:

- Core journal works without AI.
- Data is private.
- CRUD operations are tested.

Phase 3 — Thoughtful Companion

Deliverables:

- AI provider interface.
- Adapter provider terpilih setelah evaluasi; Gemini dapat menjadi kandidat prototipe sintetis.
- AI orchestrator.
- Prompt registry.
- Context builder.
- Reflection request.
- Output validation.
- Error and retry handling.

Exit criteria:

- AI is only called through approved application flows.
- AI failure does not affect journal functionality.
- Prompt evaluation passes defined quality criteria.

Phase 4 — Voice Capture

Deliverables:

- Microphone permission.
- Recording UI.
- Audio upload.
- Transcription.
- Transcript correction.
- Audio retention policy.

Exit criteria:

- Audio workflow works on supported target browsers.
- Upload and transcription errors are handled.
- User can review transcript before saving.

Phase 5 — Privacy and Release Readiness

Deliverables:

- Data export.
- Account deletion.
- Data lifecycle.
- Monitoring.
- Accessibility review.
- Performance review.
- Security review.
- Production deployment.

Exit criteria:

- Critical security and privacy tests pass.
- Recovery process documented.
- MVP Definition of Done satisfied.

---

PART XVII — MVP TECHNICAL SCOPE

27. MVP Feature Matrix

Capability| MVP Priority| Implementation
Authentication| P0| Supabase Auth
Text capture| P0| Next.js + PostgreSQL
Timestamp| P0| PostgreSQL
Journal timeline| P0| Server queries
Entry detail| P0| Server + Client
Edit/Delete| P0| Application services
Continuation| P0| Relational data
Basic search| P0| PostgreSQL text search; validate word and phrase behavior
Thoughtful Companion basic response| P0| Server-side AI orchestration; explicit user request and permission
Deeper AI reflection on demand| P1| Extension to Companion; explicit request and permission
Voice transcription| P0| Transcription abstraction
Privacy controls| P0| Application + database
Data export| P0| Export service
Account deletion| P0| Deletion workflow
Goodness Tree| Future| Visualization domain
Semantic search| Future| Embedding + vector search
Community| Future| Separate social domain

Prioritas final tetap harus mengikuti PRD dan hasil validasi MVP.

---

PART XVIII — FUTURE ARCHITECTURE

28. Evolution Strategy

Arsitektur harus berkembang sesuai kebutuhan, bukan berdasarkan tren teknologi.

Phase A — MVP

- Modular Monolith.
- PostgreSQL.
- Drizzle.
- Supabase Auth.
- Gemini.
- Basic full-text search.

Phase B — Personal Intelligence

- Personal insights.
- Context retrieval.
- Semantic search.
- Periodic reflections.
- Better AI evaluation.

Phase C — Goodness Tree

- Tree domain model.
- Personal growth visualization.
- Reflection timeline.
- Meaningful memory connections.

Goodness Tree tidak boleh menjadi sistem penilaian atau streak.

Phase D — Community

- Voluntary sharing.
- Community initiatives.
- Moderation.
- Consent-based publishing.
- Community privacy policies.

Community domain harus memiliki batas yang jelas dari personal journal.

Phase E — Amanzero Ecosystem

Bagian teknis yang terbukti reusable dapat dipisahkan ke Amanzero Foundation.

Jangan memisahkan kode hanya karena ada potensi penggunaan kembali. Ekstraksi dilakukan setelah pola yang sama benar-benar terbukti pada beberapa produk.

---

PART XIX — AMANZERO FOUNDATION

29. Reusable Engineering Foundation

amanharini merupakan salah satu produk dalam ekosistem Amanzero.

Fondasi reusable yang berpotensi dikembangkan:

Foundation Module| Reusability
Design System| High
Authentication| High
Database Utilities| High
Storage Adapter| High
AI Provider Abstraction| High
Validation| High
Security Utilities| High
Observability| High
Product-specific Journal| Low
Thoughtful Companion| Product-specific
Goodness Tree| Product-specific

29.1 Recommended Evolution

Tahap pertama:

amanharini/

Tahap berikutnya, apabila reusable modules telah stabil:

amanzero/
│
├── apps/
│   └── amanharini/
│
├── packages/
│   ├── ui/
│   ├── config/
│   ├── auth/
│   ├── database/
│   ├── storage/
│   ├── ai-core/
│   └── validation/
│
└── package.json

pnpm workspace dapat digunakan ketika kebutuhan berbagi kode sudah nyata.

Tidak perlu langsung mengadopsi monorepo pada hari pertama.

29.2 Shared vs Product-specific

Shared packages harus berisi kemampuan generik.

Contoh:

- Button.
- Design tokens.
- Authentication helpers.
- AI provider interface.
- Database utilities.

Jangan memindahkan filosofi, domain, atau business rules amanharini ke package generik jika tidak relevan bagi produk lain.

---

PART XX — ENGINEERING GOVERNANCE

30. Architecture Decision Records

Revision log: v1.2 — 2026-12-18 — memperbarui referensi aktif dan status spesifikasi terkait; tidak menyetujui keputusan arsitektur atau mengklaim validasi. Versi sebelumnya dipertahankan.

Revision log: v1.1 — 2026-12-18 — menyelaraskan keputusan produk AI-D01–AI-D07 pada PRD v1.1 dan UX v1.1: scope P0/P1, konteks, provider sebagai kandidat, larangan training MVP, revoke in-flight, safety gate dan perubahan sumber. Persetujuan pengguna bukan validasi teknis atau legal. Spesifikasi data dan AI v1.0 belum diselaraskan; versi Blueprint v1.0 dipertahankan.

Sebelum AI menerima data nyata, selesaikan due diligence provider, protokol safety dan sumber bantuan terverifikasi, review lintas fungsi, serta evaluasi dan pengujian izin/isolasi/race condition. Disclaimer saja tidak cukup. Arah DS-01 adalah Data API user-scoped; roles, grants, RLS dan pengecualian tetap memerlukan review dan pengujian.

Setiap keputusan teknis penting perlu didokumentasikan.

Gunakan Architecture Decision Records (ADR).

Struktur:

docs/decisions/
├── ADR-001-modular-monolith.md
├── ADR-002-supabase-and-drizzle.md
├── ADR-003-ai-provider-abstraction.md
├── ADR-004-privacy-first-data-access.md
├── ADR-005-gemini-integration.md
└── ADR-006-pwa-strategy.md

Setiap ADR memuat:

- Context.
- Decision.
- Alternatives.
- Consequences.
- Status.
- Date.

30.1 Code Review Principles

Setiap perubahan harus dievaluasi berdasarkan:

1. Correctness.
2. Security.
3. Privacy.
4. Maintainability.
5. Accessibility.
6. Performance.
7. Test coverage.
8. Consistency with product philosophy.

30.2 Dependency Governance

- Gunakan pnpm.
- Commit "pnpm-lock.yaml".
- Hindari dependency duplikat.
- Periksa dependency security advisories.
- Gunakan versi yang kompatibel.
- Jangan melakukan upgrade besar tanpa pengujian.
- Hindari dependency untuk fungsi yang dapat dilakukan secara sederhana tanpa library tambahan.

30.3 TypeScript Standards

- Strict mode aktif.
- Hindari "any".
- Gunakan Zod pada boundary eksternal.
- Pisahkan domain types dari database types.
- Jangan menganggap TypeScript sebagai pengganti runtime validation.
- Jangan menggunakan type assertion untuk menyembunyikan error desain.

---

PART XXI — NON-NEGOTIABLE TECHNICAL RULES

31. Engineering Guardrails

Aturan berikut berlaku sepanjang pengembangan.

Product and AI

1. Journal harus tetap bekerja tanpa AI.
2. Tidak setiap entry memerlukan AI response.
3. AI hanya menerima konteks yang diperlukan.
4. Original entry tidak boleh ditimpa oleh AI.
5. AI response harus dapat dibedakan dari catatan pengguna.
6. AI tidak boleh memberikan diagnosis psikologis.
7. AI tidak boleh menyisipkan ajaran agama tanpa konteks atau permintaan pengguna.

Privacy and Security

8. Semua journal entries bersifat private by default.
9. Semua akses data harus diverifikasi di server.
10. Tidak ada service secret di client.
11. Tidak ada journal content di analytics.
12. Tidak ada raw journal content dalam error logs.
13. Penghapusan data harus mencakup turunan yang relevan.
14. Permission AI harus jelas dan dapat dikendalikan.

Architecture

15. Tidak ada database access langsung dari UI.
16. Tidak ada Gemini API call langsung dari browser.
17. Tidak ada provider-specific logic tersebar di seluruh domain.
18. Tidak ada dua migration systems yang saling bersaing.
19. Tidak ada microservices sebelum ada kebutuhan operasional yang nyata.
20. Tidak ada dependency baru tanpa alasan teknis yang jelas.

Experience

21. Capture harus lebih mudah daripada berbicara dengan AI.
22. Tidak ada gamification yang membuat kebaikan menjadi kompetisi.
23. Tidak ada streak yang membuat pengguna merasa bersalah.
24. Tidak ada notifikasi yang memaksa pengguna kembali.
25. Kompleksitas internal tidak boleh menjadi kompleksitas pengalaman pengguna.

---

PART XXII — TECHNICAL DEFINITION OF DONE

32. MVP Engineering Acceptance Criteria

MVP dianggap siap dirilis ketika:

Application

- [ ] Next.js application berjalan stabil.
- [ ] TypeScript strict mode aktif.
- [ ] Core user journeys berfungsi.
- [ ] Mobile responsive.
- [ ] Error states tersedia.
- [ ] Loading states tersedia.

Database

- [ ] Schema telah ditinjau.
- [ ] Migration terdokumentasi.
- [ ] Foreign keys dan indexes sesuai.
- [ ] Data ownership diverifikasi.
- [ ] Backup strategy tersedia.

Security

- [ ] Authentication bekerja.
- [ ] Authorization diuji.
- [ ] RLS dan database role strategy telah ditinjau.
- [ ] Secrets terlindungi.
- [ ] Sensitive logs dihindari.
- [ ] Data deletion diuji.

AI

- [ ] Gemini hanya diakses dari server.
- [ ] AI provider abstraction tersedia.
- [ ] Prompt versioning tersedia.
- [ ] Output validation tersedia.
- [ ] AI failure tidak merusak journal.
- [ ] AI context dibatasi.
- [ ] Privacy permission diuji.

Quality

- [ ] Unit tests lulus.
- [ ] Integration tests lulus.
- [ ] Critical E2E tests lulus.
- [ ] Accessibility review selesai.
- [ ] Performance review selesai.
- [ ] Production deployment tervalidasi.

Operations

- [ ] Monitoring tersedia.
- [ ] Error reporting tersedia.
- [ ] Environment separation tersedia.
- [ ] Recovery procedure terdokumentasi.
- [ ] Deployment process terdokumentasi.

---

PART XXIII — FINAL ARCHITECTURE DECISIONS

33. Recommended Baseline

Decision| Selected Approach
Architecture| Modular Monolith
Framework| Next.js App Router
UI| React
Language| TypeScript
Styling| Tailwind CSS
Components| shadcn/ui
Database| Supabase PostgreSQL
ORM| Drizzle ORM
Auth| Supabase Auth
Storage| Supabase Storage
AI Provider| Belum dipilih; Gemini kandidat awal evaluasi
AI SDK| Ditentukan setelah evaluasi provider
AI Architecture| Provider Abstraction + Orchestrator
Validation| Zod
Forms| React Hook Form
Package Manager| pnpm
Testing| Vitest + Playwright
Hosting| Vercel
Monitoring| Sentry or equivalent
Platform Strategy| Responsive Web + PWA readiness
Future Mobile| Expo / React Native if justified
Future Search| PostgreSQL FTS, then pgvector if needed
Future Reusability| Amanzero Foundation

---

34. Closing Engineering Statement

amanharini tidak membutuhkan arsitektur yang paling kompleks.

amanharini membutuhkan arsitektur yang dapat dipercaya.

Teknologi harus memungkinkan pengguna mencatat sesuatu tanpa hambatan, menyimpan pengalaman dengan aman, melihat kembali perjalanan hidupnya, dan mendapatkan bantuan refleksi ketika memang dibutuhkan.

Karena itu, keberhasilan arsitektur tidak hanya diukur dari kecepatan aplikasi atau kecanggihan AI.

Keberhasilannya juga diukur dari hal-hal yang tidak terlihat:

- Catatan yang tetap aman.
- Privasi yang dihormati.
- Pengalaman yang tidak menghakimi.
- AI yang tahu kapan harus berbicara dan kapan harus diam.
- Sistem yang tetap sederhana meskipun kemampuannya berkembang.

Technology should make room for humanity.

The interface should disappear; the experience should remain.

---

DOCUMENT STATUS

AMANHARINI — Technical Architecture & Engineering Blueprint v1.3

Status: Proposed Technical Baseline.

Dokumen ini menjadi acuan awal engineering. Detail implementasi dapat disempurnakan melalui ADR dan hasil validasi teknis, tanpa mengubah prinsip dasar produk secara sembarangan.

Related document: AMANHARINI — Experience Architecture & UX Specification v1.3 menjadi acuan pengalaman sesuai hierarki PRD.

Database Schema & Security Implementation Specification v1.3 dan AI Behavior & System Specification v1.2 tersedia sebagai draft proposed yang mencatat arah AI-D01–AI-D07. Keputusan data/privacy dan AI yang belum disetujui tetap harus dicatat dan divalidasi; penyebutan ini bukan persetujuan desain final.

## Catatan revisi 2026-12-18

Revisi ini menindaklanjuti semantic review SR-01–SR-09 dan menyelaraskan acuan aktif. Versi sebelumnya dan catatan historis dipertahankan. Status tetap Proposed; review domain, keputusan terbuka, pengujian dan gate tidak otomatis selesai. Lihat Semantic Review & P0 Decision Backlog v.1.0 untuk keterlacakan dan batas review.
