"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { MovieSummary } from "@/lib/tmdb/types";

interface MovieSearchInputProps {
  onSubmit: (referenceLikes: number[]) => void;
  disabled?: boolean;
}

export function MovieSearchInput({
  onSubmit,
  disabled = false,
}: MovieSearchInputProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MovieSummary[]>([]);
  const [selected, setSelected] = useState<MovieSummary[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/movies/search?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        const data = (await response.json()) as { results?: MovieSummary[] };
        setResults(data.results ?? []);
      } catch {
        if (!controller.signal.aborted) setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [query]);

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search for a movie..."
        disabled={disabled}
        className="h-12 bg-card/40"
      />

      {loading ? (
        <p className="text-sm text-muted-foreground">Searching TMDB...</p>
      ) : null}

      {results.length > 0 ? (
        <div className="space-y-2 rounded-xl border border-border/60 bg-card/30 p-2">
          {results.map((movie) => (
            <button
              key={movie.id}
              type="button"
              disabled={disabled}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-muted/40"
              onClick={() =>
                setSelected((current) =>
                  current.some((item) => item.id === movie.id)
                    ? current
                    : [...current, movie],
                )
              }
            >
              <span>{movie.title}</span>
              <span className="text-xs text-muted-foreground">
                {movie.releaseDate?.slice(0, 4)}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selected.map((movie) => (
            <span
              key={movie.id}
              className="rounded-full border border-border/60 px-3 py-1 text-sm"
            >
              {movie.title}
            </span>
          ))}
        </div>
      ) : null}

      <div className="flex gap-3">
        <Button
          className="flex-1"
          disabled={disabled}
          onClick={() => onSubmit(selected.map((movie) => movie.id))}
        >
          {selected.length > 0 ? "Continue" : "Skip"}
        </Button>
      </div>
    </div>
  );
}
