import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { createDNA } from "@/lib/dna/engine";
import {
  getFirstQuestion,
  getInterviewProgress,
  getNextQuestion,
} from "@/lib/interview/engine";
import { saveSession } from "@/lib/session/store";
import { logger } from "@/lib/utils/logger";
import { toErrorResponse } from "@/lib/utils/api-error";

export async function POST() {
  try {
    const sessionId = uuidv4();
    const dna = createDNA(sessionId);
    const question = getFirstQuestion();

    const record = {
      sessionId,
      dna,
      currentQuestion: question,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await saveSession(record);

    logger.info("Interview started", { sessionId });

    return NextResponse.json({
      sessionId,
      question,
      progress: getInterviewProgress(dna),
    });
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
