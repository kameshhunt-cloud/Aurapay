import { tmdbFetch } from "@/lib/tmdb/client";
import {
  MovieSummary,
  TmdbMovieSummary,
  TmdbPaginatedResponse,
  toMovieSummary,
} from "@/lib/tmdb/types";

export async function searchMovies(query: string): Promise<MovieSummary[]> {
  if (!query.trim()) return [];

  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovieSummary>>(
    "/search/movie",
    {
      query: query.trim(),
      include_adult: false,
      page: 1,
    },
    { cacheTtlSeconds: 3600 },
  );

  return data.results.map(toMovieSummary);
}

export async function getSimilarMovies(movieId: number): Promise<MovieSummary[]> {
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovieSummary>>(
    `/movie/${movieId}/similar`,
    { page: 1 },
  );

  return data.results.map(toMovieSummary);
}
