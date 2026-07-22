import { tmdbFetch } from "@/lib/tmdb/client";
import {
  MovieDetail,
  TmdbMovieDetail,
  toMovieDetail,
} from "@/lib/tmdb/types";

export async function getMovieDetails(movieId: number): Promise<MovieDetail> {
  const data = await tmdbFetch<TmdbMovieDetail>(`/movie/${movieId}`);
  return toMovieDetail(data);
}

export async function getMovieDetailsBatch(
  movieIds: number[],
): Promise<MovieDetail[]> {
  const uniqueIds = [...new Set(movieIds)];
  return Promise.all(uniqueIds.map((id) => getMovieDetails(id)));
}
