"use client";

import { useRef, useState } from "react";
import type { GroupedSearchResult } from "@/lib/journal/search";
import { VoiceRecorder } from "./voice-recorder";

export type EntryRecord = {
  id: string;
  content: string;
  source_type: string;
  version: number;
  created_at: string;
  updated_at: string;
};

export type ContinuationRecord = {
  id: string;
  entry_id: string;
  content: string;
  version: number;
  created_at: string;
  updated_at: string;
};

export type ReflectionRecord = {
  id: string;
  entry_id: string;
  content: string;
  response_type: "reflection" | "safety_fallback";
  source_version: string;
  is_stale: boolean;
  provider: string;
  model: string;
  prompt_version: string;
  created_at: string;
};

export function JournalClient({
  initialEntries,
  initialAiEnabled,
}: {
  initialEntries: EntryRecord[];
  initialAiEnabled: boolean;
}) {
  const [entries, setEntries] = useState<EntryRecord[]>(initialEntries);
  const [aiEnabled, setAiEnabled] = useState(initialAiEnabled);
  const [reflections, setReflections] = useState<ReflectionRecord[]>([]);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiFailedKey, setAiFailedKey] = useState<string | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);
  const [draft, setDraft] = useState("");
  const [draftSourceType, setDraftSourceType] = useState<"text" | "voice_transcript">("text");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [continuations, setContinuations] = useState<ContinuationRecord[]>([]);
  const [contDraft, setContDraft] = useState("");
  const [editing, setEditing] = useState<{ kind: "entry" | "continuation"; id: string; version: number; text: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GroupedSearchResult[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const selectedEntry = entries.find((e) => e.id === selectedId) ?? null;

  async function openDetail(entryId: string) {
    setBusy(true);
    setMessage("");
    try {
      const [contRes, refRes] = await Promise.all([
        fetch(`/api/journal/${entryId}/continuations`),
        fetch(`/api/journal/${entryId}/reflection`),
      ]);
      const json = await contRes.json();
      if (!contRes.ok) {
        setMessage(json.error ?? "Gagal membuka detail catatan.");
        return;
      }
      const refJson = refRes.ok ? await refRes.json() : { reflections: [] };
      setSelectedId(entryId);
      setContinuations(json.continuations ?? []);
      setReflections(refJson.reflections ?? []);
      setAiFailedKey(null);
      setEditing(null);
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim() || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft, sourceType: draftSourceType }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Gagal menyimpan catatan.");
        return;
      }
      setEntries((cur) => [json.entry, ...cur]);
      setDraft("");
      setDraftSourceType("text");
      setSearchResults(null);
      setMessage("Catatan sintetis tersimpan di database lokal.");
    } finally {
      setBusy(false);
    }
  }

  async function handleEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !editing.text.trim() || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const url = editing.kind === "entry" ? `/api/journal/${editing.id}` : `/api/journal/continuations/${editing.id}`;
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editing.text, expectedVersion: editing.version }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Konflik atau gagal memperbarui catatan.");
        return;
      }
      if (editing.kind === "entry") {
        setEntries((cur) => cur.map((item) => (item.id === editing.id ? json.entry : item)));
      } else {
        setContinuations((cur) => cur.map((item) => (item.id === editing.id ? json.continuation : item)));
      }
      if (selectedEntry) {
        const refRes = await fetch(`/api/journal/${selectedEntry.id}/reflection`);
        if (refRes.ok) {
          const refJson = await refRes.json();
          setReflections(refJson.reflections ?? []);
        }
      }
      setEditing(null);
      setMessage("Perubahan tersimpan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSoftDeleteEntry(entry: EntryRecord) {
    if (busy || !window.confirm("Sembunyikan catatan ini (soft delete)?")) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/journal/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", expectedVersion: entry.version }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Gagal menghapus catatan.");
        return;
      }
      setEntries((cur) => cur.filter((item) => item.id !== entry.id));
      if (selectedId === entry.id) setSelectedId(null);
      if (editing?.id === entry.id) setEditing(null);
      setMessage("Catatan disembunyikan (soft delete).");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddContinuation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedEntry || !contDraft.trim() || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/journal/${selectedEntry.id}/continuations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: contDraft }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Gagal menyimpan lanjutan.");
        return;
      }
      setContinuations((cur) => [...cur, json.continuation]);
      setContDraft("");
      setMessage("Lanjutan tersimpan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSoftDeleteContinuation(part: ContinuationRecord) {
    if (busy || !window.confirm("Sembunyikan lanjutan ini (soft delete)?")) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/journal/continuations/${part.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", expectedVersion: part.version }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Gagal menghapus lanjutan.");
        return;
      }
      setContinuations((cur) => cur.filter((item) => item.id !== part.id));
      if (editing?.id === part.id) setEditing(null);
      setMessage("Lanjutan disembunyikan (soft delete).");
    } finally {
      setBusy(false);
    }
  }

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/journal/search?q=${encodeURIComponent(searchQuery)}`);
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Gagal mencari catatan.");
        return;
      }
      setSearchResults(json.results ?? []);
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleAi(nextEnabled: boolean) {
    setBusy(true);
    setMessage("");
    if (!nextEnabled && aiAbortRef.current) {
      aiAbortRef.current.abort();
      aiAbortRef.current = null;
    }
    try {
      const res = await fetch("/api/settings/ai", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aiEnabled: nextEnabled }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Gagal memperbarui izin AI.");
        return;
      }
      setAiEnabled(json.aiEnabled);
      setMessage(json.aiEnabled ? "Izin simulasi AI sintetis M4 diaktifkan." : "Izin AI dinonaktifkan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestReflection(retryKey?: string) {
    if (!selectedEntry || aiBusy) return;
    const idempotencyKey = retryKey ?? crypto.randomUUID();
    const controller = new AbortController();
    aiAbortRef.current = controller;
    setAiBusy(true);
    setAiFailedKey(null);
    setMessage("");

    try {
      const res = await fetch(`/api/journal/${selectedEntry.id}/reflection`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idempotencyKey }),
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok) {
        setAiFailedKey(idempotencyKey);
        setMessage(json.error ?? "Tanggapan belum tersedia. Catatanmu tetap tersimpan.");
        return;
      }
      setReflections((cur) => {
        if (cur.some((r) => r.id === json.reflection.id)) return cur;
        return [json.reflection, ...cur];
      });
      setMessage("Tanggapan simulasi AI M4 ditambahkan.");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setMessage("Permintaan tanggapan dibatalkan.");
        return;
      }
      setAiFailedKey(idempotencyKey);
      setMessage("Tanggapan belum tersedia. Catatanmu tetap tersimpan.");
    } finally {
      if (aiAbortRef.current === controller) {
        aiAbortRef.current = null;
      }
      setAiBusy(false);
    }
  }

  return (
    <>
      {message && <p className="status" role="status">{message}</p>}

      <div className="entry">
        <label>
          <input type="checkbox" checked={aiEnabled} disabled={busy} onChange={(e) => handleToggleAi(e.target.checked)} />{" "}
          Izinkan simulasi AI sintetis (M4 lokal — bukan AI produksi)
        </label>
      </div>

      {selectedEntry ? (
        <section aria-labelledby="m2-detail-title">
          <h2 id="m2-detail-title">Detail Catatan</h2>
          <article className="entry">
            {editing?.kind === "entry" && editing.id === selectedEntry.id ? (
              <form onSubmit={handleEdit}>
                <textarea rows={3} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                <button className="primary" type="submit" disabled={busy || !editing.text.trim()}>Simpan perubahan</button>{" "}
                <button className="secondary" type="button" onClick={() => setEditing(null)}>Batal</button>
              </form>
            ) : (
              <>
                <p>{selectedEntry.content}</p>
                <p className="hint">Versi {selectedEntry.version}</p>
                <button type="button" onClick={() => setEditing({ kind: "entry", id: selectedEntry.id, version: selectedEntry.version, text: selectedEntry.content })}>Edit</button>{" "}
                <button type="button" onClick={() => handleSoftDeleteEntry(selectedEntry)}>Hapus</button>
              </>
            )}
          </article>

          <h3>Lanjutan</h3>
          <ol className="entry-list">
            {continuations.map((part) => (
              <li key={part.id} className="entry">
                {editing?.kind === "continuation" && editing.id === part.id ? (
                  <form onSubmit={handleEdit}>
                    <textarea rows={3} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                    <button className="primary" type="submit" disabled={busy || !editing.text.trim()}>Simpan perubahan</button>{" "}
                    <button className="secondary" type="button" onClick={() => setEditing(null)}>Batal</button>
                  </form>
                ) : (
                  <>
                    <p>{part.content}</p>
                    <p className="hint">Versi {part.version}</p>
                    <button type="button" onClick={() => setEditing({ kind: "continuation", id: part.id, version: part.version, text: part.content })}>Edit lanjutan</button>{" "}
                    <button type="button" onClick={() => handleSoftDeleteContinuation(part)}>Hapus lanjutan</button>
                  </>
                )}
              </li>
            ))}
          </ol>

          <form onSubmit={handleAddContinuation}>
            <label htmlFor="m2-continuation">Tambah lanjutan</label>
            <textarea id="m2-continuation" rows={3} value={contDraft} onChange={(e) => setContDraft(e.target.value)} placeholder="Lanjutkan pemikiran…" />
            <button className="primary" type="submit" disabled={busy || !contDraft.trim()}>Tambahkan lanjutan</button>
          </form>

          <section className="entry" aria-labelledby="m4-ai-title">
            <h3 id="m4-ai-title">Pendamping Refleksi (Simulasi AI M4 Sintetis)</h3>
            <p className="hint">Simulasi lokal deterministik; simpan catatan tidak memanggil AI. Memerlukan izin dan permintaan eksplisit.</p>
            <button type="button" disabled={!aiEnabled || aiBusy || busy} onClick={() => handleRequestReflection()}>
              {aiBusy ? "Memproses tanggapan…" : "Minta tanggapan (Simulasi M4)"}
            </button>{" "}
            {aiBusy && (
              <button className="secondary" type="button" onClick={() => aiAbortRef.current?.abort()}>
                Batalkan permintaan
              </button>
            )}{" "}
            {aiFailedKey && !aiBusy && (
              <button className="secondary" type="button" onClick={() => handleRequestReflection(aiFailedKey)}>
                Coba lagi
              </button>
            )}
            {reflections.map((r) => (
              <div key={r.id} className="entry">
                <strong>Simulasi AI M4 ({r.response_type === "safety_fallback" ? "Fallback Safety" : "Sintetis"})</strong>
                {r.is_stale && <p className="hint">Dibuat sebelum perubahan terakhir</p>}
                <p>{r.content}</p>
              </div>
            ))}
          </section>

          <p>
            <button className="secondary" type="button" onClick={() => { setSelectedId(null); setEditing(null); setMessage(""); }}>
              Kembali ke daftar
            </button>
          </p>
        </section>
      ) : (
        <>
          <form onSubmit={handleCreate}>
            <label htmlFor="m1-draft">Catatan sintetis (tersimpan di Supabase lokal)</label>
            <textarea id="m1-draft" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tulis contoh catatan fiktif…" />
            <button className="primary" type="submit" disabled={busy || !draft.trim()}>Simpan catatan</button>
          </form>

          <VoiceRecorder
            onInsertTranscript={(text) => {
              setDraft((cur) => (cur ? `${cur}\n${text}` : text));
              setDraftSourceType("voice_transcript");
            }}
          />

          <form className="search" onSubmit={handleSearch}>
            <label htmlFor="m2-search">Cari catatan</label>
            <input id="m2-search" type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            <button className="secondary" type="submit" disabled={busy}>Cari</button>{" "}
            {searchResults !== null && (
              <button className="secondary" type="button" onClick={() => { setSearchQuery(""); setSearchResults(null); }}>
                Reset pencarian
              </button>
            )}
          </form>

          {searchResults !== null ? (
            <div aria-live="polite">
              {searchResults.length === 0 ? (
                <p>Tidak ada catatan yang cocok.</p>
              ) : (
                <ul className="entry-list">
                  {searchResults.map((group) => (
                    <li key={group.entry.id} className="entry">
                      {group.matches.map((m) => (
                        <div key={m.partId}>
                          <strong>{m.label}</strong>
                          <p>{m.snippet}</p>
                        </div>
                      ))}
                      <button type="button" onClick={() => openDetail(group.entry.id)}>Buka</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <ul className="entry-list">
              {entries.map((entry) => (
                <li key={entry.id} className="entry">
                  {editing?.kind === "entry" && editing.id === entry.id ? (
                    <form onSubmit={handleEdit}>
                      <textarea rows={3} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                      <button className="primary" type="submit" disabled={busy || !editing.text.trim()}>Simpan perubahan</button>{" "}
                      <button className="secondary" type="button" onClick={() => setEditing(null)}>Batal</button>
                    </form>
                  ) : (
                    <>
                      <p>{entry.content}</p>
                      <p className="hint">Versi {entry.version}</p>
                      <button type="button" onClick={() => openDetail(entry.id)}>Buka</button>{" "}
                      <button type="button" onClick={() => setEditing({ kind: "entry", id: entry.id, version: entry.version, text: entry.content })}>Edit</button>{" "}
                      <button type="button" onClick={() => handleSoftDeleteEntry(entry)}>Hapus</button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
