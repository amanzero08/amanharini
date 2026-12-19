"use client";

import { useEffect, useState } from "react";

/** Simulasi UX lokal; tidak mengakses mikrofon atau layanan transkripsi. */
export function SyntheticVoice({ onInsert }: { onInsert: (text: string) => void }) {
  const [reviewing, setReviewing] = useState(false);
  const [transcript, setTranscript] = useState("");

  useEffect(() => {
    if (!reviewing || !transcript) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [reviewing, transcript]);

  return <section aria-labelledby="synthetic-voice-title">
    <h2 id="synthetic-voice-title">Simulasi transkrip</h2>
    <p className="hint">Ini bukan rekaman atau transkripsi. Mikrofon tidak diakses; contoh tetap dibuat di halaman untuk menguji peninjauan teks. Contoh yang sedang ditinjau tetap ada saat berpindah navigasi, tetapi hilang saat halaman dimuat ulang atau ditutup.</p>
    {!reviewing ? <button type="button" onClick={() => { setTranscript("Contoh transkrip fiktif."); setReviewing(true); }}>Coba contoh transkrip</button> : <>
      <label htmlFor="synthetic-transcript">Tinjau contoh transkrip</label>
      <textarea id="synthetic-transcript" rows={3} value={transcript} onChange={(event) => setTranscript(event.target.value)} />
      <button type="button" disabled={!transcript.trim()} onClick={() => { onInsert(transcript); setTranscript(""); setReviewing(false); }}>Tambahkan transkrip ke draf</button>{" "}
      <button type="button" onClick={() => {
        if (transcript && !window.confirm("Buang contoh transkrip yang sedang ditinjau?")) return;
        setTranscript("");
        setReviewing(false);
      }}>Batalkan contoh transkrip</button>
    </>}
  </section>;
}

/** Respons tetap, bukan generasi AI atau bukti consent produksi. */
export function SyntheticCompanion({ source }: { source: string }) {
  const [allowed, setAllowed] = useState(false);
  const [responseSource, setResponseSource] = useState<string | null>(null);

  return <section aria-labelledby="synthetic-companion-title">
    <h2 id="synthetic-companion-title">Simulasi tanggapan</h2>
    <p className="hint">Respons tetap untuk demonstrasi, bukan AI. Tidak ada konten yang dikirim; pilihan ini bukan izin pemrosesan data produksi.</p>
    <label><input type="checkbox" checked={allowed} onChange={(event) => setAllowed(event.target.checked)} /> Izinkan simulasi lokal</label>{" "}
    <button type="button" disabled={!allowed} onClick={() => setResponseSource(source)}>Minta contoh tanggapan</button>
    {responseSource !== null && <div className="entry">
      <strong>Contoh tanggapan tetap</strong>
      <p>Terima kasih telah mencoba contoh ini.</p>
      {responseSource !== source && <p className="hint">Sumber contoh telah berubah sejak tanggapan diminta.</p>}
    </div>}
  </section>;
}
