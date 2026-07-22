import {
  EMOTION_DESCRIPTIONS,
  EMOTION_LABELS,
  EMOTIONS,
  GENRE_VETO_OPTIONS,
  MAX_INTERVIEW_TURNS,
} from "@/lib/dna/constants";
import {
  getOverallConfidence,
  isInterviewComplete,
} from "@/lib/dna/engine";
import type { MovieDNA } from "@/lib/dna/schema";
import { applyAnswerToDna } from "@/lib/interview/reducers";

export type QuestionType =
  | "emotion_primary"
  | "intensity_slider"
  | "watch_context"
  | "energy_level"
  | "binary_preference"
  | "movie_reference"
  | "constraint_runtime"
  | "genre_veto";

export interface QuestionOption {
  value: string;
  label: string;
  description?: string;
}

export interface QuestionPayload {
  id: string;
  type: QuestionType;
  prompt: string;
  subtitle?: string;
  options?: QuestionOption[];
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
}

export interface QuestionDefinition {
  id: string;
  type: QuestionType;
  prompt: string;
  subtitle?: string;
  targetDimension: keyof MovieDNA["confidence"];
  informationGain: number;
  prerequisite?: (dna: MovieDNA) => boolean;
  build: (dna: MovieDNA) => QuestionPayload;
}

const WATCH_WITH_OPTIONS: QuestionOption[] = [
  { value: "solo", label: "Just me", description: "A personal pick" },
  { value: "date", label: "Date night", description: "Romantic or impressive" },
  { value: "family", label: "Family", description: "Comfortable for everyone" },
  { value: "friends", label: "Friends", description: "Fun and shareable" },
];

const ENERGY_OPTIONS: QuestionOption[] = [
  { value: "low", label: "Low", description: "Cozy, easy viewing" },
  { value: "medium", label: "Medium", description: "Engaged but relaxed" },
  { value: "high", label: "High", description: "Full attention required" },
];

export const QUESTION_BANK: QuestionDefinition[] = [
  {
    id: "emotion_primary",
    type: "emotion_primary",
    prompt: "How do you want to feel tonight?",
    subtitle: "Choose the mood that matters most right now.",
    targetDimension: "emotional",
    informationGain: 0.95,
    build: () => ({
      id: "emotion_primary",
      type: "emotion_primary",
      prompt: "How do you want to feel tonight?",
      subtitle: "Choose the mood that matters most right now.",
      options: EMOTIONS.map((emotion) => ({
        value: emotion,
        label: EMOTION_LABELS[emotion],
        description: EMOTION_DESCRIPTIONS[emotion],
      })),
    }),
  },
  {
    id: "watch_context",
    type: "watch_context",
    prompt: "Who's watching?",
    subtitle: "Context shapes the perfect recommendation.",
    targetDimension: "context",
    informationGain: 0.75,
    prerequisite: (dna) => Boolean(dna.emotional.primary),
    build: () => ({
      id: "watch_context",
      type: "watch_context",
      prompt: "Who's watching?",
      subtitle: "Context shapes the perfect recommendation.",
      options: WATCH_WITH_OPTIONS,
    }),
  },
  {
    id: "energy_level",
    type: "energy_level",
    prompt: "What's your energy level?",
    subtitle: "Be honest — there's no wrong answer.",
    targetDimension: "context",
    informationGain: 0.7,
    prerequisite: (dna) => Boolean(dna.context.watchWith),
    build: () => ({
      id: "energy_level",
      type: "energy_level",
      prompt: "What's your energy level?",
      subtitle: "Be honest — there's no wrong answer.",
      options: ENERGY_OPTIONS,
    }),
  },
  {
    id: "intensity_slider",
    type: "intensity_slider",
    prompt: "How intense should it be?",
    subtitle: "From gentle and soothing to edge-of-your-seat.",
    targetDimension: "emotional",
    informationGain: 0.65,
    prerequisite: (dna) => Boolean(dna.emotional.primary),
    build: () => ({
      id: "intensity_slider",
      type: "intensity_slider",
      prompt: "How intense should it be?",
      subtitle: "From gentle and soothing to edge-of-your-seat.",
      min: 1,
      max: 10,
      step: 1,
      defaultValue: 5,
    }),
  },
  {
    id: "binary_preference",
    type: "binary_preference",
    prompt: "Laugh or feel deeply?",
    subtitle: "We'll balance your primary mood with this nuance.",
    targetDimension: "emotional",
    informationGain: 0.55,
    prerequisite: (dna) =>
      Boolean(dna.emotional.primary) && dna.emotional.secondary.length === 0,
    build: () => ({
      id: "binary_preference",
      type: "binary_preference",
      prompt: "Laugh or feel deeply?",
      subtitle: "We'll balance your primary mood with this nuance.",
      options: [
        { value: "LAUGH", label: "Make me laugh" },
        { value: "MELANCHOLY", label: "Make me feel" },
      ],
    }),
  },
  {
    id: "constraint_runtime",
    type: "constraint_runtime",
    prompt: "Any time limit tonight?",
    subtitle: "Optional — skip if you're open to anything.",
    targetDimension: "constraints",
    informationGain: 0.45,
    prerequisite: (dna) => dna.confidence.context >= 0.4,
    build: () => ({
      id: "constraint_runtime",
      type: "constraint_runtime",
      prompt: "Any time limit tonight?",
      subtitle: "Optional — skip if you're open to anything.",
      options: [
        { value: "90", label: "Under 90 min" },
        { value: "120", label: "Under 2 hours" },
        { value: "none", label: "No limit" },
      ],
    }),
  },
  {
    id: "genre_veto",
    type: "genre_veto",
    prompt: "Anything to avoid?",
    subtitle: "Select genres you'd rather skip.",
    targetDimension: "constraints",
    informationGain: 0.5,
    prerequisite: (dna) => dna.confidence.emotional >= 0.5,
    build: () => ({
      id: "genre_veto",
      type: "genre_veto",
      prompt: "Anything to avoid?",
      subtitle: "Select genres you'd rather skip.",
      options: GENRE_VETO_OPTIONS.map((genre) => ({
        value: String(genre.id),
        label: genre.label,
      })),
    }),
  },
  {
    id: "movie_reference",
    type: "movie_reference",
    prompt: "Name a movie that matches the vibe",
    subtitle: "Optional — helps us calibrate your taste.",
    targetDimension: "taste",
    informationGain: 0.6,
    prerequisite: (dna) => dna.confidence.emotional >= 0.6,
    build: () => ({
      id: "movie_reference",
      type: "movie_reference",
      prompt: "Name a movie that matches the vibe",
      subtitle: "Optional — helps us calibrate your taste.",
    }),
  },
];

