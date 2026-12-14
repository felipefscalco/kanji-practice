import * as wanakana from "wanakana";

import testsCh04 from "@/data/kanji-master-n4/tests.ch04.json";
import testsCh05 from "@/data/kanji-master-n4/tests.ch05.json";
import testsCh06 from "@/data/kanji-master-n4/tests.ch06.json";
import testsCh07 from "@/data/kanji-master-n4/tests.ch07.json";
import testsCh08 from "@/data/kanji-master-n4/tests.ch08.json";
import testsCh09 from "@/data/kanji-master-n4/tests.ch09.json";
import { learnedThroughChapter } from "@/lib/curriculum";
import { renderFurigana } from "@/lib/furigana";

/**
 * "class" = transcribed from a real class test; "book" = from a chapter クイズ in the book
 * (those live in quizzes.chXX.json, see lib/quizzes.ts); "generated" = written by scripts/generate-tests.ts.
 */
export type TestSource = "class" | "book" | "generated";

/** Sentences mark the underlined part with brackets: "休みの日は よく [映画]を 見に 行きます。" */
export interface ReadingQuestion {
  id: string;
  sentence: string;
  /** Hiragana reading of the bracketed kanji. */
  answer: string;
  source: TestSource;
}

export interface WritingQuestion {
  id: string;
  /** The bracketed part is in hiragana. */
  sentence: string;
  /** Kanji spelling, okurigana included. */
  answer: string;
  /** Three wrong spellings shown next to the answer. */
  distractors: string[];
  source: TestSource;
}

export interface ChapterTestFile {
  chapterId: string;
  reading: ReadingQuestion[];
  writing: WritingQuestion[];
}

/** Questions per section, as on the paper test (【1】 reading, 【2】 writing). */
export const QUESTIONS_PER_SECTION = 10;
export const POINTS_PER_QUESTION = 5;

/**
 * Kanji not learned by the end of the chapter carry their reading ("{店|みせ}") and are
 * shown in kana, like the book; once a later book chapter teaches them they show as kanji.
 */
export function renderChapterTest(file: ChapterTestFile): ChapterTestFile {
  const learned = learnedThroughChapter(file.chapterId);
  const render = (text: string) => renderFurigana(text, learned);
  return {
    chapterId: file.chapterId,
    reading: file.reading.map((q) => ({ ...q, sentence: render(q.sentence) })),
    writing: file.writing.map((q) => ({
      ...q,
      sentence: render(q.sentence),
      answer: render(q.answer),
      distractors: q.distractors.map(render),
    })),
  };
}

const rawFiles = [testsCh04, testsCh05, testsCh06, testsCh07, testsCh08, testsCh09] as ChapterTestFile[];
const files = rawFiles.map(renderChapterTest);

/** Test data as stored, with reading markup. */
export function getRawChapterTests(): ChapterTestFile[] {
  return rawFiles;
}

export function getChapterTest(chapterId: string): ChapterTestFile | undefined {
  return files.find((f) => f.chapterId === chapterId);
}

export function getTestChapterIds(): string[] {
  return files.map((f) => f.chapterId);
}

export interface SentenceParts {
  before: string;
  target: string;
  after: string;
}

export function parseSentence(sentence: string): SentenceParts {
  const match = /^(.*?)\[(.+?)\](.*)$/u.exec(sentence);
  if (!match) {
    return { before: sentence, target: "", after: "" };
  }
  return { before: match[1], target: match[2], after: match[3] };
}

export interface WritingPrompt {
  question: WritingQuestion;
  /** Answer and distractors in shuffled order. */
  options: string[];
}

export interface TestPaper {
  chapterId: string;
  reading: ReadingQuestion[];
  writing: WritingPrompt[];
}

export function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Id of the paper that mixes every chapter test, like the course's final まとめテスト. */
export const FINAL_TEST_ID = "final";
/** The final paper is twice as long as a chapter test. */
export const FINAL_QUESTIONS_PER_SECTION = QUESTIONS_PER_SECTION * 2;

/** Round-robin over shuffled per-chapter pools, so every chapter gets about the same share. */
function spread<T>(pools: T[][], count: number, random: () => number): T[] {
  const queues = pools.map((pool) => shuffle(pool, random));
  const out: T[] = [];
  while (out.length < count && queues.some((q) => q.length > 0)) {
    for (const queue of queues) {
      const next = queue.shift();
      if (next !== undefined && out.length < count) {
        out.push(next);
      }
    }
  }
  return shuffle(out, random);
}

/**
 * A final paper drawing from every chapter test. Questions are rendered with everything
 * learned by the last chapter, since the final comes after all of them.
 */
export function buildFinalTest(random: () => number = Math.random): TestPaper {
  const lastChapterId = rawFiles[rawFiles.length - 1].chapterId;
  const learned = learnedThroughChapter(lastChapterId);
  const render = (text: string) => renderFurigana(text, learned);
  const reading = rawFiles.map((f) => f.reading.map((q) => ({ ...q, sentence: render(q.sentence) })));
  const writing = rawFiles.map((f) =>
    f.writing.map((q) => ({
      ...q,
      sentence: render(q.sentence),
      answer: render(q.answer),
      distractors: q.distractors.map(render),
    })),
  );
  return {
    chapterId: FINAL_TEST_ID,
    reading: spread(reading, FINAL_QUESTIONS_PER_SECTION, random),
    writing: spread(writing, FINAL_QUESTIONS_PER_SECTION, random).map((question) => ({
      question,
      options: shuffle([question.answer, ...question.distractors], random),
    })),
  };
}

/** A fresh paper: up to 10 random questions per section, options shuffled. */
export function buildTest(chapterId: string, random: () => number = Math.random): TestPaper | undefined {
  const file = getChapterTest(chapterId);
  if (!file) {
    return undefined;
  }
  return {
    chapterId,
    reading: shuffle(file.reading, random).slice(0, QUESTIONS_PER_SECTION),
    writing: shuffle(file.writing, random)
      .slice(0, QUESTIONS_PER_SECTION)
      .map((question) => ({ question, options: shuffle([question.answer, ...question.distractors], random) })),
  };
}

function normalizeKana(text: string): string {
  // Leftover romaji ("n") and katakana both become hiragana.
  return wanakana.toHiragana(text.normalize("NFKC").replace(/\s+/gu, ""));
}

export function isReadingCorrect(typed: string, answer: string): boolean {
  const normalized = normalizeKana(typed);
  return normalized !== "" && normalized === normalizeKana(answer);
}

export interface TestAnswers {
  reading: string[];
  /** Chosen option per writing prompt; null when left blank. */
  writing: (string | null)[];
}

export interface TestResult {
  score: number;
  maxScore: number;
  reading: boolean[];
  writing: boolean[];
}

export function gradeTest(paper: TestPaper, answers: TestAnswers): TestResult {
  const reading = paper.reading.map((q, i) => isReadingCorrect(answers.reading[i] ?? "", q.answer));
  const writing = paper.writing.map((p, i) => answers.writing[i] === p.question.answer);
  const correct = [...reading, ...writing].filter(Boolean).length;
  return {
    score: correct * POINTS_PER_QUESTION,
    maxScore: (reading.length + writing.length) * POINTS_PER_QUESTION,
    reading,
    writing,
  };
}
