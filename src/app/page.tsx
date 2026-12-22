"use client";

import { useCallback, useEffect, useState } from "react";
import { BrandMark, SignatureIcon } from "@/components/brand-assets";
import { GoodnessTree } from "@/components/goodness-tree";
import { ThemeToggle } from "@/components/theme-toggle";
import { formatTimestamp, PROTOTYPE_NAV_TABS, UI_CONFIG } from "@/config/ui";
import { SyntheticCompanion, SyntheticVoice } from "./synthetic-features";

type View = "today" | "journal" | "detail" | "me";
type Part = { id: string; text: string; createdAt: string; updatedAt?: string; deletedAt?: string };
type Entry = Part & { continuations: Part[] };

function partTimes(part: Part) {
  return <p className="hint">Dibuat: <time dateTime={part.createdAt}>{formatTimestamp(part.createdAt)}</time>{part.updatedAt && <> · Diperbarui: <time dateTime={part.updatedAt}>{formatTimestamp(part.updatedAt)}</time></>}</p>;
}

function searchSnippet(text: string, query: string) {
  const normalized = text.toLocaleLowerCase("id");
  const match = normalized.indexOf(query);
  if (match < 0) return text;
  // Case conversion can change string length, so map normalized offsets back to source characters.
  const characters = Array.from(text);
  let offset = 0;
  let start = 0;
  let end = characters.length;
  for (let index = 0; index < characters.length; index++) {
    const next = offset + characters[index].toLocaleLowerCase("id").length;
    if (offset <= match && match < next) start = index;
    if (offset < match + query.length && match + query.length <= next) { end = index + 1; break; }
    offset = next;
  }
  const from = Math.max(0, start - UI_CONFIG.searchSnippetRadius);
  const to = Math.min(characters.length, end + UI_CONFIG.searchSnippetRadius);
  return `${from > 0 ? "…" : ""}${characters.slice(from, to).join("")}${to < characters.length ? "…" : ""}`;
}

