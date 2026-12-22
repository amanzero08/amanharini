# Referensi Kode Prototipe Interaktif (Env A) dari amanharini_os

> File referensi read-only (tidak ikut dikompilasi TypeScript) untuk audit visual dan penyamaan tampilan di `amanharini_newconcept`.

## 1. `src/components/DesignSystemView.tsx`

```tsx
import { useState, type CSSProperties } from 'react';
import { BookOpen, Check, Copy, Download, Lock, Moon, Search, ShieldCheck, Sun } from 'lucide-react';
import {
  buildLogomarkSvg,
  buildNavIconSvg,
  buildOgSvg,
  CSS_TOKENS_TEXT,
  DESIGN_SWATCHES,
  downloadSvgAsset,
  exportPngAsset,
  HORIZONTAL_ASSETS,
  LOGOMARK_ASSETS,
  NAV_ICON_SPECS,
  STACKED_ASSETS,
  TW_CONFIG_TEXT,
  type BrandAssetItem,
} from '../shared/brandAssets.ts';
import type { ViewId } from '../lib/api.ts';

type DesignTab = 'prototype' | 'system' | 'tokens';
type PhoneScreen = 'today' | 'journal' | 'tree' | 'me';
type GoodnessType = 'diterima' | 'dilakukan' | 'disaksikan' | 'disadari';

interface SandboxEntry {
  id: string;
  date: string;
  type: GoodnessType;
  text: string;
  reflection: string | null;
  continuations: string[];
  dotPos: { cx: number; cy: number };
}

const DEFAULT_ENTRIES: SandboxEntry[] = [
  {
    id: 'e1',
    date: '22 Des',
    type: 'diterima',
    text: 'Tadi sore rekan kerja mendengarkan ceritaku tanpa terburu-buru.',
    reflection: 'Didengarkan dengan utuh sering kali jadi kebaikan yang paling terasa.',
    continuations: ['Aku jadi sadar aku juga ingin lebih hadir waktu orang lain bercerita.'],
    dotPos: { cx: 196, cy: 108 },
  },
  {
    id: 'e2',
    date: '19 Des',
    type: 'diterima',
    text: 'Ibu menelepon hanya untuk memastikan aku sudah makan malam.',
    reflection: 'Perhatian sederhana yang tetap hangat.',
    continuations: [],
    dotPos: { cx: 116, cy: 126 },
  },
  {
    id: 'e3',
    date: '14 Des',
    type: 'disaksikan',
    text: 'Melihat petugas parkir membantu seorang nenek menyeberang saat gerimis mulai turun.',
    reflection: 'Kebaikan sering tumbuh paling tulus di sela rutinitas yang sibuk.',
    continuations: [],
    dotPos: { cx: 228, cy: 146 },
  },
  {
    id: 'e4',
    date: '8 Des',
    type: 'disadari',
    text: 'Ternyata kegagalan proyek bulan lalu mengajariku cara berhenti dan menyusun ulang prioritas dengan lebih tenang.',
    reflection: 'Beberapa makna memang baru terlihat setelah kita memberi waktu pada diri sendiri.',
    continuations: [],
    dotPos: { cx: 148, cy: 92 },
  },
  {
    id: 'e5',
    date: '2 Des',
    type: 'dilakukan',
    text: 'Mengalah di antrean pagi agar seorang ayah dengan anaknya bisa lebih cepat sampai.',
    reflection: null,
    continuations: [],
    dotPos: { cx: 92, cy: 158 },
  },
];

const REFLECTIONS_POOL = [
  'Hal kecil seperti ini layak punya tempat untuk diingat kembali.',
  'Terima kasih sudah berhenti sejenak dan menyimpannya untuk dirimu sendiri.',
  'Mungkin momen ini akan terasa lebih hangat saat kamu membacanya lagi nanti.',
  'Ada ketulusan yang tenang dalam apa yang baru saja kamu perhatikan.',
  'Tidak setiap perasaan perlu disimpulkan sekarang â€” cukup diakui bahwa ia hadir.',
];

const EXTRA_DOT_POSITIONS = [
  { cx: 164, cy: 64 },
  { cx: 212, cy: 86 },
  { cx: 106, cy: 96 },
  { cx: 242, cy: 122 },
  { cx: 134, cy: 158 },
  { cx: 192, cy: 166 },
  { cx: 170, cy: 118 },
  { cx: 82, cy: 130 },
];

const TREE_LEAVES: Array<[number, number, number, number, 'text' | 'growth', number]> = [
  [156, 60, -28, 0.92, 'text', 0.72],
  [163, 56, 12, 1.0, 'text', 0.78],
  [170, 62, 42, 0.85, 'growth', 0.72],
  [151, 78, -58, 0.82, 'growth', 0.68],
  [169, 78, 56, 0.84, 'text', 0.66],
  [136, 70, -18, 0.88, 'text', 0.72],
  [128, 76, -56, 0.94, 'text', 0.76],
  [118, 86, -84, 0.86, 'growth', 0.7],
  [110, 102, -46, 0.92, 'text', 0.72],
  [88, 104, -38, 0.9, 'text', 0.7],
  [78, 116, -72, 0.92, 'text', 0.72],
  [70, 130, -102, 0.86, 'growth', 0.66],
  [96, 128, -58, 0.82, 'growth', 0.66],
  [72, 148, -108, 0.88, 'text', 0.68],
  [108, 146, -158, 0.78, 'growth', 0.62],
  [96, 166, -116, 0.8, 'text', 0.62],
  [186, 68, 22, 0.88, 'text', 0.72],
  [196, 76, 58, 0.92, 'text', 0.76],
  [206, 86, 86, 0.86, 'growth', 0.7],
  [214, 100, 48, 0.9, 'text', 0.72],
  [232, 104, 38, 0.9, 'text', 0.7],
  [244, 118, 72, 0.92, 'text', 0.72],
  [252, 132, 102, 0.84, 'growth', 0.66],
  [250, 150, 108, 0.86, 'text', 0.68],
  [210, 148, 156, 0.76, 'growth', 0.62],
  [224, 168, 118, 0.78, 'text', 0.62],
];

const AMBIENT_ORBS: Array<[number, number, number]> = [
  [140, 82, 2.2],
  [204, 88, 2.4],
  [176, 100, 1.9],
  [98, 118, 2.2],
  [236, 132, 2.3],
  [136, 138, 2.0],
  [188, 146, 2.2],
  [160, 124, 2.0],
];

interface DesignSystemViewProps {
  onNavigate: (view: ViewId) => void;
}

export function DesignSystemView({ onNavigate }: DesignSystemViewProps) {
  const [activeTab, setActiveTab] = useState<DesignTab>('prototype');
  const [phoneScreen, setPhoneScreen] = useState<PhoneScreen>('today');
  const [phoneMode, setPhoneMode] = useState<'auto' | 'light' | 'dark'>('auto');
  const [entries, setEntries] = useState<SandboxEntry[]>(DEFAULT_ENTRIES);
  const [draftText, setDraftText] = useState('');
  const [draftType, setDraftType] = useState<GoodnessType>('diterima');
  const [allowReflection, setAllowReflection] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTreeId, setSelectedTreeId] = useState<string>(DEFAULT_ENTRIES[0].id);
  const [continueTarget, setContinueTarget] = useState<SandboxEntry | null>(null);
  const [continueText, setContinueText] = useState('');
  const [settings, setSettings] = useState({
    companionEnabled: true,
    contextEnabled: true,
    gentleReminder: false,
  });
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [simNav, setSimNav] = useState<PhoneScreen>('today');
  const [toast, setToast] = useState<string | null>(null);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  function copyText(text: string, label: string) {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).then(() => notify(label));
    } else {
      notify(label);
    }
  }

  const isPhoneDark =
    phoneMode === 'auto' ? phoneScreen === 'tree' || phoneScreen === 'me' : phoneMode === 'dark';

  const phonePalette: CSSProperties = isPhoneDark
    ? ({
        '--p-canvas': '#152822',
        '--p-surface': '#1E3A32',
        '--p-elevated': '#1A312A',
        '--p-text': '#F4F0E8',
        '--p-muted': '#A7B8AF',
        '--p-primary': '#D4A84F',
        '--p-primary-fg': '#152822',
        '--p-growth': '#7A9E8A',
        '--p-gold': '#E2BD6B',
        '--p-border': 'rgba(244, 240, 232, 0.12)',
      } as CSSProperties)
    : ({
        '--p-canvas': '#F4F0E8',
        '--p-surface': '#ECE7DD',
        '--p-elevated': '#FAF8F3',
        '--p-text': '#2C3330',
        '--p-muted': '#5B6B64',
        '--p-primary': '#1E3A32',
        '--p-primary-fg': '#F4F0E8',
        '--p-growth': '#5B7A69',
        '--p-gold': '#D4A84F',
        '--p-border': 'rgba(44, 51, 48, 0.10)',
      } as CSSProperties);

  const phoneHeaderTitle: Record<PhoneScreen, string> = {
    today: 'Selasa, 22 Des',
    journal: 'My Journal',
    tree: 'Goodness Tree',
    me: 'Me',
  };

  function handleSaveEntry() {
    const trimmed = draftText.trim();
    if (!trimmed) {
      notify('Tuliskan sedikit momen terlebih dahulu.');
      return;
    }
    const pos = EXTRA_DOT_POSITIONS[entries.length % EXTRA_DOT_POSITIONS.length];
    const willReflect = settings.companionEnabled && allowReflection;
    const next: SandboxEntry = {
      id: `e_${Date.now()}`,
      date: '22 Des',
      type: draftType,
      text: trimmed,
      reflection: willReflect ? REFLECTIONS_POOL[entries.length % REFLECTIONS_POOL.length] : null,
      continuations: [],
      dotPos: pos,
    };
    setEntries((prev) => [next, ...prev]);
    setSelectedTreeId(next.id);
    setDraftText('');
    notify('Catatan tersimpan di sandbox lokal.');
  }

  function handleAddContinuation() {
    if (!continueTarget) return;
    const trimmed = continueText.trim();
    if (!trimmed) return;
    setEntries((prev) =>
      prev.map((e) =>
        e.id === continueTarget.id ? { ...e, continuations: [...e.continuations, trimmed] } : e
      )
    );
    setContinueTarget(null);
    setContinueText('');
    notify('Lanjutan catatan ditambahkan.');
  }

  function handleExportSandboxJson() {
    const payload = JSON.stringify(
      { product: 'amanharini', exportedAt: new Date().toISOString(), entries },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'amanharini_sandbox_catatan.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('Arsip sandbox diekspor ke JSON.');
  }

  const headerMarkSvg = buildLogomarkSvg({
    bg: null,
    ink: isPhoneDark ? '#F4F0E8' : '#1E3A32',
    gold: isPhoneDark ? '#E2BD6B' : '#D4A84F',
    pad: 12,
    size: 28,
    title: 'amanharini',
  });

  const filteredEntries = entries.filter((e) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      e.text.toLowerCase().includes(q) ||
      (e.reflection && e.reflection.toLowerCase().includes(q)) ||
      e.continuations.some((c) => c.toLowerCase().includes(q))
    );
  });

  const selectedTreeEntry = entries.find((e) => e.id === selectedTreeId) ?? entries[0];
  const ogSvg = buildOgSvg();
  const favSvg = buildLogomarkSvg({
    bg: '#1E3A32',
    ink: '#F4F0E8',
    gold: '#D4A84F',
    pad: 34,
    size: 64,
    title: 'amanharini favicon',
  });
  const storeIconDark = buildLogomarkSvg({
    bg: '#1E3A32',
    ink: '#F4F0E8',
    gold: '#D4A84F',
    pad: 52,
    size: 1024,
    title: 'amanharini app icon',
  });
  const storeIconLight = buildLogomarkSvg({
    bg: '#F4F0E8',
    ink: '#1E3A32',
    gold: '#D4A84F',
    pad: 52,
    size: 512,
    title: 'amanharini app icon light',
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Alignment Notice */}
      <div className="bg-white border border-[#E3E8DF] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#EDF3EE] text-[#244536]">
              <ShieldCheck className="w-3.5 h-3.5" />
              AMANHARINI Design System v1.0
            </span>
            <span className="text-xs text-[#5A635C]">Modern Organic Minimalism Â· Env A Reference</span>
          </div>
          <h2 className="text-lg font-semibold text-[#2D332E]">
            Rujukan Visual, Prototipe &amp; Brand Assets Resmi
          </h2>
          <p className="text-xs text-[#5A635C] max-w-2xl">
            Acuan tunggal bagi tim pengembang aplikasi konsumen (Env A) dan AI Workforce (Env B/C). Prototipe di bawah menggunakan{' '}
            <strong>data simulasi terisolasi</strong> (tanpa akses ke data jurnal pengguna asli).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('knowledge')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#E3E8DF] bg-[#FAF9F5] text-[#244536] hover:bg-[#F2F0E8] transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Lihat KB-02-002 di Knowledge Center
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#ECE7DD]/70 border border-[#E3E8DF]">
        {(
          [
            { id: 'prototype', label: 'Prototipe Interaktif (Env A)' },
            { id: 'system', label: 'Design System & Brand Assets' },
            { id: 'tokens', label: 'Token CSS & Tailwind' },
          ] as Array<{ id: DesignTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#1E3A32] text-[#F4F0E8] shadow-xs'
                : 'text-[#5B6B64] hover:text-[#2C3330]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* =========================================================
          TAB 1: PROTOTIPE INTERAKTIF (ENV A SANDBOX)
      ========================================================== */}
      {activeTab === 'prototype' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E3E8DF] rounded-2xl p-5 space-y-3">
              <div className="text-[11px] uppercase tracking-wider font-medium text-[#5A635C]">
                Prinsip Utama Pengalaman
              </div>
              <h3 className="font-serif text-2xl text-[#2D332E] leading-snug">
                Ruang pribadi untuk menyadari kebaikan.
              </h3>
              <p className="text-xs text-[#5A635C] leading-relaxed">
                Uji langsung alur inti <strong>amanharini</strong>: simpan momen di <strong>Today</strong>, lanjutkan catatan di <strong>My Journal</strong>, sentuh titik cahaya di <strong>Goodness Tree</strong>, dan kelola privasi di <strong>Me</strong>.
              </p>
            </div>

            <div className="bg-white border border-[#E3E8DF] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider font-medium text-[#5A635C]">
                  Loncat ke Layar
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPhoneMode((m) => (m === 'auto' ? 'light' : m === 'light' ? 'dark' : 'auto'))
                  }
                  className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-[#E3E8DF] bg-[#FAF9F5] text-[#2D332E] cursor-pointer"
                >
                  {isPhoneDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
                  Mode: {phoneMode === 'auto' ? 'Otomatis' : phoneMode === 'light' ? 'Terang' : 'Gelap'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'today', title: 'Today', desc: 'Tulis & refleksi' },
                    { id: 'journal', title: 'My Journal', desc: 'Arsip & lanjutan' },
                    { id: 'tree', title: 'Goodness Tree', desc: 'Simbol perjalanan' },
                    { id: 'me', title: 'Me', desc: 'Privasi & data' },
                  ] as Array<{ id: PhoneScreen; title: string; desc: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPhoneScreen(item.id);
                      setContinueTarget(null);
                    }}
                    className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                      phoneScreen === item.id
                        ? 'border-[#D4A84F] bg-[#FAF8F3]'
                        : 'border-[#E3E8DF] bg-white hover:bg-[#FAF9F5]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#2D332E]">{item.title}</div>
                    <div className="text-[11px] text-[#5A635C]">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pl-4 border-l-2 border-[#D4A84F] space-y-1.5">
              <p className="font-serif italic text-base text-[#2D332E]">
                â€œThe interface should disappear; the experience should remain.â€
              </p>
              <p className="text-xs text-[#5A635C]">
                Tanpa skor kebaikan, tanpa streak yang memicu rasa bersalah, dan tanpa pohon layu saat pengguna beristirahat.
              </p>
            </div>
          </div>

          {/* Right Interactive Phone Frame */}
          <div className="lg:col-span-7 flex justify-center">
            <div
              style={phonePalette}
              className="w-full max-w-[390px] h-[740px] rounded-[42px] border-[8px] border-[#1C2421] bg-[var(--p-canvas)] text-[var(--p-text)] shadow-2xl overflow-hidden flex flex-col relative transition-colors duration-300"
            >
              {/* Status Bar */}
              <div className="px-7 pt-4 pb-2 flex items-center justify-between text-[11px] font-medium opacity-80 shrink-0">
                <span>09:41</span>
                <div className="w-24 h-5 rounded-full bg-black/90 mx-auto" />
                <span>5G</span>
              </div>

              {/* Screen Header */}
              <div
                className="px-6 pt-2 pb-3 flex items-center justify-between shrink-0 border-b"
                style={{ borderColor: 'var(--p-border)' }}
              >
                <div
                  className="w-7 h-7 shrink-0 [&>svg]:w-full [&>svg]:h-full"
                  dangerouslySetInnerHTML={{ __html: headerMarkSvg }}
                />
                <span className="text-sm font-medium tracking-wide">{phoneHeaderTitle[phoneScreen]}</span>
                <button
                  type="button"
                  onClick={() => notify('Private by Default Â· Data hanya milikmu.')}
                  aria-label="Status privasi"
                  className="p-1.5 rounded-full opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                </button>
              </div>

              {/* Dynamic Screen Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                {phoneScreen === 'today' && (
                  <div className="space-y-6">
                    <div className="text-center pt-1 space-y-1">
                      <h3 className="font-serif text-[32px] leading-[1.1] font-medium">
                        Ruang hening
                        <br />
                        untuk hari ini.
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--p-muted)' }}>
                        A little good, every day.
                      </p>
                    </div>

                    <div
                      className="rounded-3xl p-4 space-y-3 border"
                      style={{ backgroundColor: 'var(--p-surface)', borderColor: 'var(--p-border)' }}
                    >
                      <textarea
                        rows={3}
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                        placeholder="Ada momen kecil apa yang ingin kamu simpan?"
                        className="w-full bg-transparent resize-none outline-none text-sm leading-relaxed placeholder:opacity-60"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { id: 'diterima', label: 'Diterima' },
                            { id: 'dilakukan', label: 'Dilakukan' },
                            { id: 'disaksikan', label: 'Disaksikan' },
                            { id: 'disadari', label: 'Disadari' },
                          ] as Array<{ id: GoodnessType; label: string }>
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setDraftType(t.id)}
                            className="px-2.5 py-1 rounded-full text-[11px] border transition-colors cursor-pointer"
                            style={{
                              borderColor: draftType === t.id ? 'var(--p-primary)' : 'var(--p-border)',
                              backgroundColor: draftType === t.id ? 'var(--p-primary)' : 'transparent',
                              color: draftType === t.id ? 'var(--p-primary-fg)' : 'var(--p-muted)',
                            }}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                      <div
                        className="pt-2.5 border-t flex items-center justify-between gap-2"
                        style={{ borderColor: 'var(--p-border)' }}
                      >
                        <label
                          className="flex items-center gap-2 text-[11px] cursor-pointer select-none"
                          style={{ color: 'var(--p-muted)' }}
                        >
                          <input
                            type="checkbox"
                            checked={allowReflection && settings.companionEnabled}
                            disabled={!settings.companionEnabled}
                            onChange={(e) => setAllowReflection(e.target.checked)}
                            className="accent-[#5B7A69]"
                          />
                          <span>
                            {settings.companionEnabled ? 'Minta refleksi lembut' : 'AI dinonaktifkan di Me'}
                          </span>
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => notify('Simulasi input suara (Voice-to-Text) siap di Env A.')}
                            aria-label="Rekam suara"
                            title="Input suara terpisah"
                            className="p-2 rounded-full border transition-opacity hover:opacity-80 cursor-pointer"
                            style={{ borderColor: 'var(--p-border)', color: 'var(--p-text)' }}
                          >
                            <div
                              className="w-4 h-4 [&>svg]:w-full [&>svg]:h-full"
                              dangerouslySetInnerHTML={{
                                __html: buildNavIconSvg(
                                  NAV_ICON_SPECS.find((s) => s.id === 'voice')!,
                                  { active: false, ink: isPhoneDark ? '#F4F0E8' : '#1E3A32' }
                                ),
                              }}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveEntry}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium cursor-pointer"
                            style={{ backgroundColor: 'var(--p-primary)', color: 'var(--p-primary-fg)' }}
                          >
                            <Check className="w-3.5 h-3.5" />
                            Simpan
                          </button>
                        </div>
                      </div>
                    </div>

                    {entries[0] && (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--p-muted)' }}>
                          <span>Catatan terakhir Â· {entries[0].date}</span>
                          <span className="capitalize">{entries[0].type}</span>
                        </div>
                        <p className="text-[14.5px] leading-relaxed">{entries[0].text}</p>
                        {entries[0].reflection ? (
                          <div
                            className="pl-3.5 flex items-start justify-between gap-2"
                            style={{ borderLeft: '2px solid var(--p-growth)' }}
                          >
                            <p className="font-serif italic text-[18px] leading-snug opacity-90">
                              {entries[0].reflection}
                            </p>
                            <span
                              className="w-2 h-2 rounded-full shrink-0 mt-2"
                              style={{ backgroundColor: 'var(--p-gold)' }}
                            />
                          </div>
                        ) : (
                          <p className="text-[11px] italic" style={{ color: 'var(--p-muted)' }}>
                            Disimpan dalam hening tanpa tanggapan AI.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {phoneScreen === 'journal' && (
                  <div className="space-y-4">
                    <div className="relative">
                      <Search
                        className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                        style={{ color: 'var(--p-muted)' }}
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari momen atau kata..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-full text-sm outline-none border"
                        style={{
                          backgroundColor: 'var(--p-surface)',
                          borderColor: 'var(--p-border)',
                          color: 'var(--p-text)',
                        }}
                      />
                    </div>

                    <div className="text-[11px] uppercase tracking-widest" style={{ color: 'var(--p-muted)' }}>
                      Desember 2026
                    </div>

                    <div className="space-y-3">
                      {filteredEntries.map((e) => (
                        <article
                          key={e.id}
                          className="rounded-2xl p-4 space-y-2.5 border"
                          style={{ backgroundColor: 'var(--p-surface)', borderColor: 'var(--p-border)' }}
                        >
                          <div
                            className="flex items-center justify-between text-xs"
                            style={{ color: 'var(--p-muted)' }}
                          >
                            <span>{e.date}</span>
                            <span className="capitalize flex items-center gap-1.5">
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: 'var(--p-gold)' }}
                              />
                              {e.type}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed">{e.text}</p>
                          {e.continuations.length > 0 && (
                            <div
                              className="space-y-1 pl-3 border-l"
                              style={{ borderColor: 'var(--p-border)', color: 'var(--p-muted)' }}
                            >
                              {e.continuations.map((c, idx) => (
                                <p key={idx} className="text-xs leading-relaxed">
                                  {c}
                                </p>
                              ))}
                            </div>
                          )}
                          {e.reflection && (
                            <div className="pl-3.5" style={{ borderLeft: '2px solid var(--p-growth)' }}>
                              <p className="font-serif italic text-[17px] leading-snug opacity-90">
                                {e.reflection}
                              </p>
                            </div>
                          )}
                          <div className="pt-1 flex items-center justify-between">
                            <span className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                              {e.continuations.length > 0
                                ? `Dilanjutkan Â· ${e.continuations.length} catatan`
                                : 'Catatan tunggal'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setContinueTarget(e);
                                setContinueText('');
                              }}
                              className="text-[11px] font-medium px-2.5 py-1 rounded-full border cursor-pointer"
                              style={{ borderColor: 'var(--p-border)' }}
                            >
                              + Lanjutkan
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {phoneScreen === 'tree' && (
                  <div className="flex flex-col items-center space-y-4">
                    <div className="w-full max-w-[270px] aspect-square">
                      <svg viewBox="0 0 320 296" className="w-full h-full" aria-label="Ilustrasi Goodness Tree">
                        <circle
                          cx="160"
                          cy="134"
                          r="106"
                          fill="none"
                          stroke="var(--p-growth)"
                          strokeWidth="0.7"
                          opacity="0.32"
                        />
                        {/* Roots */}
                        <g fill="none" strokeLinecap="round">
                          <path d="M150 226 C140 242, 118 248, 86 250" stroke="var(--p-text)" strokeWidth="1.35" opacity="0.78" />
                          <path d="M148 232 C132 248, 114 256, 98 260" stroke="var(--p-growth)" strokeWidth="1.05" opacity="0.68" />
                          <path d="M170 226 C182 242, 204 248, 236 250" stroke="var(--p-text)" strokeWidth="1.35" opacity="0.78" />
                          <path d="M172 232 C188 248, 206 256, 222 260" stroke="var(--p-growth)" strokeWidth="1.05" opacity="0.68" />
                        </g>
                        {/* Trunk & Branches */}
                        <g fill="none" strokeLinecap="round">
                          <path d="M150 226 C152 204, 148 184, 142 168" stroke="var(--p-text)" strokeWidth="1.5" opacity="0.84" />
                          <path d="M170 226 C168 204, 172 184, 178 168" stroke="var(--p-text)" strokeWidth="1.5" opacity="0.84" />
                          <path d="M160 152 C156 126, 158 98, 162 66" stroke="var(--p-text)" strokeWidth="1.35" opacity="0.82" />
                          <path d="M152 162 C136 138, 126 112, 118 88" stroke="var(--p-text)" strokeWidth="1.3" opacity="0.82" />
                          <path d="M144 172 C122 154, 100 144, 74 148" stroke="var(--p-text)" strokeWidth="1.3" opacity="0.82" />
                          <path d="M168 162 C184 138, 194 112, 202 88" stroke="var(--p-text)" strokeWidth="1.3" opacity="0.82" />
                          <path d="M176 172 C198 154, 220 144, 246 148" stroke="var(--p-text)" strokeWidth="1.3" opacity="0.82" />
                        </g>
                        {/* Leaves */}
                        {TREE_LEAVES.map(([x, y, ang, sc, col, op], idx) => (
                          <g
                            key={idx}
                            transform={`translate(${x} ${y}) rotate(${ang}) scale(${sc})`}
                            opacity={op}
                          >
                            <path
                              d="M0 0 C-7 -5, -13 -12, 0 -22 C13 -12, 7 -5, 0 0 Z"
                              fill="none"
                              stroke={col === 'text' ? 'var(--p-text)' : 'var(--p-growth)'}
                              strokeWidth="1.05"
                            />
                          </g>
                        ))}
                        {/* Ambient orbs */}
                        {AMBIENT_ORBS.map(([cx, cy, r], idx) => (
                          <circle key={idx} cx={cx} cy={cy} r={r} fill="var(--p-gold)" opacity="0.7" />
                        ))}
                        {/* Accessible interactive entry dots */}
                        {entries.map((e) => {
                          const active = selectedTreeEntry?.id === e.id;
                          return (
                            <g
                              key={e.id}
                              role="button"
                              tabIndex={0}
                              aria-label={`Lihat momen ${e.date}: ${e.text}`}
                              onClick={() => setSelectedTreeId(e.id)}
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter' || ev.key === ' ') {
                                  ev.preventDefault();
                                  setSelectedTreeId(e.id);
                                }
                              }}
                              className="cursor-pointer outline-none"
                            >
                              <circle
                                cx={e.dotPos.cx}
                                cy={e.dotPos.cy}
                                r={active ? 13 : 9}
                                fill="var(--p-gold)"
                                opacity={active ? 0.28 : 0.14}
                              />
                              <circle
                                cx={e.dotPos.cx}
                                cy={e.dotPos.cy}
                                r={active ? 5 : 3.8}
                                fill="var(--p-gold)"
                              />
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    <div className="text-center space-y-1 px-2">
                      <p className="font-serif italic text-[20px] leading-snug">
                        Setiap hal kecil yang kamu perhatikan punya tempatnya.
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                        Jejak perjalanan simbolis. Ketuk atau fokuskan titik cahaya untuk mengenang.
                      </p>
                    </div>

                    {selectedTreeEntry && (
                      <div
                        className="w-full rounded-2xl p-3.5 border space-y-1.5"
                        style={{ backgroundColor: 'var(--p-surface)', borderColor: 'var(--p-border)' }}
                      >
                        <div
                          className="flex items-center justify-between text-[11px]"
                          style={{ color: 'var(--p-muted)' }}
                        >
                          <span className="flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: 'var(--p-gold)' }}
                            />
                            {selectedTreeEntry.date}
                          </span>
                          <span className="capitalize">{selectedTreeEntry.type}</span>
                        </div>
                        <p className="text-xs leading-relaxed">{selectedTreeEntry.text}</p>
                      </div>
                    )}
                  </div>
                )}

                {phoneScreen === 'me' && (
                  <div className="space-y-5">
                    <div className="text-center pt-1 space-y-1">
                      <h3 className="font-serif text-[30px] font-medium">Ruang Pribadimu</h3>
                      <p className="text-xs" style={{ color: 'var(--p-muted)' }}>
                        Semua catatan bersifat privat secara default.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[11px] uppercase tracking-wider px-1" style={{ color: 'var(--p-muted)' }}>
                        Privasi &amp; Kendali
                      </div>
                      <div
                        className="rounded-2xl border divide-y overflow-hidden"
                        style={{ backgroundColor: 'var(--p-surface)', borderColor: 'var(--p-border)' }}
                      >
                        {(
                          [
                            {
                              key: 'companionEnabled',
                              title: 'Akses Thoughtful Companion',
                              desc: 'Izinkan AI menawarkan refleksi lembut',
                            },
                            {
                              key: 'contextEnabled',
                              title: 'Konteks Riwayat Catatan',
                              desc: 'Hubungkan dengan catatan sebelumnya',
                            },
                            {
                              key: 'gentleReminder',
                              title: 'Pengingat Lembut',
                              desc: 'Opsional, tanpa rasa bersalah',
                            },
                          ] as Array<{ key: keyof typeof settings; title: string; desc: string }>
                        ).map((item) => {
                          const checked = settings[item.key];
                          return (
                            <div
                              key={item.key}
                              className="px-4 py-3 flex items-center justify-between gap-3"
                              style={{ borderColor: 'var(--p-border)' }}
                            >
                              <div>
                                <div className="text-xs font-medium">{item.title}</div>
                                <div className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                                  {item.desc}
                                </div>
                              </div>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={checked}
                                onClick={() => {
                                  setSettings((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
                                  notify(`${item.title} ${!checked ? 'diaktifkan' : 'dinonaktifkan'}.`);
                                }}
                                className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0"
                                style={{
                                  backgroundColor: checked ? 'var(--p-gold)' : 'rgba(122,158,138,0.28)',
                                }}
                              >
                                <div
                                  className={`w-5 h-5 rounded-full bg-[#FAF8F3] transition-transform ${
                                    checked ? 'translate-x-5' : 'translate-x-0'
                                  }`}
                                />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[11px] uppercase tracking-wider px-1" style={{ color: 'var(--p-muted)' }}>
                        Data Milikmu (Pasal 15.2)
                      </div>
                      <div
                        className="rounded-2xl border divide-y overflow-hidden"
                        style={{ backgroundColor: 'var(--p-surface)', borderColor: 'var(--p-border)' }}
                      >
                        <button
                          type="button"
                          onClick={handleExportSandboxJson}
                          className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-medium cursor-pointer"
                        >
                          <span>Ekspor Semua Catatan (JSON)</span>
                          <span style={{ color: 'var(--p-muted)' }}>â€º</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEntries(DEFAULT_ENTRIES);
                            setSelectedTreeId(DEFAULT_ENTRIES[0].id);
                            notify('Data sandbox dikembalikan ke contoh awal.');
                          }}
                          className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-medium cursor-pointer"
                          style={{ borderColor: 'var(--p-border)' }}
                        >
                          <span>Reset Data Sandbox Demo</span>
                          <span style={{ color: 'var(--p-muted)' }}>â€º</span>
                        </button>
                      </div>
                      <p className="text-[10px] px-1 leading-relaxed" style={{ color: 'var(--p-muted)' }}>
                        Catatan kontrak Env A: implementasi produksi wajib menyediakan kontrol Edit &amp; Hapus catatan permanen.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Signature Bottom Navigation Bar */}
              <nav
                className="px-4 py-2.5 border-t flex items-center justify-around shrink-0"
                style={{ borderColor: 'var(--p-border)', backgroundColor: 'var(--p-canvas)' }}
                aria-label="Navigasi prototipe Env A"
              >
                {NAV_ICON_SPECS.filter((s): s is typeof s & { id: PhoneScreen } =>
                  s.id === 'today' || s.id === 'journal' || s.id === 'tree' || s.id === 'me'
                ).map((spec) => {
                  const isActive = phoneScreen === spec.id;
                  const ink = isActive ? 'var(--p-text)' : 'var(--p-muted)';
                  const svg = buildNavIconSvg(spec, {
                    active: isActive,
                    ink: isPhoneDark ? (isActive ? '#F4F0E8' : '#A7B8AF') : isActive ? '#1E3A32' : '#5B6B64',
                    gold: isPhoneDark ? '#E2BD6B' : '#D4A84F',
                  });
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => {
                        setPhoneScreen(spec.id);
                        setContinueTarget(null);
                      }}
                      className="flex flex-col items-center gap-1 px-4 py-1 cursor-pointer transition-opacity"
                      style={{ opacity: isActive ? 1 : 0.72, color: ink }}
                    >
                      <div
                        className="w-5 h-5 [&>svg]:w-full [&>svg]:h-full"
                        dangerouslySetInnerHTML={{ __html: svg }}
                      />
                      <span className="text-[10px] font-medium tracking-wide">{spec.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Continuation Modal */}
              {continueTarget && (
                <div className="absolute inset-0 z-20 flex items-end justify-center p-4 bg-black/55 backdrop-blur-xs">
                  <div
                    className="w-full rounded-3xl p-5 space-y-3 border"
                    style={{
                      backgroundColor: 'var(--p-canvas)',
                      borderColor: 'var(--p-border)',
                      color: 'var(--p-text)',
                    }}
                  >
                    <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
                      Lanjutkan catatan Â· {continueTarget.date}
                    </div>
                    <p className="text-xs line-clamp-2">â€œ{continueTarget.text}â€</p>
                    <textarea
                      rows={3}
                      value={continueText}
                      onChange={(e) => setContinueText(e.target.value)}
                      placeholder="Tambahkan pemikiran baru yang tumbuh dari pengalaman ini..."
                      className="w-full p-3 rounded-2xl text-xs outline-none resize-none border"
                      style={{
                        backgroundColor: 'var(--p-surface)',
                        borderColor: 'var(--p-border)',
                        color: 'var(--p-text)',
                      }}
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setContinueTarget(null)}
                        className="px-3 py-1.5 rounded-full text-xs cursor-pointer"
                        style={{ color: 'var(--p-muted)' }}
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleAddContinuation}
                        className="px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                        style={{ backgroundColor: 'var(--p-primary)', color: 'var(--p-primary-fg)' }}
                      >
                        Simpan lanjutan
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          TAB 2: DESIGN SYSTEM & BRAND ASSETS
      ========================================================== */}
      {activeTab === 'system' && (
        <div className="space-y-10">
          {/* Header & Safe-Zone Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#2D332E]">
                1. Identitas Logo &amp; Varian Aset Resmi
              </h3>
              <p className="text-xs text-[#5A635C]">
                Seluruh varian vektor diselaraskan ke palet Modern Organic Minimalism dan siap diunduh sebagai SVG/PNG.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSafeZone((v) => !v)}
              className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E3E8DF] bg-white text-[#2D332E] cursor-pointer"
            >
              Safe-Zone Overlay: {showSafeZone ? 'Aktif' : 'Mati'}
            </button>
          </div>

          {/* Logomark Grid */}
          <AssetGroup title="Logomark / Icon Only (1:1)" items={LOGOMARK_ASSETS} showSafeZone={showSafeZone} heightClass="h-44" onNotify={notify} />

          {/* Stacked Lockup Grid */}
          <AssetGroup title="Stacked Lockup (Splash Screen, Cover, Poster)" items={STACKED_ASSETS} showSafeZone={showSafeZone} heightClass="h-52" onNotify={notify} />

          {/* Horizontal & Wordmark Grid */}
          <AssetGroup title="Horizontal Lockup & Wordmark Only" items={HORIZONTAL_ASSETS} showSafeZone={showSafeZone} heightClass="h-32" onNotify={notify} />

          {/* Favicon, App Icon & OG Image */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white border border-[#E3E8DF] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#2D332E]">Favicon &amp; Tab Browser</span>
                <span className="text-[11px] font-mono text-[#5A635C]">16 Â· 32 Â· 48 Â· 180px</span>
              </div>
              <div className="flex items-end gap-6 p-4 rounded-xl bg-[#FAF9F5] border border-[#E3E8DF]">
                {[16, 32, 48].map((sz) => (
                  <div key={sz} className="flex flex-col items-center gap-1.5">
                    <div
                      style={{ width: sz, height: sz }}
                      className="[&>svg]:w-full [&>svg]:h-full"
                      dangerouslySetInnerHTML={{ __html: favSvg }}
                    />
                    <span className="text-[10px] font-mono text-[#5A635C]">{sz}px</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    downloadSvgAsset(favSvg, 'amanharini-favicon');
                    notify('Mengunduh amanharini-favicon.svg');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[#E3E8DF] bg-[#FAF9F5] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh favicon.svg
                </button>
                <button
                  type="button"
                  onClick={() => exportPngAsset(storeIconDark, 180, 180, 'apple-touch-icon', () => notify('Ekspor PNG 180Ã—180 selesai'))}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#1E3A32] text-[#F4F0E8] cursor-pointer"
                >
                  Ekspor PNG 180Ã—180
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E3E8DF] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#2D332E]">Mobile App Icon &amp; Adaptive Maskable</span>
                <span className="text-[11px] font-mono text-[#5A635C]">512px Â· 1024px</span>
              </div>
              <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-[#FAF9F5] border border-[#E3E8DF]">
                {[
                  { label: 'iOS Squircle', cls: 'rounded-[22%]', svg: storeIconDark },
                  { label: 'Android Circle', cls: 'rounded-full', svg: storeIconDark },
                  { label: 'Light Variant', cls: 'rounded-[22%] border border-[#E3E8DF]', svg: storeIconLight },
                ].map((ic) => (
                  <div key={ic.label} className="flex flex-col items-center gap-2">
                    <div className={`w-16 h-16 overflow-hidden shadow-sm relative ${ic.cls}`}>
                      <div className="w-full h-full [&>svg]:w-full [&>svg]:h-full" dangerouslySetInnerHTML={{ __html: ic.svg }} />
                      {showSafeZone && (
                        <div className="absolute inset-[10%] border border-dashed border-[#D4A84F] rounded-full pointer-events-none" />
                      )}
                    </div>
                    <span className="text-[11px] text-[#5A635C]">{ic.label}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => exportPngAsset(storeIconDark, 512, 512, 'amanharini-icon', () => notify('Ekspor PNG 512Ã—512 selesai'))}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E3E8DF] bg-[#FAF9F5] cursor-pointer"
                >
                  Ekspor PNG 512Ã—512
                </button>
                <button
                  type="button"
                  onClick={() => exportPngAsset(storeIconDark, 1024, 1024, 'amanharini-app-store', () => notify('Ekspor PNG 1024Ã—1024 selesai'))}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#1E3A32] text-[#F4F0E8] cursor-pointer"
                >
                  Ekspor App Store PNG 1024Ã—1024
                </button>
              </div>
            </div>
          </div>

          {/* OG Image */}
          <div className="bg-white border border-[#E3E8DF] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-[#2D332E]">Open Graph (OG) Image &amp; Banner Publik (1200Ã—630)</h4>
                <p className="text-xs text-[#5A635C]">
                  Tagline: <em>A little good, every day.</em> Â· Ethos: <em>Rooted in love Â· Built on trust Â· Growing through reflection</em>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    downloadSvgAsset(ogSvg, 'amanharini-og-image');
                    notify('Mengunduh amanharini-og-image.svg');
                  }}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E3E8DF] bg-[#FAF9F5] cursor-pointer"
                >
                  Unduh SVG
                </button>
                <button
                  type="button"
                  onClick={() => exportPngAsset(ogSvg, 1200, 630, 'amanharini-og-image', () => notify('Ekspor PNG 1200Ã—630 selesai'))}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#1E3A32] text-[#F4F0E8] cursor-pointer"
                >
                  Ekspor PNG 1200Ã—630
                </button>
              </div>
            </div>
            <div
              className="rounded-xl overflow-hidden border border-[#E3E8DF] [&>svg]:w-full [&>svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: ogSvg }}
            />
          </div>

          {/* Signature Navigation Icons */}
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D332E]">
                2. Signature App Icons (24Ã—24 Â· Khas amanharini)
              </h3>
              <p className="text-xs text-[#5A635C]">
                4 Ikon Navigasi Utama (Today, Journal, Tree, Me) + 2 Ikon Aksi Khas (Reflect / Companion &amp; Voice) dengan state Default dan Active (Quiet Gold).
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {NAV_ICON_SPECS.map((spec) => (
                <div
                  key={spec.id}
                  className="bg-white border border-[#E3E8DF] rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="grid grid-cols-2">
                    <div className="p-4 flex flex-col items-center gap-2 bg-[#F4F0E8]">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-6 h-6 [&>svg]:w-full [&>svg]:h-full"
                          dangerouslySetInnerHTML={{
                            __html: buildNavIconSvg(spec, { active: false, ink: '#5B6B64' }),
                          }}
                        />
                        <div
                          className="w-6 h-6 [&>svg]:w-full [&>svg]:h-full"
                          dangerouslySetInnerHTML={{
                            __html: buildNavIconSvg(spec, { active: true, ink: '#1E3A32', gold: '#D4A84F' }),
                          }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-[#5B6B64]">Light</span>
                    </div>
                    <div className="p-4 flex flex-col items-center gap-2 bg-[#152822]">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-6 h-6 [&>svg]:w-full [&>svg]:h-full"
                          dangerouslySetInnerHTML={{
                            __html: buildNavIconSvg(spec, { active: false, ink: '#A7B8AF' }),
                          }}
                        />
                        <div
                          className="w-6 h-6 [&>svg]:w-full [&>svg]:h-full"
                          dangerouslySetInnerHTML={{
                            __html: buildNavIconSvg(spec, { active: true, ink: '#F4F0E8', gold: '#E2BD6B' }),
                          }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-[#A7B8AF]">Dark</span>
                    </div>
                  </div>
                  <div className="p-4 space-y-3 border-t border-[#E3E8DF] flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-sm font-semibold text-[#2D332E]">{spec.label}</div>
                      <div className="text-[11px] text-[#5A635C]">{spec.meaning}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          downloadSvgAsset(
                            buildNavIconSvg(spec, { active: false, ink: '#1E3A32' }),
                            `amanharini-icon-${spec.id}-default`
                          );
                          notify(`Mengunduh ikon ${spec.label} (Default)`);
                        }}
                        className="px-2.5 py-1 rounded-full text-[11px] border border-[#E3E8DF] bg-[#FAF9F5] cursor-pointer"
                      >
                        SVG Default
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          downloadSvgAsset(
                            buildNavIconSvg(spec, { active: true, ink: '#1E3A32', gold: '#D4A84F' }),
                            `amanharini-icon-${spec.id}-active`
                          );
                          notify(`Mengunduh ikon ${spec.label} (Active)`);
                        }}
                        className="px-2.5 py-1 rounded-full text-[11px] bg-[#1E3A32] text-[#F4F0E8] cursor-pointer"
                      >
                        SVG Active
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Simulator Bottom Nav */}
            <div className="bg-white border border-[#E3E8DF] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: 'Simulasi Bottom Nav Â· Light', dark: false },
                { label: 'Simulasi Bottom Nav Â· Dark', dark: true },
              ].map((sim) => (
                <div
                  key={sim.label}
                  className="rounded-xl p-3 border"
                  style={{
                    backgroundColor: sim.dark ? '#152822' : '#F4F0E8',
                    borderColor: sim.dark ? 'rgba(244,240,232,0.12)' : 'rgba(44,51,48,0.12)',
                  }}
                >
                  <div
                    className="text-[10px] uppercase tracking-wider mb-2"
                    style={{ color: sim.dark ? '#A7B8AF' : '#5B6B64' }}
                  >
                    {sim.label}
                  </div>
                  <div className="flex items-center justify-around pt-1">
                    {NAV_ICON_SPECS.filter((s): s is typeof s & { id: PhoneScreen } =>
                      s.id === 'today' || s.id === 'journal' || s.id === 'tree' || s.id === 'me'
                    ).map((spec) => {
                      const active = simNav === spec.id;
                      const ink = sim.dark ? (active ? '#F4F0E8' : '#A7B8AF') : active ? '#1E3A32' : '#5B6B64';
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          onClick={() => setSimNav(spec.id)}
                          className="flex flex-col items-center gap-1 px-3 py-1 cursor-pointer"
                        >
                          <div
                            className="w-5 h-5 [&>svg]:w-full [&>svg]:h-full"
                            dangerouslySetInnerHTML={{
                              __html: buildNavIconSvg(spec, {
                                active,
                                ink,
                                gold: sim.dark ? '#E2BD6B' : '#D4A84F',
                              }),
                            }}
                          />
                          <span className="text-[10px]" style={{ color: ink, fontWeight: active ? 600 : 400 }}>
                            {spec.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Color Palette */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-[#2D332E]">3. Palet Warna Resmi (Klik untuk Salin HEX)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {DESIGN_SWATCHES.map((sw) => (
                <button
                  key={sw.name}
                  type="button"
                  onClick={() => copyText(sw.hex, `HEX ${sw.hex} disalin`)}
                  className="text-left rounded-2xl overflow-hidden border border-[#E3E8DF] bg-white hover:-translate-y-0.5 transition-transform cursor-pointer"
                >
                  <div
                    className="h-20 p-3 flex items-end justify-between"
                    style={{ backgroundColor: sw.hex, color: sw.lightText ? '#F4F0E8' : '#2C3330' }}
                  >
                    <span className="font-mono text-xs font-medium">{sw.hex}</span>
                    <span className="text-[10px] opacity-80">Salin</span>
                  </div>
                  <div className="p-3">
                    <div className="text-xs font-semibold text-[#2D332E]">{sw.name}</div>
                    <div className="text-[11px] font-mono text-[#5A635C] truncate">{sw.token}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Typography & Data Separation + Non-Negotiables */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E3E8DF] rounded-2xl p-5 space-y-2">
              <span className="inline-block text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FAF9F5] text-[#5A635C] border border-[#E3E8DF]">
                Original Entry
              </span>
              <p className="text-sm leading-relaxed text-[#2D332E]">
                â€œTadi sore rekan kerja mendengarkan ceritaku tanpa terburu-buru.â€
              </p>
              <p className="text-xs text-[#5A635C] pt-2 border-t border-[#E3E8DF]">
                <strong>Inter</strong> Â· 15â€“16px Â· Regular Â· Polos tanpa hiasan tambahan.
              </p>
            </div>
            <div className="bg-white border border-[#E3E8DF] rounded-2xl p-5 space-y-2">
              <span className="inline-block text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FAF9F5] text-[#5A635C] border border-[#E3E8DF]">
                AI Reflection
              </span>
              <div className="pl-3.5 border-l-2 border-[#5B7A69]">
                <p className="font-serif italic text-lg leading-snug text-[#2D332E]">
                  â€œDidengarkan dengan utuh sering kali jadi kebaikan yang paling terasa.â€
                </p>
              </div>
              <p className="text-xs text-[#5A635C] pt-2 border-t border-[#E3E8DF]">
                <strong>Cormorant Garamond</strong> Â· Italic Â· Garis vertikal 2px, bukan gelembung chat.
              </p>
            </div>
            <div className="bg-white border border-[#E3E8DF] rounded-2xl p-5 space-y-2">
              <span className="inline-block text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FAF9F5] text-[#5A635C] border border-[#E3E8DF]">
                Clear Space &amp; Non-Negotiables
              </span>
              <ul className="text-xs text-[#5A635C] space-y-1 leading-relaxed list-disc pl-4">
                <li>Clear space minimum logo: 25% lebar ikon.</li>
                <li>Lebar &lt; 120px wajib memakai Logomark 1:1.</li>
                <li>Tanpa skor, tanpa streak, tanpa pohon layu.</li>
                <li>Diam itu valid (AI tidak wajib merespons).</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          TAB 3: TOKEN CSS & TAILWIND
      ========================================================== */}
      {activeTab === 'tokens' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { title: 'globals.css', code: CSS_TOKENS_TEXT, msg: 'Token CSS disalin' },
            { title: 'tailwind.config.js', code: TW_CONFIG_TEXT, msg: 'Konfigurasi Tailwind disalin' },
          ].map((block) => (
            <div
              key={block.title}
              className="rounded-2xl border border-[#E3E8DF] overflow-hidden bg-[#152822] text-[#F4F0E8]"
            >
              <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-[#A7B8AF]">{block.title}</span>
                <button
                  type="button"
                  onClick={() => copyText(block.code, block.msg)}
                  className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[#D4A84F] text-[#152822] font-medium cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  Salin
                </button>
              </div>
              <pre className="p-5 text-xs leading-relaxed overflow-x-auto font-mono text-[#E6E2D8]">
                {block.code}
              </pre>
            </div>
          ))}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-full text-xs font-medium bg-[#1E3A32] text-[#F4F0E8] border border-[#D4A84F]/40 shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function AssetGroup({
  title,
  items,
  showSafeZone,
  heightClass,
  onNotify,
}: {
  title: string;
  items: BrandAssetItem[];
  showSafeZone: boolean;
  heightClass: string;
  onNotify: (msg: string) => void;
}) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-[#2D332E]">{title}</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl overflow-hidden border border-[#E3E8DF] bg-white flex flex-col"
          >
            <div className={`${heightClass} ${item.bgClass} p-5 flex items-center justify-center relative`}>
              <div
                className="w-full h-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:max-h-full [&>svg]:w-auto [&>svg]:h-auto"
                dangerouslySetInnerHTML={{ __html: item.svg }}
              />
              {showSafeZone && (
                <div className="absolute inset-4 border border-dashed border-[#D4A84F]/75 rounded-lg pointer-events-none" />
              )}
            </div>
            <div className="p-3.5 flex items-center justify-between gap-2 border-t border-[#E3E8DF]">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#2D332E] truncate">{item.name}</div>
                <div className="text-[11px] font-mono text-[#5A635C] truncate">{item.meta}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    downloadSvgAsset(item.svg, item.filename);
                    onNotify(`Mengunduh ${item.filename}.svg`);
                  }}
                  className="px-2.5 py-1 rounded-full text-[11px] border border-[#E3E8DF] bg-[#FAF9F5] cursor-pointer"
                >
                  SVG
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportPngAsset(item.svg, item.pngWidth, item.pngHeight, item.filename, () =>
                      onNotify(`Mengunduh ${item.filename}-${item.pngWidth}x${item.pngHeight}.png`)
                    )
                  }
                  className="px-2.5 py-1 rounded-full text-[11px] bg-[#1E3A32] text-[#F4F0E8] cursor-pointer"
                >
                  PNG
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

```

