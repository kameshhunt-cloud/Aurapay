import { NextResponse } from "next/server";
import { z } from "zod";
import { getInterviewProgress } from "@/lib/interview/engine";
import { getSession } from "@/lib/session/store";
import { ApiError, toErrorResponse } from "@/lib/utils/api-error";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  try {
    const { sessionId } = await context.params;
    const parsed = z.string().uuid().safeParse(sessionId);

    if (!parsed.success) {
      throw new ApiError("VALIDATION_ERROR", "Invalid session id.", 400);
    }

    const session = await getSession(parsed.data);
    if (!session) {
      throw new ApiError("SESSION_NOT_FOUND", "Interview session not found.", 404);
    }

    return NextResponse.json({
      sessionId: session.sessionId,
      dna: session.dna,
      question: session.currentQuestion,
      progress: getInterviewProgress(session.dna),
      status: session.dna.meta.completedAt ? "complete" : "continue",
    });
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
