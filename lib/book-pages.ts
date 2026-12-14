import pagesCh04 from "@/data/kanji-master-n4/ch04-pages.json";
import pagesCh05 from "@/data/kanji-master-n4/ch05-pages.json";
import pagesCh06 from "@/data/kanji-master-n4/ch06-pages.json";
import pagesCh07 from "@/data/kanji-master-n4/ch07-pages.json";
import pagesCh08 from "@/data/kanji-master-n4/ch08-pages.json";
import pagesCh09 from "@/data/kanji-master-n4/ch09-pages.json";
import { getSectionById } from "@/lib/curriculum";

export interface BookPage {
  id: string;
  file: string;
  bookPage?: number;
  sectionId: string;
  titleJa: string;
  kind: "lesson" | "review";
  kanji: string[];
}

const pages = [
  ...(pagesCh04 as { pages: BookPage[] }).pages,
  ...(pagesCh05 as { pages: BookPage[] }).pages,
  ...(pagesCh06 as { pages: BookPage[] }).pages,
  ...(pagesCh07 as { pages: BookPage[] }).pages,
  ...(pagesCh08 as { pages: BookPage[] }).pages,
  ...(pagesCh09 as { pages: BookPage[] }).pages,
];

const primaryPageByKanji = new Map<string, BookPage>();
for (const page of pages) {
  if (page.kind !== "lesson") {
    continue;
  }
  for (const char of page.kanji) {
    if (!primaryPageByKanji.has(char)) {
      primaryPageByKanji.set(char, page);
    }
  }
}

export function getBookPageForKanji(character: string): BookPage | undefined {
  return primaryPageByKanji.get(character);
}

export function getBookPageImageUrl(character: string): string | undefined {
  return getBookPageForKanji(character)?.file;
}

export function getReviewPagesForSection(sectionId: string): BookPage[] {
  const direct = pages.filter((p) => p.kind === "review" && p.sectionId === sectionId);
  if (direct.length > 0) {
    return direct;
  }
  const lessonKey = getSectionById(sectionId)?.titleJa.match(/^(\d+-\d+)/)?.[1];
  if (!lessonKey) {
    return [];
  }
  return pages.filter((p) => p.kind === "review" && p.titleJa === `ふくしゅう ${lessonKey}`);
}

export function getChapterBookPages(): BookPage[] {
  return pages;
}
