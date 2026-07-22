import { cacheGet, cacheSet } from "@/lib/cache/memory";
import { env } from "@/lib/config/env";
import { ApiError } from "@/lib/utils/api-error";
import { logger } from "@/lib/utils/logger";

const DEFAULT_CACHE_TTL = 60 * 60 * 24;

interface TmdbFetchOptions {
  cacheTtlSeconds?: number;
  skipCache?: boolean;
}

export async function tmdbFetch<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
  options: TmdbFetchOptions = {},
): Promise<T> {
  const searchParams = new URLSearchParams({ api_key: env.TMDB_API_KEY });

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      searchParams.set(key, String(value));
    }
  }

  const url = `${env.TMDB_BASE_URL}${path}?${searchParams.toString()}`;
  const cacheKey = `tmdb:${path}?${searchParams.toString()}`;

  if (!options.skipCache) {
    const cached = await cacheGet<T>(cacheKey);
    if (cached) return cached;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      next: { revalidate: options.cacheTtlSeconds ?? DEFAULT_CACHE_TTL },
    });

    if (response.status === 429) {
      throw new ApiError(
        "TMDB_UNAVAILABLE",
        "TMDB rate limit exceeded. Please try again shortly.",
        503,
      );
    }

    if (!response.ok) {
      logger.error("TMDB request failed", {
        path,
        status: response.status,
      });
      throw new ApiError(
        "TMDB_UNAVAILABLE",
        "Unable to fetch movie data.",
        502,
      );
    }

    const data = (await response.json()) as T;
    await cacheSet(cacheKey, data, options.cacheTtlSeconds ?? DEFAULT_CACHE_TTL);
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError(
        "TMDB_UNAVAILABLE",
        "Movie data request timed out.",
        504,
      );
    }

    logger.error("TMDB request error", {
      path,
      error: error instanceof Error ? error.message : "unknown",
    });
    throw new ApiError(
      "TMDB_UNAVAILABLE",
      "Unable to reach the movie database.",
      502,
    );
  } finally {
    clearTimeout(timeout);
  }
}

export function posterUrl(
  path: string | null,
  size: "w185" | "w342" | "w500" | "w780" | "original" = "w500",
): string | null {
  if (!path) return null;
  return `${env.TMDB_IMAGE_BASE_URL}/${size}${path}`;
}

export function backdropUrl(
  path: string | null,
  size: "w780" | "w1280" | "original" = "w1280",
): string | null {
  if (!path) return null;
  return `${env.TMDB_IMAGE_BASE_URL}/${size}${path}`;
}
