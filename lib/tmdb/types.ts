export interface TmdbMovieSummary {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbMovieDetail extends Omit<TmdbMovieSummary, "genre_ids"> {
  genres: TmdbGenre[];
  runtime: number | null;
  tagline: string | null;
  status: string;
}

export interface TmdbPaginatedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface DiscoverParams {
  with_genres?: string;
  without_genres?: string;
  "primary_release_date.gte"?: string;
  "primary_release_date.lte"?: string;
  "with_runtime.lte"?: number;
  "with_runtime.gte"?: number;
  sort_by?: string;
  include_adult?: boolean;
  "vote_count.gte"?: number;
  "vote_average.gte"?: number;
  with_original_language?: string;
  page?: number;
}

export interface MovieSummary {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  voteCount: number;
  popularity: number;
  genreIds: number[];
  originalLanguage: string;
}

export interface MovieDetail extends MovieSummary {
  genres: TmdbGenre[];
  runtime: number | null;
  tagline: string | null;
}

export function toMovieSummary(movie: TmdbMovieSummary): MovieSummary {
  return {
    id: movie.id,
    title: movie.title,
    overview: movie.overview,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    releaseDate: movie.release_date,
    voteAverage: movie.vote_average,
    voteCount: movie.vote_count,
    popularity: movie.popularity,
    genreIds: movie.genre_ids,
    originalLanguage: movie.original_language,
  };
}

export function toMovieDetail(movie: TmdbMovieDetail): MovieDetail {
  return {
    ...toMovieSummary(movie),
    genres: movie.genres,
    runtime: movie.runtime,
    tagline: movie.tagline,
  };
}
