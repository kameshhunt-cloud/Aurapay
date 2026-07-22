"use client";

import { Button } from "@/components/ui/button";

const REFINEMENTS = [
  { id: "lighter", label: "Lighter" },
  { id: "darker", label: "Darker" },
  { id: "shorter", label: "Shorter" },
  { id: "more_popular", label: "More popular" },
  { id: "surprise", label: "Surprise me" },
] as const;

interface RefineBarProps {
  onRefine: (
    refinement: "lighter" | "darker" | "shorter" | "more_popular" | "surprise",
  ) => void;
  loading?: boolean;
}

export function RefineBar({ onRefine, loading = false }: RefineBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {REFINEMENTS.map((item) => (
        <Button
          key={item.id}
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={() => onRefine(item.id)}
        >
          {item.label}
        </Button>
      ))}
    </div>
  );
}
