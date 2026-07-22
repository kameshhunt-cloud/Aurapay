import { z } from "zod";
import {
  DNA_VERSION,
  EMOTIONS,
  GENRE_VETO_OPTIONS,
} from "@/lib/dna/constants";

export const watchWithSchema = z.enum(["solo", "date", "family", "friends"]);
export const energySchema = z.enum(["low", "medium", "high"]);
export const familiaritySchema = z.enum(["hidden_gem", "well_known", "any"]);
export const valenceSchema = z.enum(["light", "dark", "neutral"]);
export const emotionSchema = z.enum(EMOTIONS);

export const movieDnaSchema = z.object({
  version: z.literal(DNA_VERSION),
  sessionId: z.string().uuid(),
  emotional: z.object({
    primary: emotionSchema.nullable(),
    secondary: z.array(emotionSchema),
    intensity: z.number().min(1).max(10),
    valence: valenceSchema,
  }),
  context: z.object({
    watchWith: watchWithSchema.nullable(),
    energy: energySchema.nullable(),
    familiarity: familiaritySchema,
  }),
  constraints: z.object({
    runtimeMax: z.number().int().positive().nullable(),
    yearRange: z.tuple([z.number(), z.number()]).nullable(),
    languages: z.array(z.string()),
    excludeGenres: z.array(z.number()),
    preferGenres: z.array(z.number()),
  }),
  taste: z.object({
    referenceLikes: z.array(z.number()),
    referenceDislikes: z.array(z.number()),
    themeKeywords: z.array(z.string()),
  }),
  confidence: z.object({
    emotional: z.number().min(0).max(1),
    context: z.number().min(0).max(1),
    constraints: z.number().min(0).max(1),
    taste: z.number().min(0).max(1),
  }),
  meta: z.object({
    turnCount: z.number().int().min(0),
    askedQuestionIds: z.array(z.string()),
    completedAt: z.string().datetime().nullable(),
  }),
});

export type MovieDNA = z.infer<typeof movieDnaSchema>;
export type WatchWith = z.infer<typeof watchWithSchema>;
export type Energy = z.infer<typeof energySchema>;
export type Familiarity = z.infer<typeof familiaritySchema>;
export type Valence = z.infer<typeof valenceSchema>;
export type Emotion = z.infer<typeof emotionSchema>;

export const genreVetoAnswerSchema = z.object({
  excludeGenres: z.array(
    z.number().refine((id) => GENRE_VETO_OPTIONS.some((g) => g.id === id)),
  ),
});