## 2. `src/shared/brandAssets.ts`

```ts
/**
 * AMANHARINI Design System v1.0 â€” Official Tokens, SVG Geometry & Brand Assets
 * Gaya visual: Modern Organic Minimalism (Human + Tree + Light)
 */

export interface BrandSwatch {
  name: string;
  token: string;
  hex: string;
  lightText: boolean;
}

export interface BrandAssetItem {
  id: string;
  name: string;
  meta: string;
  filename: string;
  bgClass: string;
  svg: string;
  pngWidth: number;
  pngHeight: number;
}

export interface SignatureNavIconSpec {
  id: 'today' | 'journal' | 'tree' | 'me' | 'reflect' | 'voice';
  label: string;
  meaning: string;
  renderPaths: (active: boolean, gold: string) => string;
}

export const DESIGN_SWATCHES: BrandSwatch[] = [
  { name: 'Night Pine', token: '--bg-canvas (Dark)', hex: '#152822', lightText: true },
  { name: 'Deep Pine', token: '--accent-primary', hex: '#1E3A32', lightText: true },
  { name: 'Moss Mist', token: '--accent-growth', hex: '#5B7A69', lightText: true },
  { name: 'Calm Moss', token: '--accent-growth (Dark)', hex: '#7A9E8A', lightText: true },
  { name: 'Quiet Gold', token: '--accent-light', hex: '#D4A84F', lightText: false },
  { name: 'Warm Dawn', token: '--accent-light (Dark)', hex: '#E2BD6B', lightText: false },
  { name: 'Parchment Cream', token: '--bg-canvas (Light)', hex: '#F4F0E8', lightText: false },
  { name: 'Soft Linen', token: '--bg-surface (Light)', hex: '#ECE7DD', lightText: false },
  { name: 'Slate Bark', token: '--text-primary', hex: '#2C3330', lightText: true },
  { name: 'Sage Slate', token: '--text-muted (Light)', hex: '#5B6B64', lightText: true },
  { name: 'Mist Leaf', token: '--text-muted (Dark)', hex: '#A7B8AF', lightText: false },
  { name: 'Off Paper', token: '--bg-elevated', hex: '#FAF8F3', lightText: false },
];

export const CSS_TOKENS_TEXT = `:root {
  /* Light Mode â€” Parchment Cream */
  --bg-canvas: #F4F0E8;
  --bg-surface: #ECE7DD;
  --bg-elevated: #FAF8F3;
  --text-primary: #2C3330;
  --text-muted: #5B6B64;
  --accent-primary: #1E3A32;
  --accent-growth: #5B7A69;
  --accent-light: #D4A84F;
  --border-subtle: rgba(44, 51, 48, 0.10);
}

