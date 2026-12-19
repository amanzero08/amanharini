export type SearchableEntry = {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  version: number;
};

export type SearchableContinuation = {
  id: string;
  entry_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  version: number;
};

export type SearchMatchPart = {
  partId: string;
  kind: "entry" | "continuation";
  label: "Catatan awal" | "Lanjutan";
  snippet: string;
  createdAt: string;
};

export type GroupedSearchResult = {
  entry: SearchableEntry;
  matches: SearchMatchPart[];
};

export function normalizeSearchText(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("id");
}

/** Build a Unicode-safe snippet around the first normalized match in original text. */
export function buildSearchSnippet(text: string, normalizedQuery: string): string {
  if (!normalizedQuery) return text;
  const characters = Array.from(text);

  // Map each index in collapsed-whitespace lowercased string back to original character index.
  let norm = "";
  const normToCharIdx: number[] = [];
  let inSpace = true; // trims leading whitespace

  for (let i = 0; i < characters.length; i++) {
    const ch = characters[i];
    if (/\s/.test(ch)) {
      if (!inSpace) {
        norm += " ";
        normToCharIdx.push(i);
        inSpace = true;
      }
      continue;
    }
    inSpace = false;
    const lowered = ch.toLocaleLowerCase("id");
    for (let j = 0; j < lowered.length; j++) {
      norm += lowered[j];
      normToCharIdx.push(i);
    }
  }

  const trimmedNorm = norm.trimEnd();
  const matchIdx = trimmedNorm.indexOf(normalizedQuery);
  if (matchIdx < 0) return text;

  const start = normToCharIdx[matchIdx] ?? 0;
  const endNormIdx = Math.min(trimmedNorm.length - 1, matchIdx + normalizedQuery.length - 1);
  const end = (normToCharIdx[endNormIdx] ?? characters.length - 1) + 1;

  const from = Math.max(0, start - 60);
  const to = Math.min(characters.length, end + 60);
  return `${from > 0 ? "…" : ""}${characters.slice(from, to).join("")}${to < characters.length ? "…" : ""}`;
}

export function searchGroupedEntries(
  activeEntries: SearchableEntry[],
  activeContinuations: SearchableContinuation[],
  rawQuery: string
): GroupedSearchResult[] {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) return [];

  const activeEntryMap = new Map<string, SearchableEntry>();
  for (const entry of activeEntries) {
    activeEntryMap.set(entry.id, entry);
  }

  const grouped = new Map<string, GroupedSearchResult>();

  // Entries are assumed pre-sorted by (created_at DESC, id DESC)
  for (const entry of activeEntries) {
    if (normalizeSearchText(entry.content).includes(normalizedQuery)) {
      grouped.set(entry.id, {
        entry,
        matches: [
          {
            partId: entry.id,
            kind: "entry",
            label: "Catatan awal",
            snippet: buildSearchSnippet(entry.content, normalizedQuery),
            createdAt: entry.created_at,
          },
        ],
      });
    }
  }

  // Continuations are assumed pre-sorted by (created_at ASC, id ASC); exclude if parent is not active.
  for (const part of activeContinuations) {
    const parent = activeEntryMap.get(part.entry_id);
    if (!parent) continue;
    if (!normalizeSearchText(part.content).includes(normalizedQuery)) continue;

    const existing = grouped.get(parent.id) ?? { entry: parent, matches: [] };
    existing.matches.push({
      partId: part.id,
      kind: "continuation",
      label: "Lanjutan",
      snippet: buildSearchSnippet(part.content, normalizedQuery),
      createdAt: part.created_at,
    });
    grouped.set(parent.id, existing);
  }

  // Deterministic ordering by parent (created_at DESC, id DESC)
  return Array.from(grouped.values()).sort((a, b) => {
    const timeDiff = new Date(b.entry.created_at).getTime() - new Date(a.entry.created_at).getTime();
    if (timeDiff !== 0) return timeDiff;
    return b.entry.id.localeCompare(a.entry.id);
  });
}
