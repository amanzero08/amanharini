import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  foreignKey,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  userId: uuid("user_id").primaryKey(),
  displayName: text("display_name"),
  timezone: text("timezone"),
  locale: text("locale"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const userSettings = pgTable("user_settings", {
  userId: uuid("user_id").primaryKey(),
  aiEnabled: boolean("ai_enabled").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const entries = pgTable(
  "entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .default(sql`auth.uid()`),
    content: text("content").notNull(),
    sourceType: text("source_type").notNull().default("text"),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    unique("entries_id_user_id_unique").on(table.id, table.userId),
    check("entries_content_non_empty", sql`length(trim(${table.content})) > 0`),
    check("entries_source_type_valid", sql`${table.sourceType} IN ('text', 'voice_transcript')`),
    check("entries_version_positive", sql`${table.version} >= 1`),
    index("entries_user_created_idx")
      .on(table.userId, table.createdAt.desc(), table.id.desc())
      .where(sql`${table.deletedAt} IS NULL`),
  ]
);

export const entryContinuations = pgTable(
  "entry_continuations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entryId: uuid("entry_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .default(sql`auth.uid()`),
    content: text("content").notNull(),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    foreignKey({
      columns: [table.entryId, table.userId],
      foreignColumns: [entries.id, entries.userId],
      name: "entry_continuations_entry_user_fk",
    }),
    check("entry_continuations_content_non_empty", sql`length(trim(${table.content})) > 0`),
    check("entry_continuations_version_positive", sql`${table.version} >= 1`),
    index("entry_continuations_entry_user_created_idx")
      .on(table.entryId, table.userId, table.createdAt.asc(), table.id.asc())
      .where(sql`${table.deletedAt} IS NULL`),
  ]
);

export const aiReflections = pgTable(
  "ai_reflections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .default(sql`auth.uid()`),
    entryId: uuid("entry_id").notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    content: text("content").notNull(),
    responseType: text("response_type").notNull().default("reflection"),
    sourceVersion: text("source_version").notNull(),
    isStale: boolean("is_stale").notNull().default(false),
    provider: text("provider").notNull(),
    model: text("model").notNull(),
    promptVersion: text("prompt_version").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    foreignKey({
      columns: [table.entryId, table.userId],
      foreignColumns: [entries.id, entries.userId],
      name: "ai_reflections_entry_user_fk",
    }),
    unique("ai_reflections_user_entry_idempotency_unique").on(table.userId, table.entryId, table.idempotencyKey),
    check("ai_reflections_content_non_empty", sql`length(trim(${table.content})) > 0`),
    check("ai_reflections_idempotency_non_empty", sql`length(trim(${table.idempotencyKey})) > 0`),
    check("ai_reflections_response_type_valid", sql`${table.responseType} IN ('reflection', 'safety_fallback')`),
    index("ai_reflections_entry_user_created_idx")
      .on(table.entryId, table.userId, table.createdAt.desc(), table.id.desc())
      .where(sql`${table.deletedAt} IS NULL`),
  ]
);

export const deletionRequests = pgTable(
  "deletion_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    receiptTokenHash: text("receipt_token_hash").notNull().unique(),
    status: text("status").notNull().default("processing"),
    errorCode: text("error_code"),
    expiresAt: timestamp("expires_at", { withTimezone: true })
      .notNull()
      .default(sql`now() + interval '7 days'`),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [check("deletion_requests_status_valid", sql`${table.status} IN ('processing', 'completed', 'failed')`)]
);

export const deletionReconciliationLog = pgTable("deletion_reconciliation_log", {
  userId: uuid("user_id").primaryKey(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }).notNull().defaultNow(),
});