.dark {
  /* Dark Mode â€” Night Pine */
  --bg-canvas: #152822;
  --bg-surface: #1E3A32;
  --bg-elevated: #1A312A;
  --text-primary: #F4F0E8;
  --text-muted: #A7B8AF;
  --accent-primary: #D4A84F;
  --accent-growth: #7A9E8A;
  --accent-light: #E2BD6B;
  --border-subtle: rgba(244, 240, 232, 0.10);
}

/* Typography Roles (Data Separation â€” Pasal 3.2 & 15.3) */
.entry-original { font-family: 'Inter', sans-serif; line-height: 1.65; }
.ai-reflection {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-style: italic;
  border-left: 2px solid var(--accent-growth);
  padding-left: 14px;
}
.ui-label { font-family: 'Plus Jakarta Sans', sans-serif; letter-spacing: 0.04em; }`;

export const TW_CONFIG_TEXT = `// tailwind.config.js â€” AMANHARINI Design System v1.0
export default {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pine: {
          night: '#152822',
          deep: '#1E3A32',
          elevated: '#1A312A',
        },
        parchment: {
          cream: '#F4F0E8',
          linen: '#ECE7DD',
          paper: '#FAF8F3',
        },
        moss: {
          mist: '#5B7A69',
          calm: '#7A9E8A',
        },
        gold: {
          quiet: '#D4A84F',
          dawn: '#E2BD6B',
        },
        slate: {
          bark: '#2C3330',
          sage: '#5B6B64',
          mist: '#A7B8AF',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
    },
  },
};`;

export function iconInnerSvg(ink: string, gold: string): string {
  return `<g id="amanharini-icon">
    <circle id="a-ring" cx="100.0" cy="100.0" r="93.0" fill="none" stroke="${ink}" stroke-width="14.0"/>
    <rect id="a-stem" x="186.0" y="6" width="14.0" height="188" fill="${ink}"/>
    <path id="organic-sprout" fill="${ink}" d="M 132 182 C 113 185 103 168 103 144 C 103 121 118 99 139 87 C 140.4 86.2 139.6 85.0 137.8 85.7 C 122 92 109 102 100 116 C 102 96 100 79 90 66 C 82 56 71 52 57 52 C 62 58 65 65 66 73 C 68 85 78 93 92 94 C 93.6 94 94.4 92.9 94.1 91.2 C 92 80 86 70 78 62 C 77.2 61.2 78.2 60.4 79.5 61.2 C 89 68 95 79 96 93 C 97 104 95 113 91 124 C 85 139 83 152 80 163 C 76 177 67 185 50 182 C 74 195 108 195 132 182 Z"/>
    <circle id="sun-dot" fill="${gold}" cx="129.02" cy="61.65" r="9.85"/>
  </g>`;
}

export function wordmarkInnerSvg(ink: string): string {
  return `<g id="wordmark">
    <circle cx="45.0" cy="301.5" r="18.5" fill="none" stroke="${ink}" stroke-width="5.0"/><line x1="63.5" y1="281.0" x2="63.5" y2="322.0" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/>
    <path d="M 88.5 281.0 L 88.5 322.0 M 88.5 297.2 A 13.7 13.7 0 0 1 115.9 297.2 L 115.9 322.0 M 115.9 297.2 A 13.7 13.7 0 0 1 143.3 297.2 L 143.3 322.0" fill="none" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/>
    <circle cx="183.5" cy="301.5" r="18.5" fill="none" stroke="${ink}" stroke-width="5.0"/><line x1="202.0" y1="281.0" x2="202.0" y2="322.0" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/>
    <path d="M 227.5 281.0 L 227.5 322.0 M 227.5 298.5 A 15.0 15.0 0 0 1 257.5 298.5 L 257.5 322.0" fill="none" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/>
    <path d="M 281.5 264.5 L 281.5 322.0 M 281.5 298.5 A 15.0 15.0 0 0 1 311.5 298.5 L 311.5 322.0" fill="none" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/>
    <circle cx="351.5" cy="301.5" r="18.5" fill="none" stroke="${ink}" stroke-width="5.0"/><line x1="370.0" y1="281.0" x2="370.0" y2="322.0" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/>
    <path d="M 393.0 281.0 L 393.0 322.0 M 393.0 298.5 A 15.0 15.0 0 0 1 412.5 283.8" fill="none" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/>
    <line x1="425.0" y1="281.0" x2="425.0" y2="322.0" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/><circle cx="425.0" cy="268.2" r="4.4" fill="${ink}"/>
    <path d="M 449.0 281.0 L 449.0 322.0 M 449.0 298.5 A 15.0 15.0 0 0 1 479.0 298.5 L 479.0 322.0" fill="none" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/>
    <line x1="502.5" y1="281.0" x2="502.5" y2="322.0" stroke="${ink}" stroke-width="5.0" stroke-linecap="butt"/><circle cx="502.5" cy="268.2" r="4.4" fill="${ink}"/>
  </g>`;
}

export function buildLogomarkSvg(opts: {
  bg?: string | null;
  ink?: string;
  gold?: string;
  pad?: number;
  size?: number;
  title?: string;
}): string {
  const { bg = null, ink = '#F4F0E8', gold = '#D4A84F', pad = 28, size = 256, title = 'amanharini mark' } = opts;
  const vb = 200 + pad * 2;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}" width="${size}" height="${size}" role="img" aria-label="${title}">
  <title>${title}</title>
  ${bg ? `<rect width="${vb}" height="${vb}" fill="${bg}"/>` : ''}
  <g transform="translate(${pad}, ${pad})">${iconInnerSvg(ink, gold)}</g>
</svg>`;
}

