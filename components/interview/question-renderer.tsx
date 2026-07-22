"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { QuestionPayload } from "@/lib/interview/engine";
import { EmotionPicker } from "@/components/interview/emotion-picker";
import { MovieSearchInput } from "@/components/interview/movie-search-input";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";

interface QuestionRendererProps {
  question: QuestionPayload;
  onSubmit: (answer: unknown) => void;
  loading?: boolean;
}

export function QuestionRenderer({
  question,
  onSubmit,
  loading = false,
}: QuestionRendererProps) {
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [intensity, setIntensity] = useState(question.defaultValue ?? 5);

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-3xl space-y-8"
    >
      <div className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
          MovieMatch Interview
        </p>
        <h2 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
          {question.prompt}
        </h2>
        {question.subtitle ? (
          <p className="text-muted-foreground">{question.subtitle}</p>
        ) : null}
      </div>

      {question.type === "emotion_primary" && question.options ? (
        <EmotionPicker
          options={question.options}
          disabled={loading}
          onSelect={(emotion) => onSubmit({ emotion })}
        />
      ) : null}

      {question.type === "intensity_slider" ? (
        <div className="mx-auto max-w-md space-y-6 rounded-2xl border border-border/60 bg-card/40 p-8 backdrop-blur-sm">
          <div className="text-center text-5xl font-semibold tabular-nums">
            {intensity}
          </div>
          <Slider
            min={question.min ?? 1}
            max={question.max ?? 10}
            step={question.step ?? 1}
            value={[intensity]}
            onValueChange={(value) => setIntensity(value[0] ?? 5)}
            disabled={loading}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Gentle</span>
            <span>Intense</span>
          </div>
          <Button
            className="w-full"
            disabled={loading}
            onClick={() => onSubmit({ intensity })}
          >
            Continue
          </Button>
        </div>
      ) : null}

      {question.type === "genre_veto" && question.options ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {question.options.map((option) => {
            const genreId = Number(option.value);
            const selected = selectedGenres.includes(genreId);
            return (
              <Button
                key={option.value}
                variant={selected ? "default" : "outline"}
                className="h-auto justify-start px-4 py-4"
                disabled={loading}
                onClick={() =>
                  setSelectedGenres((current) =>
                    selected
                      ? current.filter((id) => id !== genreId)
                      : [...current, genreId],
                  )
                }
              >
                {option.label}
              </Button>
            );
          })}
          <Button
            className="sm:col-span-2"
            disabled={loading}
            onClick={() => onSubmit({ excludeGenres: selectedGenres })}
          >
            {selectedGenres.length > 0 ? "Continue" : "Nothing to avoid — Continue"}
          </Button>
        </div>
      ) : null}

      {question.type === "movie_reference" ? (
        <MovieSearchInput
          disabled={loading}
          onSubmit={(referenceLikes) => onSubmit({ referenceLikes })}
        />
      ) : null}

      {[
        "watch_context",
        "energy_level",
        "binary_preference",
        "constraint_runtime",
      ].includes(question.type) && question.options ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {question.options.map((option) => (
            <Button
              key={option.value}
              variant="outline"
              className="h-auto flex-col items-start gap-1 px-4 py-4 text-left"
              disabled={loading}
              onClick={() => {
                switch (question.type) {
                  case "watch_context":
                    onSubmit({ watchWith: option.value });
                    break;
                  case "energy_level":
                    onSubmit({ energy: option.value });
                    break;
                  case "binary_preference":
                    onSubmit({ secondary: option.value });
                    break;
                  case "constraint_runtime":
                    onSubmit({
                      runtimeMax:
                        option.value === "none" ? null : Number(option.value),
                    });
                    break;
                }
              }}
            >
              <span className="font-medium">{option.label}</span>
              {option.description ? (
                <span className="text-xs text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </Button>
          ))}
        </div>
      ) : null}
    </motion.div>
  );
}
