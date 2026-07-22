import { NextResponse } from "next/server";
import { getMovieDetails } from "@/lib/tmdb/details";
import { posterUrl, backdropUrl } from "@/lib/tmdb/client";
import { ApiError, toErrorResponse } from "@/lib/utils/api-error";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const movieId = Number(id);

    if (!Number.isFinite(movieId)) {
      throw new ApiError("VALIDATION_ERROR", "Invalid movie id.", 400);
    }

    const movie = await getMovieDetails(movieId);

    return NextResponse.json({
      ...movie,
      posterUrl: posterUrl(movie.posterPath),
      backdropUrl: backdropUrl(movie.backdropPath),
    });
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
