export const ALLOWED_TELEMETRY_EVENTS = [
  "auth.sign_in",
  "journal.entry_saved",
  "journal.search_executed",
  "voice.transcribe_completed",
  "ai.reflection_completed",
  "export.downloaded",
  "account.deletion_requested",
  "account.deletion_completed",
  "api.error",
] as const;

export type AllowedTelemetryEvent = (typeof ALLOWED_TELEMETRY_EVENTS)[number];

const PROHIBITED_METADATA_KEYS = new Set([
  "content",
  "transcript",
  "query",
  "snippet",
  "email",
  "password",
  "token",
  "body",
  "authorization",
  "cookie",
  "user_id",
]);

export type TelemetryPayload = {
  event: AllowedTelemetryEvent;
  timestamp_utc: string;
  status_code?: number;
  duration_ms?: number;
  outcome?: "success" | "failure";
  error_code?: string;
  include_ai?: boolean;
};

export function buildTelemetryEvent(
  event: AllowedTelemetryEvent,
  metadata: Record<string, unknown> = {}
): TelemetryPayload {
  for (const key of Object.keys(metadata)) {
    if (PROHIBITED_METADATA_KEYS.has(key.toLowerCase())) {
      throw new Error(`Prohibited telemetry metadata key: ${key}`);
    }
  }

  const payload: TelemetryPayload = {
    event,
    timestamp_utc: new Date().toISOString(),
  };

  if (typeof metadata.status_code === "number") payload.status_code = metadata.status_code;
  if (typeof metadata.duration_ms === "number") payload.duration_ms = metadata.duration_ms;
  if (metadata.outcome === "success" || metadata.outcome === "failure") payload.outcome = metadata.outcome;
  if (typeof metadata.error_code === "string" && metadata.error_code.length <= 64) {
    payload.error_code = metadata.error_code;
  }
  if (typeof metadata.include_ai === "boolean") payload.include_ai = metadata.include_ai;

  return payload;
}

export function recordTelemetry(event: AllowedTelemetryEvent, metadata: Record<string, unknown> = {}): TelemetryPayload {
  return buildTelemetryEvent(event, metadata);
}
