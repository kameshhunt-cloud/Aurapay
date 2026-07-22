export const TMDB_GENRES = {
  ACTION: 28,
  ADVENTURE: 12,
  ANIMATION: 16,
  COMEDY: 35,
  CRIME: 80,
  DOCUMENTARY: 99,
  DRAMA: 18,
  FAMILY: 10751,
  FANTASY: 14,
  HISTORY: 36,
  HORROR: 27,
  MUSIC: 10402,
  MYSTERY: 9648,
  ROMANCE: 10749,
  SCI_FI: 878,
  THRILLER: 53,
  WAR: 10752,
  WESTERN: 37,
} as const;

export const EMOTIONS = [
  "COMFORT",
  "THRILL",
  "MELANCHOLY",
  "WONDER",
  "LAUGH",
] as const;

export type Emotion = (typeof EMOTIONS)[number];

export const EMOTION_LABELS: Record<Emotion, string> = {
  COMFORT: "Comfort",
  THRILL: "Thrilled",
  MELANCHOLY: "Moved",
  WONDER: "Wonderstruck",
  LAUGH: "Laughing",
};

export const EMOTION_DESCRIPTIONS: Record<Emotion, string> = {
  COMFORT: "Warm, reassuring, and easy to sink into",
  THRILL: "Edge-of-your-seat tension and adrenaline",
  MELANCHOLY: "Bittersweet, reflective, emotionally rich",
  WONDER: "Awe, imagination, and sense of discovery",
  LAUGH: "Light, witty, and joyfully funny",
};

export const EMOTION_GENRE_WEIGHTS: Record<Emotion, number[]> = {
  COMFORT: [TMDB_GENRES.DRAMA, TMDB_GENRES.COMEDY, TMDB_GENRES.FAMILY],
  THRILL: [TMDB_GENRES.THRILLER, TMDB_GENRES.ACTION, TMDB_GENRES.MYSTERY],
  MELANCHOLY: [TMDB_GENRES.DRAMA, TMDB_GENRES.ROMANCE],
  WONDER: [TMDB_GENRES.FANTASY, TMDB_GENRES.ADVENTURE, TMDB_GENRES.SCI_FI],
  LAUGH: [TMDB_GENRES.COMEDY],
};

export const GENRE_VETO_OPTIONS = [
  { id: TMDB_GENRES.HORROR, label: "Horror" },
  { id: TMDB_GENRES.THRILLER, label: "Thriller" },
  { id: TMDB_GENRES.ROMANCE, label: "Romance" },
  { id: TMDB_GENRES.DOCUMENTARY, label: "Documentary" },
  { id: TMDB_GENRES.WAR, label: "War" },
  { id: TMDB_GENRES.ANIMATION, label: "Animation" },
] as const;

export const DNA_VERSION = "1.0" as const;

export const MAX_INTERVIEW_TURNS = 7;
export const CONFIDENCE_THRESHOLD = 0.72;
