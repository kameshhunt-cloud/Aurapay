import type { MovieDNA } from "@/lib/dna/schema";
import type { QuestionPayload } from "@/lib/interview/engine";

export interface SessionRecord {
  sessionId: string;
  dna: MovieDNA;
  currentQuestion: QuestionPayload | null;
  createdAt: string;
  updatedAt: string;
}

const sessions = new Map<string, SessionRecord>();

const SESSION_TTL_MS = 1000 * 60 * 60 * 24;

function isExpired(record: SessionRecord): boolean {
  const updated = new Date(record.updatedAt).getTime();
  return Date.now() - updated > SESSION_TTL_MS;
}

export async function saveSession(record: SessionRecord): Promise<void> {
  sessions.set(record.sessionId, record);
}

export async function getSession(
  sessionId: string,
): Promise<SessionRecord | null> {
  const record = sessions.get(sessionId);
  if (!record) return null;
  if (isExpired(record)) {
    sessions.delete(sessionId);
    return null;
  }
  return record;
}

export async function deleteSession(sessionId: string): Promise<void> {
  sessions.delete(sessionId);
}
