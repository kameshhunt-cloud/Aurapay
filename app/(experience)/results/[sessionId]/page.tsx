"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { RecommendationCard } from "@/components/results/recommendation-card";
import { RefineBar } from "@/components/results/refine-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInterviewStore } from "@/stores/interview-store";

export default function ResultsPage() {
  const params = useParams<{ sessionId: string }>();
  const {
    recommendations,
    recommendationsLoading,
    dnaHeadline,
    generateRecommendations,
    refineRecommendations,
    error,
  } = useInterviewStore();

  useEffect(() => {
    if (params.sessionId) {
      useInterviewStore.setState({ sessionId: params.sessionId });
      void generateRecommendations(params.sessionId);
    }
  }, [params.sessionId, generateRecommendations]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-10 md:px-10">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="text-sm uppercase tracking-[0.3em] text-muted-foreground"
            >
              MovieMatch
            </Link>
            <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight md:text-5xl">
              Your picks for tonight
            </h1>
            {dnaHeadline ? (
              <p className="mt-2 text-muted-foreground">{dnaHeadline}</p>
            ) : null}
          </div>
          <Button asChild variant="outline">
            <Link href="/interview">New interview</Link>
          </Button>
        </div>

        <div className="mb-8">
          <RefineBar
            loading={recommendationsLoading}
            onRefine={(refinement) =>
              void refineRecommendations(refinement, params.sessionId)
            }
          />
        </div>

        {error ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-destructive">
            {error}
          </div>
        ) : null}

        {recommendationsLoading && recommendations.length === 0 ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-56 w-full rounded-3xl" />
            ))}
          </div>
        ) : null}

        <div className="space-y-6">
          {recommendations.map((recommendation, index) => (
            <RecommendationCard
              key={recommendation.tmdbId}
              recommendation={recommendation}
              index={index}
            />
          ))}
        </div>

        {!recommendationsLoading && recommendations.length === 0 && !error ? (
          <div className="rounded-2xl border border-border/60 bg-card/30 p-8 text-center">
            <p className="text-muted-foreground">
              No recommendations found. Try refining your mood or starting a new
              interview.
            </p>
          </div>
        ) : null}
      </main>
  );
}
