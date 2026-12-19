"use client";

import { useState } from "react";

export type EntryRecord = {
  id: string;
  content: string;
  source_type: string;
  version: number;
  created_at: string;
  updated_at: string;
};

export function JournalClient({ initialEntries }: { initialEntries: EntryRecord[] }) {
  const [entries, setEntries] = useState<EntryRecord[]>(initialEntries);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<{ id: string; version: number; text: string } | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim() || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Gagal menyimpan catatan.");
        return;
      }
      setEntries((cur) => [json.entry, ...cur]);
      setDraft("");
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
      const res = await fetch(`/api/journal/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editing.text, expectedVersion: editing.version }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Konflik atau gagal memperbarui catatan.");
        return;
      }
      setEntries((cur) => cur.map((item) => (item.id === editing.id ? json.entry : item)));
      setEditing(null);
      setMessage("Perubahan tersimpan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSoftDelete(entry: EntryRecord) {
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
      if (editing?.id === entry.id) setEditing(null);
      setMessage("Catatan disembunyikan (soft delete).");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {message && <p className="status" role="status">{message}</p>}
      <form onSubmit={handleCreate}>
        <label htmlFor="m1-draft">Catatan sintetis (tersimpan di Supabase lokal)</label>
        <textarea id="m1-draft" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tulis contoh catatan fiktif…" />
        <button className="primary" type="submit" disabled={busy || !draft.trim()}>Simpan catatan</button>
      </form>
      <ul className="entry-list">
        {entries.map((entry) => (
          <li key={entry.id} className="entry">
            {editing?.id === entry.id ? (
              <form onSubmit={handleEdit}>
                <textarea rows={3} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                <button className="primary" type="submit" disabled={busy || !editing.text.trim()}>Simpan perubahan</button>{" "}
                <button className="secondary" type="button" onClick={() => setEditing(null)}>Batal</button>
              </form>
            ) : (
              <>
                <p>{entry.content}</p>
                <p className="hint">Versi {entry.version}</p>
                <button type="button" onClick={() => setEditing({ id: entry.id, version: entry.version, text: entry.content })}>Edit</button>{" "}
                <button type="button" onClick={() => handleSoftDelete(entry)}>Hapus</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