export function getFirstQuestion(): QuestionPayload {
  return QUESTION_BANK[0].build(createPlaceholderDna());
}

function createPlaceholderDna(): MovieDNA {
  return {
    version: "1.0",
    sessionId: "00000000-0000-0000-0000-000000000000",
    emotional: {
      primary: null,
      secondary: [],
      intensity: 5,
      valence: "neutral",
    },
    context: {
      watchWith: null,
      energy: null,
      familiarity: "any",
    },
    constraints: {
      runtimeMax: null,
      yearRange: null,
      languages: [],
      excludeGenres: [],
      preferGenres: [],
    },
    taste: {
      referenceLikes: [],
      referenceDislikes: [],
      themeKeywords: [],
    },
    confidence: {
      emotional: 0,
      context: 0,
      constraints: 0,
      taste: 0,
    },
    meta: {
      turnCount: 0,
      askedQuestionIds: [],
      completedAt: null,
    },
  };
}

export function getNextQuestion(dna: MovieDNA): QuestionPayload | null {
  if (isInterviewComplete(dna)) return null;
  if (dna.meta.turnCount >= MAX_INTERVIEW_TURNS) return null;

  const candidates = QUESTION_BANK.filter((question) => {
    if (dna.meta.askedQuestionIds.includes(question.id)) return false;
    if (question.prerequisite && !question.prerequisite(dna)) return false;
    return true;
  });

  if (candidates.length === 0) return null;

  const scored = candidates.map((question) => {
    const confidenceGap = 1 - dna.confidence[question.targetDimension];
    return {
      question,
      score: confidenceGap * question.informationGain,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].question.build(dna);
}

export function processAnswer(
  dna: MovieDNA,
  questionId: string,
  answer: unknown,
): MovieDNA {
  const updated = applyAnswerToDna(dna, questionId, answer);
  return {
    ...updated,
    meta: {
      ...updated.meta,
      turnCount: updated.meta.turnCount + 1,
      askedQuestionIds: [...updated.meta.askedQuestionIds, questionId],
    },
  };
}

export function getInterviewProgress(dna: MovieDNA): number {
  return Math.min(1, getOverallConfidence(dna) / 0.72);
}

export function findQuestionDefinition(
  questionId: string,
): QuestionDefinition | undefined {
  return QUESTION_BANK.find((question) => question.id === questionId);
}
