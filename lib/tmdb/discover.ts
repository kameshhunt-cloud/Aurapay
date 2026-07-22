import { tmdbFetch } from "@/lib/tmdb/client";
import {
  DiscoverParams,
  MovieSummary,
  TmdbMovieSummary,
  TmdbPaginatedResponse,
  toMovieSummary,
} from "@/lib/tmdb/types";

export async function discoverMovies(
  params: DiscoverParams,
): Promise<MovieSummary[]> {
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovieSummary>>(
    "/discover/movie",
    {
      include_adult: false,
      "vote_count.gte": 50,
      page: 1,
      ...params,
    },
  );

  return data.results.map(toMovieSummary);
}

export async function discoverMoviesMulti(
  queries: DiscoverParams[],
): Promise<MovieSummary[]> {
  const results = await Promise.all(queries.map((query) => discoverMovies(query)));
  const seen = new Set<number>();
  const merged: MovieSummary[] = [];

  for (const batch of results) {
    for (const movie of batch) {
      if (seen.has(movie.id)) continue;
      seen.add(movie.id);
      merged.push(movie);
    }
  }

  return merged;
}