export function buildStackedSvg(opts: {
  bg?: string | null;
  ink?: string;
  gold?: string;
  title?: string;
}): string {
  const { bg = null, ink = '#F4F0E8', gold = '#D4A84F', title = 'amanharini stacked logo' } = opts;
  if (bg) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 467" width="650" height="467" role="img" aria-label="${title}">
  <title>${title}</title>
  <rect width="650" height="467" fill="${bg}"/>
  <g transform="translate(60, 60)">
    <g transform="translate(164.8, 25.0)">${iconInnerSvg(ink, gold)}</g>
    ${wordmarkInnerSvg(ink)}
  </g>
</svg>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 530 347" width="530" height="347" role="img" aria-label="${title}">
  <title>${title}</title>
  <g transform="translate(164.8, 25.0)">${iconInnerSvg(ink, gold)}</g>
  ${wordmarkInnerSvg(ink)}
</svg>`;
}

export function buildHorizontalSvg(opts: {
  bg?: string | null;
  ink?: string;
  gold?: string;
  title?: string;
}): string {
  const { bg = null, ink = '#F4F0E8', gold = '#D4A84F', title = 'amanharini horizontal logo' } = opts;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 138" width="700" height="138" role="img" aria-label="${title}">
  <title>${title}</title>
  ${bg ? `<rect width="700" height="138" fill="${bg}"/>` : ''}
  <g transform="translate(24, 24) scale(0.45)">${iconInnerSvg(ink, gold)}</g>
  <g transform="translate(115.6, -255.5) scale(1.1)">${wordmarkInnerSvg(ink)}</g>
</svg>`;
}

