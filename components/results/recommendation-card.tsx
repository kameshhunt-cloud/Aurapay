"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { buildPosterUrl } from "@/lib/tmdb/images";
import type { RecommendationDTO } from "@/types/api";
import Image from "next/image";

interface RecommendationCardProps {
  recommendation: RecommendationDTO;
  index: number;
}

export function RecommendationCard({
  recommendation,
  index,
}: RecommendationCardProps) {
  const poster = buildPosterUrl(recommendation.posterPath, "w500");

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.45 }}
      className="overflow-hidden rounded-3xl border border-border/60 bg-card/40 backdrop-blur-sm"
    >
      <div className="grid gap-0 md:grid-cols-[220px_1fr]">
        <div className="relative aspect-[2/3] bg-muted/20 md:min-h-full">
          {poster ? (
            <Image
              src={poster}
              alt={recommendation.title}
              fill
              className="object-cover"
              sizes="220px"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No poster
            </div>
          )}
        </div>

        <div className="space-y-4 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">#{recommendation.rank}</Badge>
            <Badge>
              {Math.round(recommendation.matchScore * 100)}% match
            </Badge>
            {recommendation.runtime ? (
              <Badge variant="outline">{recommendation.runtime} min</Badge>
            ) : null}
          </div>

          <div>
            <h3 className="font-heading text-2xl font-semibold">
              {recommendation.title}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {recommendation.releaseDate?.slice(0, 4)} · ★{" "}
              {recommendation.voteAverage.toFixed(1)}
            </p>
          </div>

          {recommendation.genres.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {recommendation.genres.map((genre) => (
                <Badge key={genre} variant="outline">
                  {genre}
                </Badge>
              ))}
            </div>
          ) : null}

          <p className="text-sm leading-relaxed text-muted-foreground">
            {recommendation.explanation}
          </p>

          <p className="line-clamp-4 text-sm leading-relaxed">
            {recommendation.overview}
          </p>
        </div>
      </div>
    </motion.article>
  );
}
