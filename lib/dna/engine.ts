import {
  CONFIDENCE_THRESHOLD,
  EMOTION_GENRE_WEIGHTS,
  TMDB_GENRES,
} from "@/lib/dna/constants";
import type { MovieDNA } from "@/lib/dna/schema";
import type { DiscoverParams } from "@/lib/tmdb/types";

function currentYear(): number {
  return new Date().getFullYear();
}

export function createDNA(sessionId: string): MovieDNA {
  return {
    version: "1.0",
    sessionId,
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

export function getOverallConfidence(dna: MovieDNA): number {
  const { emotional, context, constraints, taste } = dna.confidence;
  return (emotional + context + constraints + taste) / 4;
}

export function isInterviewComplete(dna: MovieDNA): boolean {
  if (dna.meta.completedAt) return true;
  if (!dna.emotional.primary) return false;

  const overall = getOverallConfidence(dna);
  return overall >= CONFIDENCE_THRESHOLD;
}

export function markInterviewComplete(dna: MovieDNA): MovieDNA {
  return {
    ...dna,
    meta: {
      ...dna.meta,
      completedAt: new Date().toISOString(),
    },
  };
}

export function derivePreferGenres(dna: MovieDNA): number[] {
  const genres = new Set<number>(dna.constraints.preferGenres);

  if (dna.emotional.primary) {
    for (const genreId of EMOTION_GENRE_WEIGHTS[dna.emotional.primary]) {
      genres.add(genreId);
    }
  }

  for (const emotion of dna.emotional.secondary) {
    for (const genreId of EMOTION_GENRE_WEIGHTS[emotion]) {
      genres.add(genreId);
    }
  }

  if (dna.context.energy === "low") {
    genres.add(TMDB_GENRES.DRAMA);
    genres.add(TMDB_GENRES.COMEDY);
  }

  if (dna.context.energy === "high") {
    genres.add(TMDB_GENRES.ACTION);
    genres.add(TMDB_GENRES.THRILLER);
  }

  if (dna.context.watchWith === "family") {
    genres.add(TMDB_GENRES.FAMILY);
    genres.add(TMDB_GENRES.ANIMATION);
  }

  if (dna.emotional.valence === "light") {
    genres.delete(TMDB_GENRES.HORROR);
  }

  if (dna.emotional.valence === "dark") {
    genres.add(TMDB_GENRES.THRILLER);
    genres.add(TMDB_GENRES.DRAMA);
  }

  return [...genres].filter(
    (genreId) => !dna.constraints.excludeGenres.includes(genreId),
  );
}

export function dnaToDiscoverQueries(dna: MovieDNA): DiscoverParams[] {
  const preferGenres = derivePreferGenres(dna);
  const excludeGenres = dna.constraints.excludeGenres;
  const year = currentYear();

  const base: DiscoverParams = {
    include_adult: false,
    "vote_count.gte": 100,
    without_genres: excludeGenres.length
      ? excludeGenres.join(",")
      : undefined,
    "with_runtime.lte": dna.constraints.runtimeMax ?? undefined,
    with_original_language:
      dna.constraints.languages.length === 1
        ? dna.constraints.languages[0]
        : undefined,
  };

  if (dna.constraints.yearRange) {
    base["primary_release_date.gte"] = `${dna.constraints.yearRange[0]}-01-01`;
    base["primary_release_date.lte"] = `${dna.constraints.yearRange[1]}-12-31`;
  }

  const queries: DiscoverParams[] = [];

  if (preferGenres.length > 0) {
    queries.push({
      ...base,
      with_genres: preferGenres.slice(0, 3).join(","),
      sort_by:
        dna.context.familiarity === "hidden_gem"
          ? "vote_average.desc"
          : "popularity.desc",
      "vote_average.gte":
        dna.context.familiarity === "hidden_gem" ? 7 : undefined,
    });
  }

  queries.push({
    ...base,
    sort_by:
      dna.context.familiarity === "well_known"
        ? "popularity.desc"
        : "vote_average.desc",
    "primary_release_date.gte": base["primary_release_date.gte"] ?? `${year - 25}-01-01`,
  });

  if (dna.emotional.intensity >= 7) {
    queries.push({
      ...base,
      with_genres: `${TMDB_GENRES.THRILLER},${TMDB_GENRES.ACTION}`,
      sort_by: "popularity.desc",
    });
  }

  if (dna.emotional.intensity <= 4) {
    queries.push({
      ...base,
      with_genres: `${TMDB_GENRES.DRAMA},${TMDB_GENRES.COMEDY}`,
      sort_by: "vote_average.desc",
    });
  }

  return queries;
}

export function dnaToHeadline(dna: MovieDNA): string {
  const parts: string[] = [];

  if (dna.emotional.primary) {
    parts.push(dna.emotional.primary.toLowerCase().replace("_", " "));
  }

  if (dna.context.energy) {
    parts.push(`${dna.context.energy} energy`);
  }

  if (dna.context.watchWith) {
    parts.push(`${dna.context.watchWith} viewing`);
  }

  if (dna.constraints.runtimeMax) {
    parts.push(`under ${dna.constraints.runtimeMax} min`);
  }

  return parts.length > 0
    ? parts.join(" · ")
    : "Your cinematic mood profile";
}

export function applyRefinement(
  dna: MovieDNA,
  refinement: "lighter" | "darker" | "shorter" | "more_popular" | "surprise",
): MovieDNA {
  const next = structuredClone(dna);

  switch (refinement) {
    case "lighter":
      next.emotional.valence = "light";
      next.constraints.excludeGenres = [
        ...new Set([...next.constraints.excludeGenres, TMDB_GENRES.HORROR]),
      ];
      next.confidence.constraints = Math.min(1, next.confidence.constraints + 0.1);
      break;
    case "darker":
      next.emotional.valence = "dark";
      next.confidence.emotional = Math.min(1, next.confidence.emotional + 0.1);
      break;
    case "shorter":
      next.constraints.runtimeMax = next.constraints.runtimeMax
        ? Math.max(90, next.constraints.runtimeMax - 30)
        : 120;
      next.confidence.constraints = Math.min(1, next.confidence.constraints + 0.15);
      break;
    case "more_popular":
      next.context.familiarity = "well_known";
      next.confidence.context = Math.min(1, next.confidence.context + 0.1);
      break;
    case "surprise":
      next.context.familiarity = "hidden_gem";
      next.taste.referenceLikes = [];
      next.confidence.taste = Math.max(0, next.confidence.taste - 0.1);
      break;
  }

  return next;
}
