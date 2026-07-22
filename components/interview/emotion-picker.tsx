"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface EmotionPickerProps {
  options: Array<{ value: string; label: string; description?: string }>;
  onSelect: (emotion: string) => void;
  disabled?: boolean;
}

export function EmotionPicker({
  options,
  onSelect,
  disabled = false,
}: EmotionPickerProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {options.map((option, index) => (
        <motion.div
          key={option.value}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.06, duration: 0.35 }}
        >
          <Button
            variant="outline"
            disabled={disabled}
            className="h-auto w-full flex-col items-start gap-2 rounded-2xl border-border/70 bg-card/30 px-5 py-5 text-left backdrop-blur-sm transition hover:border-primary/40 hover:bg-card/60"
            onClick={() => onSelect(option.value)}
          >
            <span className="text-lg font-medium">{option.label}</span>
            {option.description ? (
              <span className="text-sm leading-relaxed text-muted-foreground">
                {option.description}
              </span>
            ) : null}
          </Button>
        </motion.div>
      ))}
    </div>
  );
}
