"use client";

import { AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { QuestionRenderer } from "@/components/interview/question-renderer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useInterviewStore } from "@/stores/interview-store";

export default function InterviewPage() {
  const router = useRouter();
  const {
    sessionId,
    question,
    progress,
    status,
    error,
    startInterview,
    submitAnswer,
  } = useInterviewStore();

  useEffect(() => {
    if (status === "idle") {
      void startInterview();
    }
  }, [status, startInterview]);

  useEffect(() => {
    if (status === "complete" && sessionId) {
      router.push(`/results/${sessionId}`);
    }
  }, [status, sessionId, router]);

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10 md:px-10">
        <div className="mb-10 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm uppercase tracking-[0.3em] text-muted-foreground"
          >
            MovieMatch
          </Link>
          <div className="w-40">
            <Progress value={progress * 100} className="h-1.5" />
          </div>
        </div>

        <div className="flex flex-1 items-center py-8">
          {error ? (
            <div className="mx-auto max-w-lg space-y-4 text-center">
              <p className="text-destructive">{error}</p>
              <Button onClick={() => void startInterview()}>Try again</Button>
            </div>
          ) : null}

          {!error && question ? (
            <AnimatePresence mode="wait">
              <QuestionRenderer
                question={question}
                loading={status === "loading"}
                onSubmit={(answer) => {
                  void submitAnswer(question.id, answer);
                }}
              />
            </AnimatePresence>
          ) : null}

          {!error && status === "loading" && !question ? (
            <div className="mx-auto text-center text-muted-foreground">
              Preparing your interview...
            </div>
          ) : null}
        </div>
      </main>
  );
}
