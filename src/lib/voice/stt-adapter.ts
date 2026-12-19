export const MAX_AUDIO_DURATION_SECONDS = 120;
export const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB
export const DEFAULT_STT_LANGUAGE = "id-ID";

export type SttTranscriptionRequest = {
  audioBlob: Blob;
  durationSeconds: number;
  language: typeof DEFAULT_STT_LANGUAGE;
  signal: AbortSignal;
};

export type SttTranscriptionResult = {
  transcript: string;
  isSynthetic: boolean;
  language: string;
};

export interface SttProviderAdapter {
  readonly id: string;
  readonly isSynthetic: boolean;
  transcribe(request: SttTranscriptionRequest): Promise<SttTranscriptionResult>;
}

/** Local synthetic STT adapter: performs zero network calls and no real audio transcription. */
export class SyntheticSttAdapter implements SttProviderAdapter {
  readonly id = "synthetic-local";
  readonly isSynthetic = true;

  async transcribe({ audioBlob, durationSeconds, language, signal }: SttTranscriptionRequest): Promise<SttTranscriptionResult> {
    if (signal.aborted) {
      throw new DOMException("Transcription aborted", "AbortError");
    }
    if (audioBlob.size > MAX_AUDIO_BYTES) {
      throw new Error("Ukuran audio melebihi batas 10 MB.");
    }
    if (durationSeconds > MAX_AUDIO_DURATION_SECONDS) {
      throw new Error("Durasi rekaman melebihi batas 120 detik.");
    }

    const testConfig = (globalThis as { __AMANHARINI_TEST_STT__?: { delayMs?: number; failOnce?: boolean } }).__AMANHARINI_TEST_STT__;
    const delayMs = testConfig?.delayMs ?? 40;

    await new Promise<void>((resolve, reject) => {
      const onAbort = () => {
        clearTimeout(timer);
        reject(new DOMException("Transcription aborted", "AbortError"));
      };
      const timer = setTimeout(() => {
        signal.removeEventListener("abort", onAbort);
        resolve();
      }, delayMs);
      signal.addEventListener("abort", onAbort, { once: true });
    });

    if (testConfig?.failOnce) {
      testConfig.failOnce = false;
      throw new Error("Simulasi kegagalan transkripsi lokal.");
    }

    return {
      transcript: "Contoh transkrip suara sintetis (simulasi lokal).",
      isSynthetic: true,
      language,
    };
  }
}
