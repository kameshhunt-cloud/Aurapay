import type { Emotion, MovieDNA } from "@/lib/dna/schema";

function bumpConfidence(current: number, amount: number): number {
  return Math.min(1, current + amount);
}

export function applyAnswerToDna(
  dna: MovieDNA,
  questionId: string,
  answer: unknown,
): MovieDNA {
  const next = structuredClone(dna);

  switch (questionId) {
    case "emotion_primary": {
      const emotion = (answer as { emotion: Emotion }).emotion;
      next.emotional.primary = emotion;
      next.confidence.emotional = bumpConfidence(next.confidence.emotional, 0.55);
      break;
    }
    case "watch_context": {
      const watchWith = (answer as { watchWith: MovieDNA["context"]["watchWith"] })
        .watchWith;
      next.context.watchWith = watchWith;
      next.confidence.context = bumpConfidence(next.confidence.context, 0.45);

      if (watchWith === "family") {
        next.constraints.excludeGenres = [
          ...new Set([...next.constraints.excludeGenres, 27]),
        ];
      }
      break;
    }
    case "energy_level": {
      const energy = (answer as { energy: MovieDNA["context"]["energy"] }).energy;
      next.context.energy = energy;
      next.confidence.context = bumpConfidence(next.confidence.context, 0.35);
      break;
    }
    case "intensity_slider": {
      const intensity = (answer as { intensity: number }).intensity;
      next.emotional.intensity = intensity;
      next.confidence.emotional = bumpConfidence(next.confidence.emotional, 0.25);
      next.emotional.valence =
        intensity >= 7 ? "dark" : intensity <= 4 ? "light" : "neutral";
      break;
    }
    case "binary_preference": {
      const secondary = (answer as { secondary: Emotion }).secondary;
      if (!next.emotional.secondary.includes(secondary)) {
        next.emotional.secondary.push(secondary);
      }
      next.confidence.emotional = bumpConfidence(next.confidence.emotional, 0.2);
      break;
    }
    case "constraint_runtime": {
      const runtime = (answer as { runtimeMax: number | null }).runtimeMax;
      next.constraints.runtimeMax = runtime;
      next.confidence.constraints = bumpConfidence(
        next.confidence.constraints,
        runtime ? 0.35 : 0.15,
      );
      break;
    }
    case "genre_veto": {
      const excludeGenres = (answer as { excludeGenres: number[] }).excludeGenres;
      next.constraints.excludeGenres = excludeGenres;
      next.confidence.constraints = bumpConfidence(next.confidence.constraints, 0.3);
      break;
    }
    case "movie_reference": {
      const referenceLikes = (answer as { referenceLikes: number[] }).referenceLikes;
      next.taste.referenceLikes = referenceLikes;
      next.confidence.taste = bumpConfidence(
        next.confidence.taste,
        referenceLikes.length > 0 ? 0.5 : 0.1,
      );
      break;
    }
    default:
      break;
  }

  return next;
}
