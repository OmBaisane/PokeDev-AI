import { z } from "zod";
import { NextResponse } from "next/server";

import { readJsonBody } from "@/lib/http/read-json-body";
import { getCurrentUser } from "@/lib/auth/dal";
import { challengeBank } from "@/lib/challenges/bank";
import { challengeRateLimits } from "@/lib/auth/rate-limit";
import { awardProgressionXp } from "@/lib/progression/reward-service";
import { connectToDatabase } from "@/lib/db/mongoose";

import { ProgressEvent } from "@/models/ProgressEvent";

const MAX_BODY_SIZE = 8 * 1024;

const submissionSchema = z.object({
  challengeId: z.string().min(1).max(100),
  answer: z.string().min(1).max(500),
});

function jsonError(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error: message }, { status, headers });
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return jsonError("Authentication required.", 401);
    }

    await connectToDatabase();

    const [completedEvents, challenges] = await Promise.all([
      ProgressEvent.find({
        userId: user.id,
        sourceType: "challenge",
      })
        .select("sourceId -_id")
        .lean(),

      Promise.resolve(
        challengeBank.map(
          ({
            id,
            language,
            difficulty,
            title,
            type,
            prompt,
            code,
            options,
          }) => ({
            id,
            language,
            difficulty,
            title,
            type,
            prompt,
            code,
            options,
          }),
        ),
      ),
    ]);

    const completedChallengeIds = completedEvents.map(
      (event) => event.sourceId,
    );

    return NextResponse.json({
      challenges,
      completedChallengeIds,
    });
  } catch (error) {
    console.error("Challenge retrieval failed:", error);

    return jsonError("Unable to load challenges.", 500);
  }
}

export async function POST(request: Request) {
  let user;

  try {
    user = await getCurrentUser();
  } catch {
    return jsonError("Authentication service is temporarily unavailable.", 503);
  }

  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  let rateLimitResult;

  try {
    rateLimitResult = await challengeRateLimits.submit.limit(user.id);
  } catch {
    return jsonError("Challenge service is temporarily unavailable.", 503);
  }

  if (!rateLimitResult.success) {
    const retryAfter = Math.max(
      1,
      Math.ceil((rateLimitResult.reset - Date.now()) / 1000),
    );

    return jsonError("Too many submissions. Please try again later.", 429, {
      "Retry-After": String(retryAfter),
    });
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return jsonError("Content-Type must be application/json.", 415);
  }

  try {
    const bodyResult = await readJsonBody(request, MAX_BODY_SIZE);

    if (!bodyResult.success) {
      return jsonError(bodyResult.message, bodyResult.status);
    }

    const parsed = submissionSchema.safeParse(bodyResult.data);

    if (!parsed.success) {
      return jsonError("Invalid challenge submission.", 400);
    }

    const challenge = challengeBank.find(
      (item) => item.id === parsed.data.challengeId,
    );

    if (!challenge) {
      return jsonError("Challenge not found.", 404);
    }

    if (parsed.data.answer !== challenge.correctAnswer) {
      return NextResponse.json({
        correct: false,
        error: "Not quite. Review the explanation and try again.",
        explanation: challenge.explanation,
      });
    }

    const reward = await awardProgressionXp({
      userId: user.id,
      sourceType: "challenge",
      sourceId: challenge.id,
      difficulty: challenge.difficulty,
    });

    if (!reward.awarded) {
      return NextResponse.json(
        {
          correct: true,
          alreadyCompleted: true,
          message: "This challenge has already been completed.",
          explanation: challenge.explanation,
        },
        { status: 409 },
      );
    }

    return NextResponse.json({
      correct: true,
      alreadyCompleted: false,
      xpAwarded: reward.xpAwarded,
      totalXp: reward.totalXp,
      pokemonName: reward.pokemonName,
      pokemonXp: reward.pokemonXp,
      level: reward.level,
      evolutionStage: reward.evolutionStage,
      previousLevel: reward.previousLevel,
      previousEvolutionStage: reward.previousEvolutionStage,
      explanation: challenge.explanation,
    });
  } catch (error) {
    console.error("Challenge submission failed:", error);

    return jsonError("Unable to process this challenge right now.", 500);
  }
}