export function buildWordmarkSvg(opts: {
  bg?: string | null;
  ink?: string;
  title?: string;
}): string {
  const { bg = null, ink = '#1E3A32', title = 'amanharini wordmark' } = opts;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 523 98" width="523" height="98" role="img" aria-label="${title}">
  <title>${title}</title>
  ${bg ? `<rect width="523" height="98" fill="${bg}"/>` : ''}
  <g transform="translate(-4, -244.5)">${wordmarkInnerSvg(ink)}</g>
</svg>`;
}

export function buildOgSvg(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="amanharini Open Graph">
  <title>amanharini â€” A little good, every day.</title>
  <defs>
    <radialGradient id="ogGlow" cx="50%" cy="38%" r="55%">
      <stop offset="0%" stop-color="#1E3A32" stop-opacity="1"/>
      <stop offset="100%" stop-color="#152822" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#ogGlow)"/>
  <circle cx="600" cy="240" r="240" fill="none" stroke="#5B7A69" stroke-width="1" opacity="0.25"/>
  <g transform="translate(335, 92)">
    <g transform="translate(164.8, 25.0)">${iconInnerSvg('#F4F0E8', '#D4A84F')}</g>
    ${wordmarkInnerSvg('#F4F0E8')}
  </g>
  <text x="600" y="490" text-anchor="middle" fill="#F4F0E8" font-family="Georgia, serif" font-style="italic" font-size="28" letter-spacing="0.5" opacity="0.92">A little good, every day.</text>
  <text x="600" y="538" text-anchor="middle" fill="#D4A84F" font-family="sans-serif" font-size="14.5" letter-spacing="2.8" opacity="0.9">ROOTED IN LOVE Â· BUILT ON TRUST Â· GROWING THROUGH REFLECTION</text>
</svg>`;
}

