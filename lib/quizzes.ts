import quizzesCh04 from "@/data/kanji-master-n4/quizzes.ch04.json";
import quizzesCh05 from "@/data/kanji-master-n4/quizzes.ch05.json";
import quizzesCh06 from "@/data/kanji-master-n4/quizzes.ch06.json";
import quizzesCh07 from "@/data/kanji-master-n4/quizzes.ch07.json";
import quizzesCh08 from "@/data/kanji-master-n4/quizzes.ch08.json";
import quizzesCh09 from "@/data/kanji-master-n4/quizzes.ch09.json";
import { type ChapterTestFile, renderChapterTest, shuffle, type TestPaper } from "@/lib/tests";

/**
 * The クイズ pages at the end of each book chapter, kept apart from the achievement-test pools.
 * Same shape as a chapter test; questions keep the book's order.
 */
const rawFiles = [quizzesCh04, quizzesCh05, quizzesCh06, quizzesCh07, quizzesCh08, quizzesCh09] as ChapterTestFile[];
const files = rawFiles.map(renderChapterTest);

/** Quiz data as stored, with reading markup. */
export function getRawChapterQuizzes(): ChapterTestFile[] {
  return rawFiles;
}

export function getChapterQuiz(chapterId: string): ChapterTestFile | undefined {
  return files.find((f) => f.chapterId === chapterId);
}

export function getQuizChapterIds(): string[] {
  return files.map((f) => f.chapterId);
}

/** Every question of the chapter quiz in book order; only the writing options are shuffled. */
export function buildQuiz(chapterId: string, random: () => number = Math.random): TestPaper | undefined {
  const file = getChapterQuiz(chapterId);
  if (!file) {
    return undefined;
  }
  return {
    chapterId,
    reading: file.reading,
    writing: file.writing.map((question) => ({
      question,
      options: shuffle([question.answer, ...question.distractors], random),
    })),
  };
}
