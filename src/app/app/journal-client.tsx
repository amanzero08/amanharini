"use client";

import { useRef, useState } from "react";
import { BrandMark, SignatureIcon } from "@/components/brand-assets";
import { GoodnessTree } from "@/components/goodness-tree";
import { APP_NAV_SPACES, formatTimestamp, UI_CONFIG } from "@/config/ui";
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

export type ProfileRecord = {
  display_name: string | null;
  timezone: string | null;
  locale: string | null;
};

export function JournalClient({
  initialEntries,
  initialAiEnabled,
  initialProfile,
}: {
  initialEntries: EntryRecord[];
  initialAiEnabled: boolean;
  initialProfile: ProfileRecord;
}) {
  const [entries, setEntries] = useState<EntryRecord[]>(initialEntries);
  const [aiEnabled, setAiEnabled] = useState(initialAiEnabled);
  const [displayName, setDisplayName] = useState(initialProfile.display_name ?? "");
  const [timezone, setTimezone] = useState(initialProfile.timezone ?? UI_CONFIG.defaultTimezone);
  const [locale, setLocale] = useState(initialProfile.locale ?? UI_CONFIG.defaultLocale);
  const [reflections, setReflections] = useState<ReflectionRecord[]>([]);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiFailedKey, setAiFailedKey] = useState<string | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);
  const [exportIncludeAi, setExportIncludeAi] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deletionReceipt, setDeletionReceipt] = useState<{ requestId: string; receiptToken: string; status: string } | null>(null);
  const [draft, setDraft] = useState("");
  const [draftSourceType, setDraftSourceType] = useState<"text" | "voice_transcript">("text");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [continuations, setContinuations] = useState<ContinuationRecord[]>([]);
  const [contDraft, setContDraft] = useState("");
  const [editing, setEditing] = useState<{ kind: "entry" | "continuation"; id: string; version: number; text: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GroupedSearchResult[] | null>(null);
  const [activeNav, setActiveNav] = useState<"today" | "journal" | "tree" | "me">("today");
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
      setActiveNav("journal");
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

  async function handleExport() {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ includeAi: exportIncludeAi }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setMessage(json.error ?? "Gagal mengekspor data.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "amanharini-export.json";
      a.click();
      URL.revokeObjectURL(url);
      setMessage("Ekspor JSON berhasil diunduh. Simpan file di perangkat Anda dengan aman.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || deleteConfirm.trim() !== UI_CONFIG.deleteConfirmPhrase || !deletePassword) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword, confirmation: deleteConfirm.trim() }),
      });
      const json = await res.json();
      if (json.requestId && json.receiptToken) {
        setDeletionReceipt({ requestId: json.requestId, receiptToken: json.receiptToken, status: json.status });
      }
      if (!res.ok) {
        setMessage(json.error ?? "Penghapusan akun gagal.");
        return;
      }
      setDeletePassword("");
      setDeleteConfirm("");
      setMessage("Akun dan data aktif/soft-deleted telah dihapus. Sesi Anda telah ditutup.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRetryDeletion() {
    if (!deletionReceipt || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/account/deletion-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: deletionReceipt.requestId, receiptToken: deletionReceipt.receiptToken }),
      });
      const json = await res.json();
      if (res.ok) {
        setDeletionReceipt({ ...deletionReceipt, status: json.status });
        setMessage("Penghapusan akun selesai.");
      } else {
        setMessage(json.error ?? "Coba ulang penghapusan gagal.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, timezone, locale }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Gagal memperbarui profil.");
        return;
      }
      setMessage("Pengaturan profil lokal disimpan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <nav className="navigation" aria-label="Navigasi ruang">
        {APP_NAV_SPACES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-current={activeNav === key && !selectedEntry ? "page" : undefined}
            onClick={() => {
              setSelectedId(null);
              setEditing(null);
              setActiveNav(key);
              setMessage("");
            }}
          >
            <SignatureIcon name={key} active={activeNav === key && !selectedEntry} className="nav-icon" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <p className="status" role="status" aria-live="polite">{message}</p>

      {deletionReceipt && (
        <section className="entry" aria-labelledby="m5-deletion-receipt-title">
          <h2 id="m5-deletion-receipt-title">Status Penghapusan Akun</h2>
          <p>Status: <strong>{deletionReceipt.status}</strong></p>
          <p className="hint">ID Permintaan: {deletionReceipt.requestId}</p>
          {deletionReceipt.status === "failed" && (
            <button type="button" disabled={busy} onClick={handleRetryDeletion}>
              Coba ulang penghapusan
            </button>
          )}
        </section>
      )}

      {selectedEntry ? (
        <section aria-labelledby="m2-detail-title">
          <h2 id="m2-detail-title">Detail Catatan</h2>
          <article className="entry">
            {editing?.kind === "entry" && editing.id === selectedEntry.id ? (
              <form onSubmit={handleEdit}>
                <label htmlFor="m2-edit-textarea">Edit catatan</label>
                <textarea id="m2-edit-textarea" rows={3} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                <button className="primary" type="submit" disabled={busy || !editing.text.trim()}>Simpan perubahan</button>{" "}
                <button className="secondary" type="button" onClick={() => setEditing(null)}>Batal</button>
              </form>
            ) : (
              <>
                <p className="entry-original">{selectedEntry.content}</p>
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
                    <label htmlFor="m2-edit-cont-textarea">Edit lanjutan</label>
                    <textarea id="m2-edit-cont-textarea" rows={3} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                    <button className="primary" type="submit" disabled={busy || !editing.text.trim()}>Simpan perubahan</button>{" "}
                    <button className="secondary" type="button" onClick={() => setEditing(null)}>Batal</button>
                  </form>
                ) : (
                  <>
                    <p className="entry-original">{part.content}</p>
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

          <section className="ai-panel" aria-labelledby="m4-ai-title">
            <h3 id="m4-ai-title" className="inline-icon-heading">
              <SignatureIcon name="reflect" active={aiBusy || reflections.length > 0} className="action-icon" />
              <span>Pendamping Refleksi (Simulasi AI M4 Sintetis)</span>
            </h3>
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
              <div key={r.id} className="ai-reflection">
                <strong className="ui-label">Simulasi AI M4 ({r.response_type === "safety_fallback" ? "Fallback Safety" : "Sintetis"})</strong>
                {r.is_stale && <p className="hint">Dibuat sebelum perubahan terakhir</p>}
                <div className="ai-reflection-row">
                  <p>{r.content}</p>
                  <span className="ai-sun-dot" aria-hidden="true" />
                </div>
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
          {activeNav === "today" && (
            <section id="section-today" className="today-space" aria-labelledby="today-heading">
              <div className="space-intro">
                <p className="eyebrow">Today</p>
                <h2 id="today-heading">Ruang hening untuk hari ini.</h2>
                <p className="hint">Catatanmu pribadi. Tidak ada kewajiban menulis setiap hari.</p>
              </div>
              <form className="composer-card" onSubmit={handleCreate}>
                <label htmlFor="m1-draft">Catatan sintetis (tersimpan di Supabase lokal)</label>
                <textarea id="m1-draft" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tulis contoh catatan fiktif…" />
                <button className="primary" type="submit" disabled={busy || !draft.trim()}>Simpan catatan</button>
              </form>
              {entries.length > 0 && (
                <article className="latest-moment" aria-labelledby="latest-moment-title">
                  <p id="latest-moment-title" className="ui-label">Catatan terakhir · {formatTimestamp(entries[0].created_at, locale, timezone)}</p>
                  <p className="entry-original">{entries[0].content}</p>
                  <button className="secondary" type="button" disabled={busy} onClick={() => openDetail(entries[0].id)}>Buka catatan terakhir</button>
                </article>
              )}

              <VoiceRecorder
                onInsertTranscript={(text) => {
                  setDraft((cur) => (cur ? `${cur}\n${text}` : text));
                  setDraftSourceType("voice_transcript");
                }}
              />
            </section>
          )}

          {activeNav === "journal" && (
            <section id="section-journal" aria-labelledby="journal-heading">
            <p className="eyebrow">My Journal</p>
            <h2 id="journal-heading" className="inline-icon-heading">
              <SignatureIcon name="journal" active={activeNav === "journal"} className="action-icon" />
              <span>Arsip Catatan Pribadi</span>
            </h2>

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
                            <strong className="ui-label">{m.label}</strong>
                            <p>{m.snippet}</p>
                          </div>
                        ))}
                        <button type="button" onClick={() => openDetail(group.entry.id)}>Buka</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : entries.length === 0 ? (
              <div className="empty-state">
                <BrandMark size={40} />
                <p className="description">Belum ada catatan sintetis. Mulai tulis catatan pertama Anda di Today.</p>
              </div>
            ) : (
              <ul className="entry-list">
                {entries.map((entry) => (
                  <li key={entry.id} className="entry">
                    {editing?.kind === "entry" && editing.id === entry.id ? (
                      <form onSubmit={handleEdit}>
                        <label htmlFor="m2-edit-list-textarea">Edit catatan</label>
                        <textarea id="m2-edit-list-textarea" rows={3} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                        <button className="primary" type="submit" disabled={busy || !editing.text.trim()}>Simpan perubahan</button>{" "}
                        <button className="secondary" type="button" onClick={() => setEditing(null)}>Batal</button>
                      </form>
                    ) : (
                      <>
                        <p className="entry-original">{entry.content}</p>
                        <p className="hint ui-label">
                          Versi {entry.version} · {formatTimestamp(entry.created_at, locale, timezone)}
                        </p>
                        <button type="button" onClick={() => openDetail(entry.id)}>Buka</button>{" "}
                        <button type="button" onClick={() => setEditing({ kind: "entry", id: entry.id, version: entry.version, text: entry.content })}>Edit</button>{" "}
                        <button type="button" onClick={() => handleSoftDeleteEntry(entry)}>Hapus</button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            </section>
          )}

          {activeNav === "tree" && (
            <section id="section-tree" className="tree-surface" aria-labelledby="goodness-tree-title">
              <p className="eyebrow">Goodness Tree</p>
              <h2 id="goodness-tree-title" className="inline-icon-heading">
                <SignatureIcon name="tree" active={entries.length > 0} className="action-icon" />
                <span>Goodness Tree (Pratinjau Simbolis)</span>
              </h2>
              <p className="hint">
                Pertumbuhan tanpa tekanan: setiap catatan yang Anda simpan menumbuhkan ketenangan tanpa skor, tanpa peringkat, dan tidak pernah layu.
              </p>
              <GoodnessTree moments={entries} onSelectMoment={(id) => openDetail(id)} />
            </section>
          )}

          {activeNav === "me" && (
            <section id="section-me" className="me-stack" aria-labelledby="m5-rights-title">
            <div>
              <p className="eyebrow">Me</p>
              <h2 id="m5-rights-title" className="inline-icon-heading">
                <SignatureIcon name="me" active={activeNav === "me"} className="action-icon" />
                <span>Hak Data (Ekspor &amp; Penghapusan Akun M5 Lokal)</span>
              </h2>
            </div>

            <div className="me-card">
              <label>
                <input type="checkbox" checked={aiEnabled} disabled={busy} onChange={(e) => handleToggleAi(e.target.checked)} />{" "}
                Izinkan simulasi AI sintetis (M4 lokal — bukan AI produksi)
              </label>
              <p className="hint">Catatan selalu privat secara default. Refleksi AI hanya berjalan jika izin aktif dan diminta secara eksplisit.</p>
            </div>

            <div className="me-card">
              <label>
                <input
                  type="checkbox"
                  checked={exportIncludeAi}
                  disabled={busy}
                  onChange={(e) => setExportIncludeAi(e.target.checked)}
                />{" "}
                Sertakan tanggapan AI (dipisahkan)
              </label>{" "}
              <button type="button" className="secondary" disabled={busy} onClick={handleExport}>
                Unduh Ekspor JSON
              </button>
              <p className="hint">File hasil unduhan bersifat sensitif dan menjadi tanggung jawab perangkat Anda.</p>
            </div>

            <div className="me-card">
              <details>
                <summary>Pengaturan Profil (Lokal)</summary>
                <form onSubmit={handleSaveProfile}>
                  <label htmlFor="m6-display-name">Nama tampilan (opsional)</label>
                  <input id="m6-display-name" type="text" maxLength={80} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                  <label htmlFor="m6-timezone">Zona waktu (IANA)</label>
                  <input id="m6-timezone" type="text" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
                  <label htmlFor="m6-locale">Bahasa / Locale</label>
                  <input id="m6-locale" type="text" value={locale} onChange={(e) => setLocale(e.target.value)} />
                  <button className="secondary" type="submit" disabled={busy}>Simpan profil</button>
                </form>
              </details>
            </div>

            <div className="me-card">
              <details>
                <summary>Hapus akun dan data</summary>
                <p className="hint">
                  Menghapus permanen seluruh catatan aktif maupun yang di-soft-delete, lanjutan, dan tanggapan AI lokal.
                  Snapshot backup tetap ada hingga TTL backup berakhir (direkonsiliasi saat restore); provider eksternal tidak aktif pada tahap ini.
                </p>
                <form onSubmit={handleDeleteAccount}>
                  <label htmlFor="m5-delete-password">Masukkan ulang kata sandi</label>
                  <input
                    id="m5-delete-password"
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    required
                  />
                  <label htmlFor="m5-delete-confirm">Ketik persis: Hapus akun dan data</label>
                  <input
                    id="m5-delete-confirm"
                    type="text"
                    value={deleteConfirm}
                    onChange={(e) => setDeleteConfirm(e.target.value)}
                    required
                  />
                  <button
                    className="secondary"
                    type="submit"
                    disabled={busy || !deletePassword || deleteConfirm.trim() !== UI_CONFIG.deleteConfirmPhrase}
                  >
                    {UI_CONFIG.deleteConfirmPhrase}
                  </button>
                </form>
              </details>
            </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
