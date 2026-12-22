"use client";

import { useState } from "react";
import { TREE_COPY } from "@/config/ui";
import { SignatureIcon } from "./brand-assets";

export type TreeMoment = {
  id: string;
  content: string;
  created_at?: string;
};

const DOT_POSITIONS = [
  { cx: 196, cy: 108 },
  { cx: 116, cy: 126 },
  { cx: 228, cy: 146 },
  { cx: 148, cy: 92 },
  { cx: 92, cy: 158 },
  { cx: 164, cy: 64 },
  { cx: 212, cy: 86 },
  { cx: 106, cy: 96 },
  { cx: 242, cy: 122 },
  { cx: 134, cy: 158 },
  { cx: 192, cy: 166 },
  { cx: 170, cy: 118 },
] as const;

const TREE_LEAVES: Array<[number, number, number, number, "text" | "growth", number]> = [
  [156, 60, -28, 0.92, "text", 0.72],
  [163, 56, 12, 1.0, "text", 0.78],
  [170, 62, 42, 0.85, "growth", 0.72],
  [151, 78, -58, 0.82, "growth", 0.68],
  [169, 78, 56, 0.84, "text", 0.66],
  [136, 70, -18, 0.88, "text", 0.72],
  [128, 76, -56, 0.94, "text", 0.76],
  [118, 86, -84, 0.86, "growth", 0.7],
  [110, 102, -46, 0.92, "text", 0.72],
  [88, 104, -38, 0.9, "text", 0.7],
  [78, 116, -72, 0.92, "text", 0.72],
  [70, 130, -102, 0.86, "growth", 0.66],
  [96, 128, -58, 0.82, "growth", 0.66],
  [72, 148, -108, 0.88, "text", 0.68],
  [108, 146, -158, 0.78, "growth", 0.62],
  [96, 166, -116, 0.8, "text", 0.62],
  [186, 68, 22, 0.88, "text", 0.72],
  [196, 76, 58, 0.92, "text", 0.76],
  [206, 86, 86, 0.86, "growth", 0.7],
  [214, 100, 48, 0.9, "text", 0.72],
  [232, 104, 38, 0.9, "text", 0.7],
  [244, 118, 72, 0.92, "text", 0.72],
  [252, 132, 102, 0.84, "growth", 0.66],
  [250, 150, 108, 0.86, "text", 0.68],
  [210, 148, 156, 0.76, "growth", 0.62],
  [224, 168, 118, 0.78, "text", 0.62],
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

export function GoodnessTree({
  moments,
  onSelectMoment,
}: {
  moments: TreeMoment[];
  onSelectMoment?: (id: string) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const visibleMoments = moments.slice(0, DOT_POSITIONS.length);
  const selectedMoment = visibleMoments.find((m) => m.id === activeId) ?? null;

  return (
    <div className="tree-canvas">
      <div className="tree-svg-wrap">
        <svg
          className="tree-svg"
          viewBox="0 0 320 296"
          role="img"
          aria-labelledby="goodness-tree-svg-title goodness-tree-svg-desc"
        >
          <title id="goodness-tree-svg-title">{TREE_COPY.svgTitle}</title>
          <desc id="goodness-tree-svg-desc">
            {visibleMoments.length === 0 ? TREE_COPY.emptyDesc : TREE_COPY.activeDesc}
          </desc>

          <circle
            cx="160"
            cy="134"
            r="106"
            fill="none"
            stroke="var(--accent-growth)"
            strokeWidth="0.7"
            opacity="0.32"
          />

          {/* Roots */}
          <g fill="none" strokeLinecap="round">
            <path d="M150 226 C140 242, 118 248, 86 250" stroke="var(--text-primary)" strokeWidth="1.35" opacity="0.78" />
            <path d="M148 232 C132 248, 114 256, 98 260" stroke="var(--accent-growth)" strokeWidth="1.05" opacity="0.68" />
            <path d="M170 226 C182 242, 204 248, 236 250" stroke="var(--text-primary)" strokeWidth="1.35" opacity="0.78" />
            <path d="M172 232 C188 248, 206 256, 222 260" stroke="var(--accent-growth)" strokeWidth="1.05" opacity="0.68" />
          </g>

          {/* Trunk & Branches */}
          <g fill="none" strokeLinecap="round">
            <path d="M150 226 C152 204, 148 184, 142 168" stroke="var(--text-primary)" strokeWidth="1.5" opacity="0.84" />
            <path d="M170 226 C168 204, 172 184, 178 168" stroke="var(--text-primary)" strokeWidth="1.5" opacity="0.84" />
            <path d="M160 152 C156 126, 158 98, 162 66" stroke="var(--text-primary)" strokeWidth="1.35" opacity="0.82" />
            <path d="M152 162 C136 138, 126 112, 118 88" stroke="var(--text-primary)" strokeWidth="1.3" opacity="0.82" />
            <path d="M144 172 C122 154, 100 144, 74 148" stroke="var(--text-primary)" strokeWidth="1.3" opacity="0.82" />
            <path d="M168 162 C184 138, 194 112, 202 88" stroke="var(--text-primary)" strokeWidth="1.3" opacity="0.82" />
            <path d="M176 172 C198 154, 220 144, 246 148" stroke="var(--text-primary)" strokeWidth="1.3" opacity="0.82" />
          </g>

          {/* Botanical Leaves */}
          {TREE_LEAVES.map(([x, y, ang, sc, col, op], idx) => (
            <g
              key={idx}
              transform={`translate(${x} ${y}) rotate(${ang}) scale(${sc})`}
              opacity={op}
            >
              <path
                d="M0 0 C-7 -5, -13 -12, 0 -22 C13 -12, 7 -5, 0 0 Z"
                fill="none"
                stroke={col === "text" ? "var(--text-primary)" : "var(--accent-growth)"}
                strokeWidth="1.05"
              />
            </g>
          ))}

          {/* Ambient Orbs */}
          {AMBIENT_ORBS.map(([cx, cy, r], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={r} fill="var(--accent-light)" opacity="0.65" />
          ))}

          {/* Quiet Gold Interactive Light-Orbs */}
          {visibleMoments.map((moment, idx) => {
            const pos = DOT_POSITIONS[idx];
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
                  r={isSelected ? 13 : 9}
                  fill="var(--accent-light)"
                  opacity={isSelected ? 0.3 : 0.16}
                />
                <circle
                  cx={pos.cx}
                  cy={pos.cy}
                  r={isSelected ? 5.2 : 4}
                  fill="var(--accent-light)"
                  stroke={isSelected ? "var(--text-primary)" : "none"}
                  strokeWidth={isSelected ? 1.25 : 0}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <p className="tree-quote">{TREE_COPY.quote}</p>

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
                <span>{TREE_COPY.selectedLabel}</span>
              </p>
              <p className="entry-original">{selectedMoment.content}</p>
              {onSelectMoment && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => onSelectMoment(selectedMoment.id)}
                >
                  {TREE_COPY.openDetailAction}
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <p className="hint">{TREE_COPY.emptyHint}</p>
      )}
    </div>
  );
}
