"use client";

import { useState } from "react";

import { AppShell } from "@/components/app-shell";
import { TestPaperForm } from "@/components/tests/test-paper";
import { TestResults } from "@/components/tests/test-results";
import { Button } from "@/components/ui/button";
import { chapterTitle, getChapterById } from "@/lib/curriculum";
import { buildQuiz, getChapterQuiz, getQuizChapterIds } from "@/lib/quizzes";
import { gradeTest, type TestAnswers, type TestPaper, type TestResult } from "@/lib/tests";

type View =
  | { kind: "pick" }
  | { kind: "taking"; paper: TestPaper }
  | { kind: "done"; paper: TestPaper; answers: TestAnswers; result: TestResult };

export default function QuizzesPage() {
  const [view, setView] = useState<View>({ kind: "pick" });

  // Options are shuffled on click, so the random order never runs during prerender.
  function start(chapterId: string) {
    const paper = buildQuiz(chapterId);
    if (!paper) {
      return;
    }
    setView({ kind: "taking", paper });
    window.scrollTo({ top: 0 });
  }

  function submit(paper: TestPaper, answers: TestAnswers) {
    setView({ kind: "done", paper, answers, result: gradeTest(paper, answers) });
    window.scrollTo({ top: 0 });
  }

  const chapter = view.kind === "pick" ? undefined : getChapterById(view.paper.chapterId);

  return (
    <AppShell className="gap-5 sm:gap-7">
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] sm:text-[34px]">
          {chapter ? <span lang="ja">{chapterTitle(chapter)} クイズ</span> : "Quizzes"}
        </h1>
        <p className="m-0 text-text-2">
          {view.kind === "pick"
            ? "As クイズ do fim de cada capítulo do livro, com todas as questões na ordem do livro."
            : view.kind === "taking"
              ? "Responda tudo e entregue no final para ver a correção."
              : "Resultado da クイズ."}
        </p>
      </div>

      {view.kind === "pick" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {getQuizChapterIds().map((id) => {
            const c = getChapterById(id);
            const file = getChapterQuiz(id);
            if (!c || !file) {
              return null;
            }
            return (
              <section key={id} className="flex flex-col gap-4 rounded-[18px] border border-line bg-surface-1 p-5">
                <div className="flex flex-col gap-1">
                  <h2 lang="ja" className="m-0 text-xl font-bold">
                    {chapterTitle(c)}
                  </h2>
                  <p className="m-0 text-sm text-text-2">{c.titlePt}</p>
                  <p className="m-0 text-sm text-text-3 tabular-nums">
                    {file.reading.length} leituras · {file.writing.length} escritas
                  </p>
                </div>
                <Button variant="primary" onClick={() => start(id)}>
                  Começar クイズ
                </Button>
              </section>
            );
          })}
        </div>
      ) : null}

      {view.kind === "taking" ? (
        <TestPaperForm paper={view.paper} onSubmit={(answers) => submit(view.paper, answers)} />
      ) : null}

      {view.kind === "done" ? (
        <TestResults
          paper={view.paper}
          answers={view.answers}
          result={view.result}
          retakeLabel="Refazer クイズ"
          exitLabel="Voltar às クイズ"
          onRetake={() => start(view.paper.chapterId)}
          onExit={() => setView({ kind: "pick" })}
        />
      ) : null}
    </AppShell>
  );
}
