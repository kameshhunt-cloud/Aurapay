import {
  dnaToDiscoverQueries,
  dnaToHeadline,
  derivePreferGenres,
} from "@/lib/dna/engine";
import type { MovieDNA } from "@/lib/dna/schema";
import { getMovieDetailsBatch } from "@/lib/tmdb/details";
import { discoverMoviesMulti } from "@/lib/tmdb/discover";
import { getSimilarMovies } from "@/lib/tmdb/search";
import type { MovieSummary } from "@/lib/tmdb/types";

export interface ScoredMovie {
  movie: MovieSummary;
  score: number;
  reasons: string[];
}

export interface RecommendationResult {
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

const MIN_CANDIDATES = 20;

export async function buildCandidatePool(dna: MovieDNA): Promise<MovieSummary[]> {
  const queries = dnaToDiscoverQueries(dna);
  const discovered = await discoverMoviesMulti(queries);

  const referenceSimilar: MovieSummary[] = [];
  for (const movieId of dna.taste.referenceLikes.slice(0, 2)) {
    const similar = await getSimilarMovies(movieId);
    referenceSimilar.push(...similar.slice(0, 10));
  }

  const seen = new Set<number>();
  const merged: MovieSummary[] = [];

  for (const movie of [...discovered, ...referenceSimilar]) {
    if (seen.has(movie.id)) continue;
    if (dna.taste.referenceDislikes.includes(movie.id)) continue;
    if (dna.constraints.excludeGenres.some((g) => movie.genreIds.includes(g))) {
      continue;
    }
    seen.add(movie.id);
    merged.push(movie);
  }

  return merged;
}

export function preRankCandidates(
  dna: MovieDNA,
  candidates: MovieSummary[],
): ScoredMovie[] {
  const preferGenres = derivePreferGenres(dna);

  return candidates
    .map((movie) => {
      let score = 0;
      const reasons: string[] = [];

      const genreOverlap = movie.genreIds.filter((id) =>
        preferGenres.includes(id),
      ).length;
      score += genreOverlap * 12;
      if (genreOverlap > 0) {
        reasons.push("Matches your mood genres");
      }

      if (dna.context.familiarity === "well_known") {
        score += Math.min(movie.popularity / 10, 15);
        if (movie.popularity > 50) reasons.push("Popular pick");
      }

      if (dna.context.familiarity === "hidden_gem") {
        score += movie.voteAverage * 2;
        if (movie.voteAverage >= 7.5) reasons.push("Critically loved hidden gem");
      }

      if (dna.emotional.intensity >= 7 && movie.genreIds.includes(53)) {
        score += 8;
        reasons.push("High-intensity thriller energy");
      }

      if (dna.emotional.intensity <= 4 && movie.genreIds.includes(35)) {
        score += 6;
        reasons.push("Light and easy tone");
      }

      if (dna.taste.referenceLikes.length > 0) {
        score += Math.min(movie.voteAverage, 8);
      }

      score += movie.voteAverage;

      return { movie, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}

function buildExplanation(
  dna: MovieDNA,
  scored: ScoredMovie,
  rank: number,
): string {
  const headline = dnaToHeadline(dna);
  const topReason = scored.reasons[0] ?? "Aligns with your Movie DNA";
  return `#${rank} for tonight: ${topReason}. Tailored for ${headline}.`;
}

export async function generateRecommendations(
  dna: MovieDNA,
  limit = 5,
): Promise<RecommendationResult[]> {
  const candidates = await buildCandidatePool(dna);

  if (candidates.length === 0) {
    return [];
  }

  const ranked = preRankCandidates(dna, candidates).slice(
    0,
    Math.max(limit, MIN_CANDIDATES),
  );
  const top = ranked.slice(0, limit);
  const details = await getMovieDetailsBatch(top.map((item) => item.movie.id));

  return top.map((scored, index) => {
    const detail = details.find((item) => item.id === scored.movie.id);
    return {
      tmdbId: scored.movie.id,
      title: scored.movie.title,
      overview: scored.movie.overview,
      posterPath: scored.movie.posterPath,
      backdropPath: scored.movie.backdropPath,
      releaseDate: scored.movie.releaseDate,
      voteAverage: scored.movie.voteAverage,
      rank: index + 1,
      matchScore: Math.min(0.99, scored.score / 100),
      explanation: buildExplanation(dna, scored, index + 1),
      genres: detail?.genres.map((genre) => genre.name) ?? [],
      runtime: detail?.runtime ?? null,
    };
  });
}
