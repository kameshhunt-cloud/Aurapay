import { NextResponse } from "next/server";
import { dnaToHeadline } from "@/lib/dna/engine";
import { generateRecommendations } from "@/lib/recommendations/pipeline";
import { getSession, saveSession } from "@/lib/session/store";
import { ApiError, toErrorResponse } from "@/lib/utils/api-error";
import { generateRecommendationsRequestSchema } from "@/types/api";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = generateRecommendationsRequestSchema.safeParse(body);

    if (!parsed.success) {
      throw new ApiError("VALIDATION_ERROR", "Invalid request body.", 400);
    }

    const session = await getSession(parsed.data.sessionId);
    if (!session) {
      throw new ApiError("SESSION_NOT_FOUND", "Interview session not found.", 404);
    }

    if (!session.dna.meta.completedAt) {
      throw new ApiError(
        "VALIDATION_ERROR",
        "Complete the interview before generating recommendations.",
        400,
      );
    }

    const recommendations = await generateRecommendations(session.dna);

    await saveSession({
      ...session,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      recommendations,
      dnaSummary: {
        headline: dnaToHeadline(session.dna),
      },
    });
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