export const LOGOMARK_ASSETS: BrandAssetItem[] = [
  {
    id: 'mark-dark',
    name: 'Logomark Â· On-Dark',
    meta: '1:1 Â· #1E3A32 + #F4F0E8 + #D4A84F',
    filename: 'amanharini-mark-dark',
    bgClass: 'bg-[#1E3A32]',
    pngWidth: 512,
    pngHeight: 512,
    svg: buildLogomarkSvg({ bg: '#1E3A32', ink: '#F4F0E8', gold: '#D4A84F', pad: 44, size: 512, title: 'amanharini mark dark' }),
  },
  {
    id: 'mark-light',
    name: 'Logomark Â· On-Light',
    meta: '1:1 Â· #F4F0E8 + #1E3A32 + #D4A84F',
    filename: 'amanharini-mark-light',
    bgClass: 'bg-[#F4F0E8]',
    pngWidth: 512,
    pngHeight: 512,
    svg: buildLogomarkSvg({ bg: '#F4F0E8', ink: '#1E3A32', gold: '#D4A84F', pad: 44, size: 512, title: 'amanharini mark light' }),
  },
  {
    id: 'mark-trans-dark',
    name: 'Logomark Â· Transparan (Tinta Gelap)',
    meta: '1:1 Â· Transparan untuk latar terang',
    filename: 'amanharini-mark-transparent-dark',
    bgClass: 'bg-[#E5E0D5]',
    pngWidth: 512,
    pngHeight: 512,
    svg: buildLogomarkSvg({ bg: null, ink: '#1E3A32', gold: '#D4A84F', pad: 20, size: 512, title: 'amanharini mark transparent dark' }),
  },
  {
    id: 'mark-trans-light',
    name: 'Logomark Â· Transparan (Tinta Terang)',
    meta: '1:1 Â· Transparan untuk latar gelap',
    filename: 'amanharini-mark-transparent-light',
    bgClass: 'bg-[#13231E]',
    pngWidth: 512,
    pngHeight: 512,
    svg: buildLogomarkSvg({ bg: null, ink: '#F4F0E8', gold: '#D4A84F', pad: 20, size: 512, title: 'amanharini mark transparent light' }),
  },
  {
    id: 'mark-mono-dark',
    name: 'Logomark Â· Monochrome Gelap',
    meta: '1:1 Â· #2C3330 (Cetak / Stempel)',
    filename: 'amanharini-mark-mono-dark',
    bgClass: 'bg-[#ECE7DD]',
    pngWidth: 512,
    pngHeight: 512,
    svg: buildLogomarkSvg({ bg: null, ink: '#2C3330', gold: '#2C3330', pad: 20, size: 512, title: 'amanharini mark mono dark' }),
  },
  {
    id: 'mark-mono-light',
    name: 'Logomark Â· Monochrome Putih',
    meta: '1:1 Â· #FAF8F3 (Watermark)',
    filename: 'amanharini-mark-mono-light',
    bgClass: 'bg-[#152822]',
    pngWidth: 512,
    pngHeight: 512,
    svg: buildLogomarkSvg({ bg: null, ink: '#FAF8F3', gold: '#FAF8F3', pad: 20, size: 512, title: 'amanharini mark mono light' }),
  },
];

