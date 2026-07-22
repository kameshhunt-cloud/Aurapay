import { NextResponse } from "next/server";
import { applyRefinement, dnaToHeadline } from "@/lib/dna/engine";
import { generateRecommendations } from "@/lib/recommendations/pipeline";
import { getSession, saveSession } from "@/lib/session/store";
import { ApiError, toErrorResponse } from "@/lib/utils/api-error";
import { refineRecommendationsRequestSchema } from "@/types/api";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = refineRecommendationsRequestSchema.safeParse(body);

    if (!parsed.success) {
      throw new ApiError("VALIDATION_ERROR", "Invalid request body.", 400);
    }

    const session = await getSession(parsed.data.sessionId);
    if (!session) {
      throw new ApiError("SESSION_NOT_FOUND", "Interview session not found.", 404);
    }

    const refinedDna = applyRefinement(session.dna, parsed.data.refinement);
    const recommendations = await generateRecommendations(refinedDna);

    await saveSession({
      ...session,
      dna: refinedDna,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      recommendations,
      dnaSummary: {
        headline: dnaToHeadline(refinedDna),
      },
    });
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
