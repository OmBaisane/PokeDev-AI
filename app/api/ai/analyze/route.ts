import { NextRequest, NextResponse } from "next/server";

import { analyzeCode } from "@/lib/ai/analyze";
import { saveAnalysis } from "@/lib/ai/save-analysis";
import { debugAnalysisRequestSchema } from "@/lib/ai/schemas";
import { getCurrentUser } from "@/lib/auth/dal";
import { aiRateLimits } from "@/lib/auth/rate-limit";
import { awardProgressionXp } from "@/lib/progression/reward-service";

const MAX_BODY_SIZE = 64 * 1024;

function jsonError(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error: message }, { status, headers });
}

/**
 * Sanitize provider diagnostic strings before writing them to server logs.
 * Never log API keys, bearer tokens, or complete provider responses.
 */
function sanitizeProviderDiagnostic(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  return value
    .replace(/gsk_[a-zA-Z0-9_-]+/gi, "[REDACTED_API_KEY]")
    .replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
    .slice(0, 300);
}

export async function POST(request: NextRequest) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return jsonError("Content-Type must be application/json.", 415);
  }

  const contentLength = Number(request.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_SIZE) {
    return jsonError("Request body is too large.", 413);
  }

  let user;

  try {
    user = await getCurrentUser();
  } catch {
    return jsonError("Authentication service is temporarily unavailable.", 503);
  }

  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  // Read the request stream with a strict size limit.
  const reader = request.body?.getReader();

  if (!reader) {
    return jsonError("Request body is required.", 400);
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > MAX_BODY_SIZE) {
        await reader.cancel().catch(() => undefined);
        return jsonError("Request body is too large.", 413);
      }

      chunks.push(value);
    }
  } catch {
    return jsonError("Unable to read request body.", 400);
  } finally {
    reader.releaseLock();
  }

  // Combine the chunks into one byte array.
  const bodyBytes = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  // Decode UTF-8 strictly to reject malformed request bodies.
  let rawBody: string;

  try {
    rawBody = new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes);
  } catch {
    return jsonError("Invalid request body encoding.", 400);
  }

  let parsedBody: unknown;

  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const validation = debugAnalysisRequestSchema.safeParse(parsedBody);

  if (!validation.success) {
    return NextResponse.json(
      {
        error: "Invalid analysis input.",
        details: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  // Apply per-user AI analysis rate limiting.
  let rateLimitResult;

  try {
    rateLimitResult = await aiRateLimits.analyze.limit(user.id);
  } catch {
    return jsonError("AI service is temporarily unavailable.", 503);
  }

  if (!rateLimitResult.success) {
    const retryAfter = Math.max(
      1,
      Math.ceil((rateLimitResult.reset - Date.now()) / 1000),
    );

    return jsonError("Rate limit reached. Please try again later.", 429, {
      "Retry-After": String(retryAfter),
    });
  }

  // Generate the AI analysis.
  let result;

  try {
    result = await analyzeCode(validation.data);
  } catch (error) {
    const providerError =
      typeof error === "object" && error !== null
        ? (error as {
            name?: unknown;
            status?: unknown;
            headers?: {
              get?: (name: string) => string | null;
            };
            error?: unknown;
          })
        : {};

    const status =
      typeof providerError.status === "number"
        ? providerError.status
        : undefined;

    const errorBody =
      typeof providerError.error === "object" && providerError.error !== null
        ? (providerError.error as {
            message?: unknown;
            type?: unknown;
            code?: unknown;
            param?: unknown;
            error?: {
              message?: unknown;
              type?: unknown;
              code?: unknown;
              param?: unknown;
            };
          })
        : undefined;

    // Groq SDK APIError.error contains the provider response body.
    // Some response bodies nest diagnostic fields inside another error object.
    const details = errorBody?.error ?? errorBody;

    console.error("[AI analysis] Provider request failed:", {
      name:
        typeof providerError.name === "string"
          ? providerError.name
          : "UnknownError",
      status,
      message: sanitizeProviderDiagnostic(details?.message),
      type: sanitizeProviderDiagnostic(details?.type),
      code: sanitizeProviderDiagnostic(details?.code),
      param: sanitizeProviderDiagnostic(details?.param),
    });

    if (status === 429) {
      const retryAfterHeader = providerError.headers?.get?.("retry-after");

      const retryAfter =
        retryAfterHeader && /^\d+$/.test(retryAfterHeader)
          ? Math.max(1, Number(retryAfterHeader))
          : 30;

      return jsonError(
        "AI usage limit reached. Please wait before trying again.",
        429,
        { "Retry-After": String(retryAfter) },
      );
    }

    if (status === 401 || status === 403) {
      return jsonError(
        "AI service configuration error. Please try again later.",
        503,
      );
    }

    if (status !== undefined && status >= 500 && status <= 599) {
      return jsonError(
        "AI analysis is temporarily unavailable. Please try again shortly.",
        503,
        { "Retry-After": "30" },
      );
    }

    return jsonError(
      "AI analysis could not be completed. Please try again later.",
      502,
    );
  }

  // Persist the completed analysis.
  let savedAnalysis;

  try {
    savedAnalysis = await saveAnalysis({
      userId: user.id,
      input: validation.data,
      result,
    });
  } catch {
    console.error("[AI analysis] Failed to save completed analysis.");

    return jsonError(
      "Analysis completed, but could not be saved. Please try again later.",
      503,
    );
  }

  // Award progression XP separately so a reward failure does not
  // discard an otherwise successful analysis.
  let progressionReward = null;

  try {
    progressionReward = await awardProgressionXp({
      userId: user.id,
      sourceType: "analysis",
      sourceId: savedAnalysis._id.toString(),
    });
  } catch (error) {
    console.error("[AI analysis] Progression reward failed:", error);
  }

  return NextResponse.json({
    data: result,
    analysisId: savedAnalysis._id.toString(),
    progression: progressionReward,
    progressionPending: progressionReward === null,
  });
}
