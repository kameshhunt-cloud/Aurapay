import { z } from "zod";
import { EMOTIONS } from "@/lib/dna/constants";

export const startInterviewResponseSchema = z.object({
  sessionId: z.string().uuid(),
  question: z.object({
    id: z.string(),
    type: z.string(),
    prompt: z.string(),
    subtitle: z.string().optional(),
    options: z
      .array(
        z.object({
          value: z.string(),
          label: z.string(),
          description: z.string().optional(),
        }),
      )
      .optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    step: z.number().optional(),
    defaultValue: z.number().optional(),
  }),
  progress: z.number(),
});

export const answerInterviewRequestSchema = z.object({
  sessionId: z.string().uuid(),
  questionId: z.string(),
  answer: z.unknown(),
});

export const answerInterviewResponseSchema = z.object({
  status: z.enum(["continue", "complete"]),
  question: startInterviewResponseSchema.shape.question.nullable(),
  progress: z.number(),
  dnaHeadline: z.string().optional(),
});

export const generateRecommendationsRequestSchema = z.object({
  sessionId: z.string().uuid(),
});

export const refineRecommendationsRequestSchema = z.object({
  sessionId: z.string().uuid(),
  refinement: z.enum([
    "lighter",
    "darker",
    "shorter",
    "more_popular",
    "surprise",
  ]),
});

export const interviewAnswerSchemas = {
  emotion_primary: z.object({
    emotion: z.enum(EMOTIONS),
  }),
  watch_context: z.object({
    watchWith: z.enum(["solo", "date", "family", "friends"]),
  }),
  energy_level: z.object({
    energy: z.enum(["low", "medium", "high"]),
  }),
  intensity_slider: z.object({
    intensity: z.number().int().min(1).max(10),
  }),
  binary_preference: z.object({
    secondary: z.enum(EMOTIONS),
  }),
  constraint_runtime: z.object({
    runtimeMax: z.number().int().positive().nullable(),
  }),
  genre_veto: z.object({
    excludeGenres: z.array(z.number()),
  }),
  movie_reference: z.object({
    referenceLikes: z.array(z.number()),
  }),
} as const;

export type StartInterviewResponse = z.infer<typeof startInterviewResponseSchema>;
export type AnswerInterviewRequest = z.infer<typeof answerInterviewRequestSchema>;
export type AnswerInterviewResponse = z.infer<typeof answerInterviewResponseSchema>;
export type GenerateRecommendationsRequest = z.infer<
  typeof generateRecommendationsRequestSchema
>;
export type RefineRecommendationsRequest = z.infer<
  typeof refineRecommendationsRequestSchema
>;

export interface RecommendationDTO {
  tmdbId: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  rank: number;
  matchScore: number;
  explanation: string;
  genres: string[];
  runtime: number | null;
}

export interface GenerateRecommendationsResponse {
  recommendations: RecommendationDTO[];
  dnaSummary: {
    headline: string;
  };
}
