import { NextResponse } from "next/server";
import {
  dnaToHeadline,
  isInterviewComplete,
  markInterviewComplete,
} from "@/lib/dna/engine";
import {
  findQuestionDefinition,
  getInterviewProgress,
  getNextQuestion,
  processAnswer,
} from "@/lib/interview/engine";
import { getSession, saveSession } from "@/lib/session/store";
import { ApiError, toErrorResponse } from "@/lib/utils/api-error";
import {
  answerInterviewRequestSchema,
  interviewAnswerSchemas,
} from "@/types/api";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = answerInterviewRequestSchema.safeParse(body);

    if (!parsed.success) {
      throw new ApiError("VALIDATION_ERROR", "Invalid request body.", 400);
    }

    const { sessionId, questionId, answer } = parsed.data;
    const session = await getSession(sessionId);

    if (!session) {
      throw new ApiError("SESSION_NOT_FOUND", "Interview session not found.", 404);
    }

    if (session.currentQuestion?.id !== questionId) {
      throw new ApiError(
        "VALIDATION_ERROR",
        "Submitted question does not match the current interview step.",
        400,
      );
    }

    const questionDef = findQuestionDefinition(questionId);
    if (!questionDef) {
      throw new ApiError("VALIDATION_ERROR", "Unknown question.", 400);
    }

    const answerSchema =
      interviewAnswerSchemas[
        questionId as keyof typeof interviewAnswerSchemas
      ];

    if (!answerSchema) {
      throw new ApiError("VALIDATION_ERROR", "Unsupported question type.", 400);
    }

    const validatedAnswer = answerSchema.safeParse(answer);
    if (!validatedAnswer.success) {
      throw new ApiError("VALIDATION_ERROR", "Invalid answer format.", 400);
    }

    let dna = processAnswer(session.dna, questionId, validatedAnswer.data);

    if (isInterviewComplete(dna)) {
      dna = markInterviewComplete(dna);
    }

    const nextQuestion = getNextQuestion(dna);
    const status = nextQuestion ? "continue" : "complete";

    if (status === "complete" && !dna.meta.completedAt) {
      dna = markInterviewComplete(dna);
    }

    await saveSession({
      ...session,
      dna,
      currentQuestion: nextQuestion,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      status,
      question: nextQuestion,
      progress: getInterviewProgress(dna),
      dnaHeadline: status === "complete" ? dnaToHeadline(dna) : undefined,
    });
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
