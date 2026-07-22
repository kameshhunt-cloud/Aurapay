export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "SESSION_NOT_FOUND"
  | "TMDB_UNAVAILABLE"
  | "AI_UNAVAILABLE"
  | "AI_INVALID_RESPONSE"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export class ApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message: string,
    public readonly status: number = 500,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function toErrorResponse(error: unknown): {
  status: number;
  body: { error: { code: ApiErrorCode; message: string } };
} {
  if (error instanceof ApiError) {
    return {
      status: error.status,
      body: { error: { code: error.code, message: error.message } },
    };
  }

  return {
    status: 500,
    body: {
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred.",
      },
    },
  };
}
