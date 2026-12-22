"use client";

import { useState } from "react";
import { SignatureIcon } from "./brand-assets";

export type TreeMoment = {
  id: string;
  content: string;
  created_at?: string;
};

const CANOPY_ORBS = [
  { cx: 180, cy: 52, r: 7 },
  { cx: 138, cy: 74, r: 6 },
  { cx: 222, cy: 74, r: 6 },
  { cx: 112, cy: 108, r: 6 },
  { cx: 162, cy: 96, r: 6.5 },
  { cx: 204, cy: 102, r: 6.5 },
  { cx: 248, cy: 110, r: 6 },
  { cx: 142, cy: 128, r: 5.5 },
  { cx: 218, cy: 128, r: 5.5 },
] as const;

export function GoodnessTree({
  moments,
  onSelectMoment,
}: {
  moments: TreeMoment[];
  onSelectMoment?: (id: string) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const visibleMoments = moments.slice(0, CANOPY_ORBS.length);
  const selectedMoment = visibleMoments.find((m) => m.id === activeId) ?? null;

  return (
    <div className="tree-canvas">
      <div className="tree-svg-wrap">
        <svg
          className="tree-svg"
          viewBox="0 0 360 240"
          role="img"
          aria-labelledby="goodness-tree-svg-title goodness-tree-svg-desc"
        >
          <title id="goodness-tree-svg-title">Goodness Tree — Ilustrasi Pertumbuhan Tenang</title>
          <desc id="goodness-tree-svg-desc">
            {visibleMoments.length === 0
              ? "Pohon muda yang tenang, siap menaungi catatan kebaikan kapan pun kamu ingin menulis."
              : "Pohon yang tumbuh tenang dengan titik-titik cahaya emas lembut untuk momen yang pernah kamu simpan."}
          </desc>

          {/* Soft ground horizon */}
          <path
            d="M36 208 Q180 194 324 208"
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Organic canopy */}
          <path
            d="M180 34 C132 34 94 68 94 112 C94 146 128 164 180 164 C232 164 266 146 266 112 C266 68 228 34 180 34 Z"
            fill="var(--accent-growth)"
            fillOpacity="0.16"
            stroke="var(--accent-growth)"
            strokeWidth="1.5"
          />

          {/* Trunk & roots */}
          <path
            d="M180 202 C180 176 179 148 180 118"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M180 148 C164 134 150 124 136 114 M180 136 C198 124 212 114 224 104 M180 200 C166 204 154 206 144 206 M180 200 C194 204 206 206 216 206"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.25"
            strokeLinecap="round"
          />

          {/* Quiet Gold light-orbs for saved moments */}
          {visibleMoments.map((moment, idx) => {
            const pos = CANOPY_ORBS[idx];
            const isSelected = activeId === moment.id;
            return (
              <g
                key={moment.id}
                onClick={() => setActiveId(isSelected ? null : moment.id)}
                style={{ cursor: "pointer" }}
              >
                <circle
                  cx={pos.cx}
                  cy={pos.cy}
                  r={pos.r + (isSelected ? 5 : 3)}
                  fill="var(--accent-light)"
                  fillOpacity={isSelected ? 0.35 : 0.18}
                />
                <circle
                  cx={pos.cx}
                  cy={pos.cy}
                  r={pos.r}
                  fill="var(--accent-light)"
                  stroke={isSelected ? "var(--text-primary)" : "none"}
                  strokeWidth={isSelected ? 1.5 : 0}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {visibleMoments.length > 0 ? (
        <>
          <ul className="tree-node-list" aria-label="Momen cahaya di Goodness Tree">
            {visibleMoments.map((moment, idx) => {
              const isSelected = activeId === moment.id;
              return (
                <li key={moment.id}>
                  <button
                    type="button"
                    className="tree-node-btn"
                    aria-pressed={isSelected}
                    aria-label={`Lihat momen cahaya ${idx + 1}`}
                    onClick={() => setActiveId(isSelected ? null : moment.id)}
                  >
                    <span className="tree-node-dot" aria-hidden="true" />
                    <span>Momen {idx + 1}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {selectedMoment && (
            <div className="entry" role="region" aria-label="Pratinjau momen terpilih">
              <p className="ui-label inline-icon-heading">
                <SignatureIcon name="tree" active className="action-icon" />
                <span>Momen Tersimpan</span>
              </p>
              <p className="entry-original">{selectedMoment.content}</p>
              {onSelectMoment && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => onSelectMoment(selectedMoment.id)}
                >
                  Buka detail momen
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <p className="hint">
          Pohon ini tidak pernah layu. Saat kamu menyimpan catatan, cahaya kecil akan muncul di kanopinya tanpa hitungan atau skor.
        </p>
      )}
    </div>
  );
}