export default function Home() {
  const [view, setView] = useState<View>("today");
  const [draft, setDraft] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [focusPart, setFocusPart] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; original: string; text: string } | null>(null);
  const [continuationDrafts, setContinuationDrafts] = useState<Record<string, string>>({});
  const activeEntries = entries.filter((entry) => !entry.deletedAt);
  const selectedEntry = activeEntries.find((entry) => entry.id === selectedId);
  const continuationDraft = selectedId ? continuationDrafts[selectedId] ?? "" : "";
  const focusMatch = useCallback((element: HTMLElement | null) => {
    if (element && focusPart) element.focus();
  }, [focusPart]);
  const normalizedQuery = query.trim().toLocaleLowerCase("id");
  const searchResults = normalizedQuery ? activeEntries.flatMap((entry) => [
    { entry, partId: entry.id, label: "Catatan", text: entry.text },
    ...entry.continuations.filter((part) => !part.deletedAt).map((part) => ({ entry, partId: part.id, label: "Lanjutan", text: part.text })),
  ].filter((part) => part.text.toLocaleLowerCase("id").includes(normalizedQuery))) : [];



  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (draft || entries.length > 0) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draft, entries.length]);

  function leaveEdit() {
    if (editing && editing.text !== editing.original && !window.confirm("Buang perubahan contoh yang belum disimpan?")) return false;
    setEditing(null);
    return true;
  }

  function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !editing.text.trim() || !selectedEntry) return;
    const updatedAt = new Date().toISOString();
    setEntries((current) => current.map((entry) => entry.id !== selectedEntry.id ? entry : {
      ...entry,
      ...(editing.id === entry.id && editing.text !== entry.text ? { text: editing.text, updatedAt } : {}),
      continuations: entry.continuations.map((part) => part.id === editing.id && editing.text !== part.text ? { ...part, text: editing.text, updatedAt } : part),
    }));
    setEditing(null);
    setMessage("Perubahan contoh disimpan sementara di halaman ini.");
  }

  function editPart(id: string, text: string, label: string) {
    if (editing?.id === id) return <form onSubmit={saveEdit}>
      <label htmlFor="edit-part">Edit {label}</label>
      <textarea id="edit-part" rows={5} value={editing.text} onChange={(event) => setEditing({ ...editing, text: event.target.value })} />
      <p className="hint">Gunakan teks fiktif. Perubahan hanya sementara.</p>
      <button className="primary" type="submit" disabled={!editing.text.trim()}>Simpan perubahan</button>{" "}
      <button type="button" onClick={leaveEdit}>Batal edit</button>
    </form>;
    return <><p>{text}</p><button type="button" onClick={() => { if (leaveEdit()) { setEditing({ id, original: text, text }); setMessage(""); } }}>Edit {label}</button></>;
  }

  function addContinuation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedEntry || !continuationDraft.trim()) return;
    if (editing && editing.text !== editing.original) {
      setMessage("Simpan atau batalkan edit sebelum menambahkan lanjutan.");
      return;
    }
    const continuation = { id: crypto.randomUUID(), text: continuationDraft, createdAt: new Date().toISOString() };
    setEntries((current) => current.map((entry) => entry.id === selectedEntry.id
      ? { ...entry, continuations: [...entry.continuations, continuation] }
      : entry));
    setContinuationDrafts((current) => ({ ...current, [selectedEntry.id]: "" }));
    setFocusPart(continuation.id);
    setMessage("Contoh lanjutan ditambahkan sementara; tidak disimpan permanen.");
  }

  function addEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    const entry: Entry = { id: crypto.randomUUID(), text: draft, createdAt: new Date().toISOString(), continuations: [] };
    setEntries((current) => [entry, ...current]);
    setDraft("");
    setMessage("Contoh ditambahkan sementara ke Jurnal. Ini bukan penyimpanan permanen.");
    setView("journal");
  }

  return (
    <main className="shell">
      <header className="header">
        <span className="brand">
          <BrandMark size={28} />
        </span>
        <div className="header-actions">
          <ThemeToggle />
          <span className="badge">Prototipe sintetis</span>
        </div>
      </header>
      <div className="prototype-notice" role="note">
        Hanya untuk contoh sintetis. Jangan masukkan data pribadi. Semua isi hilang saat halaman dimuat ulang atau ditutup; tidak ada akun atau penyimpanan.
      </div>
      <nav className="navigation" aria-label="Navigasi prototipe">
        {PROTOTYPE_NAV_TABS.map(({ key, label, icon }) => (
          <button key={key} type="button" aria-current={view === key ? "page" : undefined} onClick={() => { if (view === "detail" && !leaveEdit()) return; setView(key); setMessage(""); }}>
            <SignatureIcon name={icon} active={view === key} className="nav-icon" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <p className="status" role="status">{message}</p>
      {view === "today" && (
        <section className="workspace prototype-today" aria-labelledby="today-title">
          <div className="space-intro">
            <p className="eyebrow">Ruang untuk sejenak</p>
            <h1 id="today-title">Ada sesuatu yang ingin kamu simulasikan?</h1>
            <p className="description">Coba alur menulis dengan teks fiktif. Tidak perlu menulis setiap hari.</p>
          </div>
          <div className="composer-card">
            <form onSubmit={addEntry}>
              <label htmlFor="draft">Contoh catatan</label>
              <textarea id="draft" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Tulis contoh fiktif di sini…" aria-describedby="draft-hint" rows={7} />
              <p id="draft-hint" className="hint">Hanya sementara di halaman ini. Isi contoh diperlukan untuk melanjutkan.</p>
              <button className="primary" type="submit" disabled={!draft.trim()}>Tambahkan contoh ke Jurnal</button>{" "}
              <button className="secondary" type="button" disabled={!draft} onClick={() => {
                if (!window.confirm("Buang draf contoh catatan ini dari halaman?")) return;
                setDraft("");
                setMessage("Draf contoh catatan dibuang dari halaman.");
              }}>Buang draf contoh</button>
            </form>
          </div>
        </section>
      )}
      <div className="composer-card" hidden={view !== "today"}>
        <SyntheticVoice onInsert={(text) => setDraft((current) => current ? `${current}\n${text}` : text)} />
      </div>
      {view === "journal" && (
        <section className="workspace" aria-labelledby="journal-title">
          <p className="eyebrow">Contoh sementara</p>
          <h1 id="journal-title">Jurnal</h1>
          <div className="search">
            <label htmlFor="search">Cari contoh catatan</label>
            <input id="search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-describedby="search-hint" />
            <p id="search-hint" className="hint">Cari teks dalam contoh catatan dan lanjutan. Pencocokan sementara tidak membedakan huruf besar dan kecil.</p>
            {query && <button className="secondary" type="button" onClick={() => setQuery("")}>Hapus pencarian</button>}
          </div>
          {normalizedQuery ? (
            <div aria-live="polite" aria-atomic="true">
              {searchResults.length === 0 ? <p>Belum menemukan contoh yang cocok. Coba kata lain.</p> : (
                <ul className="entry-list">{searchResults.map((result) => <li className="entry" key={result.partId}>
                  <strong>{result.label}</strong><p>{searchSnippet(result.text, normalizedQuery)}</p>
                  <button type="button" onClick={() => { setSelectedId(result.entry.id); setFocusPart(result.partId); setMessage(""); setView("detail"); }}>Buka {result.label.toLocaleLowerCase("id")}</button>
                </li>)}</ul>
              )}
            </div>
          ) : activeEntries.length === 0 ? (
            <div className="empty-state">
              <BrandMark size={40} />
              <p className="description">Belum ada contoh. Ketika ingin mencoba, ruang ini tersedia.</p>
            </div>
          ) : (
            <ul className="entry-list">{activeEntries.map((entry) => <li key={entry.id} className="entry"><p className="entry-original">{entry.text}</p>{entry.continuations.some((part) => !part.deletedAt) && <p className="ui-label">Ada lanjutan</p>}<button type="button" onClick={() => { setSelectedId(entry.id); setFocusPart(null); setMessage(""); setView("detail"); }}>Buka contoh</button>{" "}<button type="button" onClick={() => { if (!window.confirm("Sembunyikan contoh ini beserta lanjutannya? Contoh tetap di memori hingga halaman ditutup atau dimuat ulang; draf dibuang.")) return; const deletedAt = new Date().toISOString(); setEntries((current) => current.map((item) => item.id === entry.id ? { ...item, deletedAt } : item)); setContinuationDrafts((current) => { const next = { ...current }; delete next[entry.id]; return next; }); setMessage("Contoh dan lanjutannya disembunyikan; masih ada di memori halaman."); }}>Hapus contoh</button></li>)}</ul>
          )}
          <button className="secondary" type="button" onClick={() => setView("today")}>Tulis contoh</button>
        </section>
      )}
      {view === "detail" && selectedEntry && (
        <section className="workspace" aria-labelledby="detail-title">
          <p className="eyebrow">Contoh sementara</p>
          <h1 id="detail-title">Detail contoh</h1>
          <article className="entry" tabIndex={-1} ref={focusPart === selectedEntry.id ? focusMatch : undefined}><h2>Catatan awal</h2>{partTimes(selectedEntry)}{editPart(selectedEntry.id, selectedEntry.text, "catatan awal")}</article>
          <h2 id="continuations-title" tabIndex={-1}>Contoh lanjutan</h2>
          {selectedEntry.continuations.every((part) => part.deletedAt) ? <p className="hint">Belum ada contoh lanjutan.</p> : (
            <ol className="entry-list">{selectedEntry.continuations.filter((part) => !part.deletedAt).map((item) => <li className="entry" key={item.id} tabIndex={-1} ref={focusPart === item.id ? focusMatch : undefined}>{partTimes(item)}{editPart(item.id, item.text, "lanjutan")}{editing?.id !== item.id && <button type="button" onClick={() => {
              if (editing && editing.text !== editing.original) {
                setMessage("Simpan atau batalkan edit sebelum menghapus lanjutan lain.");
                return;
              }
              if (!window.confirm("Sembunyikan contoh lanjutan ini? Contoh tetap di memori hingga halaman ditutup atau dimuat ulang; bagian lain tetap ada.")) return;
              if (!leaveEdit()) return;
              const deletedAt = new Date().toISOString();
              setEntries((current) => current.map((entry) => entry.id === selectedEntry.id ? { ...entry, continuations: entry.continuations.map((part) => part.id === item.id ? { ...part, deletedAt } : part) } : entry));
              setFocusPart(null);
              document.getElementById("continuations-title")?.focus();
              setMessage("Contoh lanjutan disembunyikan; masih ada di memori halaman.");
            }}>Hapus lanjutan</button>}</li>)}</ol>
          )}
          <form onSubmit={addContinuation}>
            <label htmlFor="continuation">Tulis contoh lanjutan</label>
            <textarea id="continuation" rows={5} value={continuationDraft} onChange={(event) => setContinuationDrafts((current) => ({ ...current, [selectedEntry.id]: event.target.value }))} aria-describedby="continuation-hint" />
            <p id="continuation-hint" className="hint">Gunakan teks fiktif. Catatan awal tidak berubah; semua isi hanya sementara.</p>
            <button className="primary" type="submit" disabled={!continuationDraft.trim()}>Tambahkan contoh lanjutan</button>{" "}
            <button className="secondary" type="button" disabled={!continuationDraft} onClick={() => {
              if (!window.confirm("Buang draf contoh lanjutan ini dari halaman? Catatan dan lanjutan yang sudah ditambahkan tetap ada.")) return;
              setContinuationDrafts((current) => ({ ...current, [selectedEntry.id]: "" }));
              setMessage("Draf contoh lanjutan dibuang dari halaman.");
            }}>Buang draf lanjutan</button>
          </form>
          <SyntheticCompanion key={selectedEntry.id} source={JSON.stringify([selectedEntry.text, selectedEntry.continuations.filter((part) => !part.deletedAt).map((part) => part.text)])} />
          <p><button className="secondary" type="button" onClick={() => { if (!leaveEdit()) return; setView("journal"); setMessage(""); }}>Kembali ke Jurnal</button></p>
        </section>
      )}
      {view === "me" && (
        <section className="workspace" aria-labelledby="me-title">
          <p className="eyebrow">Tentang prototipe</p>
          <h1 id="me-title">Saya</h1>
          <p className="description">Akun, privasi, ekspor, dan penghapusan akun belum tersedia. Tidak ada data yang dikirim ke AI atau layanan lain oleh prototipe ini.</p>
          <div className="tree-surface">
            <p className="eyebrow">Pratinjau Simbolis</p>
            <h2 className="inline-icon-heading">
              <SignatureIcon name="tree" active={activeEntries.length > 0} className="action-icon" />
              <span>Goodness Tree (Sementara)</span>
            </h2>
            <GoodnessTree
              moments={activeEntries.map((entry) => ({ id: entry.id, content: entry.text, created_at: entry.createdAt }))}
              onSelectMoment={(id) => {
                setSelectedId(id);
                setFocusPart(null);
                setMessage("");
                setView("detail");
              }}
            />
          </div>
        </section>
      )}
      <footer>Pelan-pelan, satu langkah pada satu waktu.</footer>
    </main>
  );
}
