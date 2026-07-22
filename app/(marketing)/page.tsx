"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-16 md:px-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm uppercase tracking-[0.35em] text-muted-foreground">
            <Sparkles className="size-4" />
            MovieMatch
          </div>
        </header>

        <section className="flex flex-1 flex-col justify-center py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl space-y-8"
          >
            <p className="text-sm uppercase tracking-[0.35em] text-primary/80">
              AI-powered cinema concierge
            </p>
            <h1 className="font-heading text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
              Find the perfect film for how you want to feel tonight.
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
              MovieMatch learns your Movie DNA through a cinematic interview,
              then recommends real films from TMDB — never invented, always
              grounded.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Button asChild size="lg" className="rounded-full px-8">
                <Link href="/interview">
                  Begin Interview
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </section>

        <footer className="grid gap-4 border-t border-border/50 py-8 text-sm text-muted-foreground md:grid-cols-3">
          <p>Adaptive mood interview</p>
          <p>Movie DNA profiling engine</p>
          <p>TMDB-backed recommendations</p>
        </footer>
      </main>
  );
}
