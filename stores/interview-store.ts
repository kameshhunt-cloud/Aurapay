import { create } from "zustand";
import type { QuestionPayload } from "@/lib/interview/engine";
import type {
  AnswerInterviewResponse,
  RecommendationDTO,
  StartInterviewResponse,
} from "@/types/api";

interface InterviewState {
  sessionId: string | null;
  question: QuestionPayload | null;
  progress: number;
  status: "idle" | "loading" | "continue" | "complete" | "error";
  error: string | null;
  dnaHeadline: string | null;
  recommendations: RecommendationDTO[];
  recommendationsLoading: boolean;

  startInterview: () => Promise<void>;
  submitAnswer: (questionId: string, answer: unknown) => Promise<void>;
  generateRecommendations: (sessionIdOverride?: string) => Promise<void>;
  refineRecommendations: (
    refinement: "lighter" | "darker" | "shorter" | "more_popular" | "surprise",
    sessionIdOverride?: string,
  ) => Promise<void>;
  reset: () => void;
}

export const useInterviewStore = create<InterviewState>((set, get) => ({
  sessionId: null,
  question: null,
  progress: 0,
  status: "idle",
  error: null,
  dnaHeadline: null,
  recommendations: [],
  recommendationsLoading: false,

  startInterview: async () => {
    set({ status: "loading", error: null });

    try {
      const response = await fetch("/api/interview/start", { method: "POST" });
      const data = (await response.json()) as
        | StartInterviewResponse
        | { error: { message: string } };

      if (!response.ok) {
        throw new Error(
          "error" in data ? data.error.message : "Failed to start interview",
        );
      }

      const success = data as StartInterviewResponse;
      set({
        sessionId: success.sessionId,
        question: success.question,
        progress: success.progress,
        status: "continue",
      });
    } catch (error) {
      set({
        status: "error",
        error:
          error instanceof Error ? error.message : "Failed to start interview",
      });
    }
  },

  submitAnswer: async (questionId, answer) => {
    const { sessionId } = get();
    if (!sessionId) return;

    set({ status: "loading", error: null });

    try {
      const response = await fetch("/api/interview/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, questionId, answer }),
      });

      const data = (await response.json()) as
        | AnswerInterviewResponse
        | { error: { message: string } };

      if (!response.ok) {
        throw new Error(
          "error" in data ? data.error.message : "Failed to submit answer",
        );
      }

      const success = data as AnswerInterviewResponse;
      set({
        question: success.question,
        progress: success.progress,
        status: success.status,
        dnaHeadline: success.dnaHeadline ?? get().dnaHeadline,
      });
    } catch (error) {
      set({
        status: "error",
        error:
          error instanceof Error ? error.message : "Failed to submit answer",
      });
    }
  },

  generateRecommendations: async (sessionIdOverride) => {
    const sessionId = sessionIdOverride ?? get().sessionId;
    if (!sessionId) return;

    set({ recommendationsLoading: true, error: null });

    try {
      const response = await fetch("/api/recommendations/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });

      const data = (await response.json()) as
        | { recommendations: RecommendationDTO[]; dnaSummary: { headline: string } }
        | { error: { message: string } };

      if (!response.ok) {
        throw new Error(
          "error" in data ? data.error.message : "Failed to generate recommendations",
        );
      }

      set({
        recommendations: data.recommendations,
        dnaHeadline: data.dnaSummary.headline,
        recommendationsLoading: false,
      });
    } catch (error) {
      set({
        recommendationsLoading: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate recommendations",
      });
    }
  },

  refineRecommendations: async (refinement, sessionIdOverride) => {
    const sessionId = sessionIdOverride ?? get().sessionId;
    if (!sessionId) return;

    set({ recommendationsLoading: true, error: null });

    try {
      const response = await fetch("/api/recommendations/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, refinement }),
      });

      const data = (await response.json()) as
        | { recommendations: RecommendationDTO[]; dnaSummary: { headline: string } }
        | { error: { message: string } };

      if (!response.ok) {
        throw new Error(
          "error" in data ? data.error.message : "Failed to refine recommendations",
        );
      }

      set({
        recommendations: data.recommendations,
        dnaHeadline: data.dnaSummary.headline,
        recommendationsLoading: false,
      });
    } catch (error) {
      set({
        recommendationsLoading: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to refine recommendations",
      });
    }
  },

  reset: () =>
    set({
      sessionId: null,
      question: null,
      progress: 0,
      status: "idle",
      error: null,
      dnaHeadline: null,
      recommendations: [],
      recommendationsLoading: false,
    }),
}));