export const STACKED_ASSETS: BrandAssetItem[] = [
  {
    id: 'stacked-dark',
    name: 'Stacked Lockup Â· On-Dark (Resmi)',
    meta: '650Ã—467 Â· #1E3A32 + #F4F0E8 + #D4A84F',
    filename: 'amanharini-stacked-dark',
    bgClass: 'bg-[#1E3A32]',
    pngWidth: 1300,
    pngHeight: 934,
    svg: buildStackedSvg({ bg: '#1E3A32', ink: '#F4F0E8', gold: '#D4A84F', title: 'amanharini stacked dark' }),
  },
  {
    id: 'stacked-light',
    name: 'Stacked Lockup Â· On-Light (Resmi)',
    meta: '650Ã—467 Â· #F4F0E8 + #1E3A32 + #D4A84F',
    filename: 'amanharini-stacked-light',
    bgClass: 'bg-[#F4F0E8]',
    pngWidth: 1300,
    pngHeight: 934,
    svg: buildStackedSvg({ bg: '#F4F0E8', ink: '#1E3A32', gold: '#D4A84F', title: 'amanharini stacked light' }),
  },
  {
    id: 'stacked-trans-dark',
    name: 'Stacked Lockup Â· Transparan (Tinta Gelap)',
    meta: '530Ã—347 Â· Untuk dokumen & web terang',
    filename: 'amanharini-stacked-transparent-dark',
    bgClass: 'bg-[#E5E0D5]',
    pngWidth: 1060,
    pngHeight: 694,
    svg: buildStackedSvg({ bg: null, ink: '#1E3A32', gold: '#D4A84F', title: 'amanharini stacked transparent dark' }),
  },
  {
    id: 'stacked-trans-light',
    name: 'Stacked Lockup Â· Transparan (Tinta Terang)',
    meta: '530Ã—347 Â· Untuk video & web gelap',
    filename: 'amanharini-stacked-transparent-light',
    bgClass: 'bg-[#13231E]',
    pngWidth: 1060,
    pngHeight: 694,
    svg: buildStackedSvg({ bg: null, ink: '#F4F0E8', gold: '#D4A84F', title: 'amanharini stacked transparent light' }),
  },
];

