import { describe, expect, it } from "vitest";
import * as wanakana from "wanakana";

import { getChapters, learnedThroughChapter } from "@/lib/curriculum";
import { furiganaKanji, isKanji } from "@/lib/furigana";
import { buildQuiz, getChapterQuiz, getQuizChapterIds, getRawChapterQuizzes } from "@/lib/quizzes";
import { getRawChapterTests, parseSentence } from "@/lib/tests";

describe("buildQuiz", () => {
  it("keeps every question in book order with the answer among four options", () => {
    const file = getChapterQuiz("ch-05")!;
    const paper = buildQuiz("ch-05")!;
    expect(paper.reading.map((q) => q.id)).toEqual(file.reading.map((q) => q.id));
    expect(paper.writing.map((p) => p.question.id)).toEqual(file.writing.map((q) => q.id));
    for (const prompt of paper.writing) {
      expect(prompt.options).toHaveLength(4);
      expect(prompt.options).toContain(prompt.question.answer);
    }
  });

  it("returns undefined for a chapter without a quiz", () => {
    expect(buildQuiz("ch-99")).toBeUndefined();
  });
});

describe("quiz data", () => {
  const chapterIds = new Set(getChapters().map((c) => c.id));

  it("covers chapters 4 to 9", () => {
    expect(getQuizChapterIds()).toEqual(["ch-04", "ch-05", "ch-06", "ch-07", "ch-08", "ch-09"]);
  });

  it("keeps book questions out of the achievement-test pools", () => {
    const sources = getRawChapterTests().flatMap((f) => [...f.reading, ...f.writing].map((q) => q.source));
    expect(sources).not.toContain("book");
  });

  for (const chapterId of getQuizChapterIds()) {
    const file = getChapterQuiz(chapterId)!;

    it(`${chapterId} quiz is well formed`, () => {
      expect(chapterIds.has(chapterId)).toBe(true);
      const ids = [...file.reading, ...file.writing].map((q) => q.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const q of file.reading) {
        expect(parseSentence(q.sentence).target, q.id).not.toBe("");
        expect(wanakana.isHiragana(q.answer), q.id).toBe(true);
      }
      for (const q of file.writing) {
        expect(parseSentence(q.sentence).target, q.id).not.toBe("");
        expect(q.distractors, q.id).toHaveLength(3);
        expect(new Set([q.answer, ...q.distractors]).size, q.id).toBe(4);
      }
    });

    it(`${chapterId} quiz shows only kanji learned by the end of the chapter`, () => {
      const learned = learnedThroughChapter(chapterId);
      for (const q of [...file.reading, ...file.writing]) {
        const shown = q.sentence + ("distractors" in q ? q.answer : "");
        for (const ch of [...shown].filter(isKanji)) {
          expect(learned.has(ch), `${q.id} ${q.sentence}: ${ch}`).toBe(true);
        }
      }
    });
  }

  it("keeps wrong options wrong once every kanji is learned", () => {
    for (const file of getRawChapterQuizzes()) {
      for (const q of file.writing) {
        const options = [q.answer, ...q.distractors].map(furiganaKanji);
        expect(new Set(options).size, q.id).toBe(4);
      }
    }
  });
});
