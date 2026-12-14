import type { ReviewKind } from "@/lib/review-session";
import { resolveKanjiIds } from "@/lib/curriculum";
import type { KanjiId } from "@/lib/kanji-types";

export const ACTIVE_SECTIONS_KEY = "oyster-active-sections";
export const ACTIVE_KINDS_KEY = "oyster-active-kinds";
/** Fired on window when the selection changes in this tab (storage events cover other tabs). */
export const SELECTION_EVENT = "oyster-selection";

export const ALL_REVIEW_KINDS: ReviewKind[] = ["meaning", "reading", "writing"];

export function getActiveSectionIds(): string[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_SECTIONS_KEY);
    if (!raw) {
      return defaultSectionIds();
    }
    return JSON.parse(raw) as string[];
  } catch {
    return defaultSectionIds();
  }
}

export function setActiveSectionIds(sectionIds: string[]): void {
  window.sessionStorage.setItem(ACTIVE_SECTIONS_KEY, JSON.stringify(sectionIds));
  window.dispatchEvent(new Event(SELECTION_EVENT));
}

export function defaultSectionIds(): string[] {
  return [
    "ch-04-s01",
    "ch-04-s02",
    "ch-04-s03",
    "ch-04-s04",
    "ch-04-s05",
    "ch-04-s06",
    "ch-04-s07",
    "ch-04-s08",
    "ch-04-s09",
    "ch-05-s01",
    "ch-05-s02",
    "ch-05-s03",
    "ch-05-s12",
    "ch-05-s04",
    "ch-05-s05",
    "ch-05-s06",
    "ch-05-s07",
    "ch-05-s08",
    "ch-05-s09",
    "ch-05-s10",
    "ch-05-s11",
    "ch-06-s01",
    "ch-06-s02",
    "ch-06-s03",
    "ch-06-s04",
    "ch-06-s05",
    "ch-06-s06",
    "ch-06-s07",
    "ch-06-s08",
    "ch-06-s09",
    "ch-06-s10",
    "ch-06-s11",
    "ch-06-s12",
    "ch-07-s01",
    "ch-07-s02",
    "ch-07-s03",
    "ch-07-s04",
    "ch-07-s05",
    "ch-07-s06",
    "ch-07-s07",
    "ch-07-s08",
    "ch-07-s09",
    "ch-07-s10",
    "ch-07-s11",
    "ch-07-s12",
    "ch-08-s01",
    "ch-08-s02",
    "ch-08-s03",
    "ch-08-s04",
    "ch-08-s05",
    "ch-08-s06",
    "ch-08-s07",
    "ch-08-s08",
    "ch-08-s09",
    "ch-08-s10",
    "ch-08-s11",
    "ch-08-s12",
    "ch-09-s01",
    "ch-09-s02",
    "ch-09-s03",
    "ch-09-s04",
    "ch-09-s05",
    "ch-09-s06",
    "ch-09-s07",
    "ch-09-s08",
    "ch-09-s09",
    "ch-09-s10",
    "ch-09-s11",
    "ch-09-s12",
  ];
}

export function getActiveKanjiIds(): KanjiId[] {
  const sectionIds = getActiveSectionIds();
  if (sectionIds.length === 0) {
    return resolveKanjiIds(defaultSectionIds());
  }
  return resolveKanjiIds(sectionIds);
}

/** Which question types (significado, leitura, escrita) the practice cycle asks. */
export function getActiveReviewKinds(): ReviewKind[] {
  if (typeof window === "undefined") {
    return ALL_REVIEW_KINDS;
  }
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_KINDS_KEY);
    if (!raw) {
      return ALL_REVIEW_KINDS;
    }
    const stored = JSON.parse(raw) as string[];
    const kinds = ALL_REVIEW_KINDS.filter((k) => stored.includes(k));
    return kinds.length > 0 ? kinds : ALL_REVIEW_KINDS;
  } catch {
    return ALL_REVIEW_KINDS;
  }
}

export function setActiveReviewKinds(kinds: ReviewKind[]): void {
  window.sessionStorage.setItem(ACTIVE_KINDS_KEY, JSON.stringify(kinds));
  window.dispatchEvent(new Event(SELECTION_EVENT));
}
