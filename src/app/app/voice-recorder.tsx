"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SignatureIcon } from "@/components/brand-assets";
import {
  DEFAULT_STT_LANGUAGE,
  MAX_AUDIO_BYTES,
  MAX_AUDIO_DURATION_SECONDS,
  SyntheticSttAdapter,
  type SttProviderAdapter,
} from "@/lib/voice/stt-adapter";

type VoiceState =
  | "idle"
  | "requesting_permission"
  | "recording"
  | "uploading_transcribing"
  | "review_edit"
  | "denied"
  | "unavailable"
  | "cancelled"
  | "failed";

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0?: { transcript?: string };
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
    __AMANHARINI_TEST_STT__?: unknown;
  };
  if (win.__AMANHARINI_TEST_STT__) return null;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return undefined;
  }
  const candidates = ["audio/webm;codecs=opus", "audio/mp4"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

export function VoiceRecorder({
  onInsertTranscript,
  adapter,
}: {
  onInsertTranscript: (transcript: string) => void;
  adapter?: SttProviderAdapter;
}) {
  const sttAdapter = useMemo(() => adapter ?? new SyntheticSttAdapter(), [adapter]);
  const [state, setState] = useState<VoiceState>("idle");
  const [statusText, setStatusText] = useState("");
  const [transcript, setTranscript] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [canRetry, setCanRetry] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioBlobRef = useRef<Blob | null>(null);
  const durationRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechTextRef = useRef("");
  const unmountedRef = useRef(false);

  const stopTimers = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const stopMediaResources = useCallback(() => {
    stopTimers();
    const recognition = recognitionRef.current;
    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors during teardown
      }
      recognitionRef.current = null;
    }
    const recorder = recorderRef.current;
    if (recorder) {
      recorder.ondataavailable = null;
      recorder.onstop = null;
      recorder.onerror = null;
      if (recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {
          // Ignore stop errors during teardown
        }
      }
      recorderRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    chunksRef.current = [];
  }, [stopTimers]);

  const cleanupAll = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    stopMediaResources();
    audioBlobRef.current = null;
    durationRef.current = 0;
    setCanRetry(false);
  }, [stopMediaResources]);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      cleanupAll();
    };
  }, [cleanupAll]);

  const runTranscription = useCallback(
    async (blob: Blob, durationSeconds: number) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setState("uploading_transcribing");
      setStatusText("Memproses transkrip sintetis lokal…");

      try {
        const result = await sttAdapter.transcribe({
          audioBlob: blob,
          durationSeconds,
          language: DEFAULT_STT_LANGUAGE,
          signal: controller.signal,
        });
        if (unmountedRef.current || controller.signal.aborted) return;
        audioBlobRef.current = null;
        setCanRetry(false);
        setTranscript(result.transcript);
        setState("review_edit");
        setStatusText("Transkrip siap ditinjau dan diedit sebelum disimpan.");
      } catch (err) {
        if (unmountedRef.current) return;
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setState("failed");
        setStatusText(err instanceof Error ? err.message : "Transkripsi gagal. Anda dapat mencoba lagi atau menulis manual.");
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [sttAdapter]
  );

  const stopAndTranscribe = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    stopTimers();
    try {
      recorder.stop();
    } catch {
      stopMediaResources();
      setState("failed");
      setStatusText("Gagal menghentikan rekaman. Silakan tulis manual.");
    }
  }, [stopMediaResources, stopTimers]);

  async function handleStartRecording() {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setState("unavailable");
      setStatusText("Rekam suara tidak tersedia di browser ini. Silakan tulis catatan secara manual.");
      return;
    }

    cleanupAll();
    speechTextRef.current = "";
    setState("requesting_permission");
    setStatusText("Meminta izin mikrofon…");
    setElapsedSeconds(0);
    durationRef.current = 0;

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      if (unmountedRef.current) return;
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setState("denied");
        setStatusText("Izin mikrofon ditolak. Anda tetap dapat menulis catatan secara manual.");
      } else {
        setState("unavailable");
        setStatusText("Mikrofon tidak tersedia. Silakan tulis catatan secara manual.");
      }
      return;
    }

    if (unmountedRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    streamRef.current = stream;
    const mimeType = pickMimeType();
    let recorder: MediaRecorder;
    try {
      recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    } catch {
      stopMediaResources();
      setState("unavailable");
      setStatusText("Perekaman audio tidak didukung pada perangkat ini. Silakan tulis manual.");
      return;
    }

    recorderRef.current = recorder;
    chunksRef.current = [];

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onerror = () => {
      stopMediaResources();
      audioBlobRef.current = null;
      if (!unmountedRef.current) {
        setState("failed");
        setStatusText("Terjadi kesalahan perekaman. Draf teks Anda tetap aman.");
      }
    };

    recorder.onstop = () => {
      const recordedChunks = chunksRef.current;
      const finalDuration = durationRef.current;
      const liveSpeech = speechTextRef.current.trim();
      speechTextRef.current = "";
      stopMediaResources();

      if (unmountedRef.current) return;
      if (liveSpeech) {
        audioBlobRef.current = null;
        setCanRetry(false);
        setTranscript(liveSpeech);
        setState("review_edit");
        setStatusText("Transkrip siap ditinjau dan diedit sebelum disimpan.");
        return;
      }
      const blob = new Blob(recordedChunks, { type: mimeType ?? "audio/webm" });
      if (blob.size > MAX_AUDIO_BYTES) {
        audioBlobRef.current = null;
        setState("failed");
        setStatusText("Ukuran audio melebihi batas 10 MB. Silakan tulis manual.");
        return;
      }

      audioBlobRef.current = blob;
      setCanRetry(true);
      void runTranscription(blob, finalDuration);
    };

    recorder.start();
    const SpeechCtor = getSpeechRecognitionCtor();
    if (SpeechCtor) {
      try {
        const recognition = new SpeechCtor();
        recognition.lang = DEFAULT_STT_LANGUAGE;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let combined = "";
          for (let i = 0; i < event.results.length; i += 1) {
            const segment = event.results[i]?.[0]?.transcript ?? "";
            if (segment) combined += (combined ? " " : "") + segment.trim();
          }
          speechTextRef.current = combined;
        };
        recognition.onerror = () => {
          // Fallback cleanly to SyntheticSttAdapter if browser speech fails
        };
        recognition.start();
        recognitionRef.current = recognition;
      } catch {
        recognitionRef.current = null;
      }
    }
    setState("recording");
    setStatusText(`Merekam suara (maks ${MAX_AUDIO_DURATION_SECONDS} detik, bahasa ${DEFAULT_STT_LANGUAGE})…`);

    intervalRef.current = setInterval(() => {
      durationRef.current += 1;
      setElapsedSeconds(durationRef.current);
      if (durationRef.current >= MAX_AUDIO_DURATION_SECONDS) {
        stopAndTranscribe();
      }
    }, 1000);
  }

  function handleCancel() {
    cleanupAll();
    setTranscript("");
    setElapsedSeconds(0);
    setState("cancelled");
    setStatusText("Rekaman atau transkripsi dibatalkan; audio sementara dibersihkan.");
  }

  function handleRetry() {
    if (!audioBlobRef.current) return;
    void runTranscription(audioBlobRef.current, durationRef.current);
  }

  function handleInsertToDraft() {
    if (!transcript.trim()) return;
    onInsertTranscript(transcript);
    cleanupAll();
    setTranscript("");
    setState("idle");
    setStatusText("Transkrip dimasukkan ke draf; tekan Simpan catatan untuk menyimpan.");
  }

  const isVoiceActive =
    state === "recording" || state === "uploading_transcribing" || state === "review_edit";

  return (
    <div
      className={state === "idle" ? "voice-inline-wrap" : "voice-inline-active"}
      aria-labelledby="m3-voice-title"
    >
      <h2 id="m3-voice-title" className="sr-only">
        Input Suara
      </h2>
      <p className={state === "idle" ? "sr-only" : "status"} role="status" aria-live="polite">
        {statusText}
      </p>

      {(state === "idle" || state === "denied" || state === "unavailable" || state === "cancelled" || state === "failed") && (
        <div className="voice-trigger-row">
          <button
            type="button"
            className="voice-mic-circle"
            aria-label="Mulai rekam suara"
            title="Rekam suara"
            onClick={handleStartRecording}
          >
            <SignatureIcon name="voice" active={isVoiceActive} className="action-icon" />
          </button>
          {state === "failed" && canRetry && (
            <button type="button" className="secondary" onClick={handleRetry}>
              Coba transkrip ulang
            </button>
          )}
        </div>
      )}

      {state === "requesting_permission" && (
        <button type="button" onClick={handleCancel}>
          Batal
        </button>
      )}

      {state === "recording" && (
        <div className="voice-recording-row">
          <SignatureIcon name="voice" active className="action-icon" />
          <span className="hint">Durasi: {elapsedSeconds} / {MAX_AUDIO_DURATION_SECONDS} detik</span>
          <button className="primary" type="button" onClick={stopAndTranscribe}>
            Stop &amp; proses
          </button>
          <button className="secondary" type="button" onClick={handleCancel}>
            Batal rekam
          </button>
        </div>
      )}

      {state === "uploading_transcribing" && (
        <button className="secondary" type="button" onClick={handleCancel}>
          Batalkan transkripsi
        </button>
      )}

      {state === "review_edit" && (
        <div>
          <label htmlFor="voice-transcript-review">Tinjau &amp; edit transkrip sebelum masuk ke draf</label>
          <textarea
            id="voice-transcript-review"
            rows={3}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
          />
          <button className="primary" type="button" disabled={!transcript.trim()} onClick={handleInsertToDraft}>
            Masukkan ke draf
          </button>{" "}
          <button className="secondary" type="button" onClick={handleCancel}>
            Buang transkrip
          </button>
        </div>
      )}
    </div>
  );
}
