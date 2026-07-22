import { NextResponse } from "next/server";
import { searchMovies } from "@/lib/tmdb/search";
import { ApiError, toErrorResponse } from "@/lib/utils/api-error";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.trim().length < 2) {
      throw new ApiError(
        "VALIDATION_ERROR",
        "Search query must be at least 2 characters.",
        400,
      );
    }

    const results = await searchMovies(query);
    return NextResponse.json({ results: results.slice(0, 8) });
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