export const HORIZONTAL_ASSETS: BrandAssetItem[] = [
  {
    id: 'horiz-dark',
    name: 'Horizontal Lockup Â· On-Dark',
    meta: '700Ã—138 Â· Navbar / Banner / Watermark',
    filename: 'amanharini-horizontal-dark',
    bgClass: 'bg-[#1E3A32]',
    pngWidth: 1400,
    pngHeight: 276,
    svg: buildHorizontalSvg({ bg: '#1E3A32', ink: '#F4F0E8', gold: '#D4A84F', title: 'amanharini horizontal dark' }),
  },
  {
    id: 'horiz-light',
    name: 'Horizontal Lockup Â· On-Light',
    meta: '700Ã—138 Â· Header Web / Workforce OS',
    filename: 'amanharini-horizontal-light',
    bgClass: 'bg-[#F4F0E8]',
    pngWidth: 1400,
    pngHeight: 276,
    svg: buildHorizontalSvg({ bg: '#F4F0E8', ink: '#1E3A32', gold: '#D4A84F', title: 'amanharini horizontal light' }),
  },
  {
    id: 'wordmark-dark',
    name: 'Wordmark Only Â· Tinta Gelap',
    meta: '523Ã—98 Â· Transparan (Footer / Ruang Sempit)',
    filename: 'amanharini-wordmark-dark',
    bgClass: 'bg-[#E5E0D5]',
    pngWidth: 1046,
    pngHeight: 196,
    svg: buildWordmarkSvg({ bg: null, ink: '#1E3A32', title: 'amanharini wordmark dark' }),
  },
  {
    id: 'wordmark-light',
    name: 'Wordmark Only Â· Tinta Terang',
    meta: '523Ã—98 Â· Transparan (Footer Gelap)',
    filename: 'amanharini-wordmark-light',
    bgClass: 'bg-[#13231E]',
    pngWidth: 1046,
    pngHeight: 196,
    svg: buildWordmarkSvg({ bg: null, ink: '#F4F0E8', title: 'amanharini wordmark light' }),
  },
];

export const NAV_ICON_SPECS: SignatureNavIconSpec[] = [
  {
    id: 'today',
    label: 'Today',
    meaning: 'Horizon tenang & titik fajar (Pause & Notice)',
    renderPaths: (active, gold) => `
      <path d="M3.5 17C6.5 15.2 9.2 14.5 12 14.5C14.8 14.5 17.5 15.2 20.5 17"/>
      <path d="M7.5 14.6A4.5 4.5 0 0 1 16.5 14.6"/>
      ${active ? `<circle cx="12" cy="6.8" r="1.85" fill="${gold}" stroke="none"/>` : `<path d="M12 6.2V7.8"/>`}`,
  },
  {
    id: 'journal',
    label: 'Journal',
    meaning: 'Halaman terbuka organik & penanda kontinuitas',
    renderPaths: (active, gold) => `
      <path d="M12 6.5C10 5 7 4.5 4 5.2V18.2C7 17.5 10 18 12 19.5C14 18 17 17.5 20 18.2V5.2C17 4.5 14 5 12 6.5Z"/>
      <path d="M12 6.5V19.5"/>
      <path d="M16 5.2V11.2"/>
      ${active ? `<circle cx="16" cy="11.5" r="1.65" fill="${gold}" stroke="none"/>` : ''}`,
  },
  {
    id: 'tree',
    label: 'Tree',
    meaning: 'Miniatur Goodness Tree berakar & bercahaya',
    renderPaths: (active, gold) => `
      <path d="M7.5 20.2C9.5 19.5 11.2 18.6 12 17C12.8 18.6 14.5 19.5 16.5 20.2"/>
      <path d="M12 17.2V9.2"/>
      <path d="M12 13.4C9.5 13 7.5 11.2 7 8.4C9.5 8.4 11.2 9.8 12 11.8"/>
      <path d="M12 12C14.5 11.6 16.5 9.8 17 7C14.5 7 12.8 8.4 12 10.4"/>
      ${active ? `<circle cx="12" cy="5.2" r="1.85" fill="${gold}" stroke="none"/>` : `<path d="M12 9.2V6.6"/>`}`,
  },
  {
    id: 'me',
    label: 'Me',
    meaning: 'Lengkungan sanctuary (a-ring) & martabat manusia',
    renderPaths: (active, gold) => `
      <path d="M19.2 14.5A7.8 7.8 0 1 1 14.5 4.7"/>
      <circle cx="12" cy="10" r="2.5"/>
      <path d="M7.6 18.2C8.5 15.8 10 14.8 12 14.8C14 14.8 15.5 15.8 16.4 18.2"/>
      ${active ? `<circle cx="17.9" cy="6.6" r="1.85" fill="${gold}" stroke="none"/>` : ''}`,
  },
  {
    id: 'reflect',
    label: 'Reflect (Companion)',
    meaning: 'Kurva saling mendengarkan & cahaya refleksi lembut',
    renderPaths: (active, gold) => `
      <path d="M6.2 14.8C5.4 11.4 7.6 8 11 7.4"/>
      <path d="M17.8 9.2C18.6 12.6 16.4 16 13 16.6"/>
      ${active ? `<circle cx="12" cy="12" r="2.0" fill="${gold}" stroke="none"/><circle cx="16.5" cy="5.8" r="1.15" fill="${gold}" stroke="none"/>` : `<circle cx="12" cy="12" r="1.45"/>`}`,
  },
  {
    id: 'voice',
    label: 'Voice',
    meaning: 'Kapsul suara tenang & lengkungan penyangga organik',
    renderPaths: (active, gold) => `
      <rect x="9.5" y="4.2" width="5" height="9.2" rx="2.5"/>
      <path d="M6.2 11.5A5.8 5.8 0 0 0 17.8 11.5"/>
      <path d="M12 17.3V20.2"/>
      <path d="M9.5 20.2H14.5"/>
      ${active ? `<circle cx="12" cy="7.4" r="1.35" fill="${gold}" stroke="none"/>` : ''}`,
  },
];

export function buildNavIconSvg(
  spec: SignatureNavIconSpec,
  opts: { active?: boolean; ink?: string; gold?: string; size?: number } = {}
): string {
  const { active = false, ink = 'currentColor', gold = '#D4A84F', size = 24 } = opts;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="amanharini icon ${spec.label}">
  <title>${spec.label} (${active ? 'Active' : 'Default'})</title>
  ${spec.renderPaths(active, gold)}
</svg>`;
}

export function downloadSvgAsset(svgText: string, filename: string): void {
  const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportPngAsset(
  svgText: string,
  width: number,
  height: number,
  filename: string,
  onDone?: (ok: boolean) => void
): void {
  const img = new Image();
  const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      URL.revokeObjectURL(url);
      onDone?.(false);
      return;
    }
    ctx.drawImage(img, 0, 0, width, height);
    URL.revokeObjectURL(url);
    canvas.toBlob((blob) => {
      if (!blob) {
        onDone?.(false);
        return;
      }
      const pngUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `${filename}-${width}x${height}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(pngUrl);
      onDone?.(true);
    }, 'image/png');
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    onDone?.(false);
  };
  img.src = url;
}

```

