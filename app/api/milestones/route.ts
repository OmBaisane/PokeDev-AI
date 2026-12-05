import { NextResponse } from "next/server";
import { z } from "zod";

import { readJsonBody } from "@/lib/http/read-json-body";
import { getCurrentUser } from "@/lib/auth/dal";
import { milestoneRateLimits } from "@/lib/auth/rate-limit";
import { connectToDatabase } from "@/lib/db/mongoose";
import {
  LEARNING_MILESTONES,
  isMilestoneEligible,
} from "@/lib/progression/milestones";
import { XP_REWARDS } from "@/lib/progression/config";
import { awardProgressionXp } from "@/lib/progression/reward-service";

import { ProgressEvent } from "@/models/ProgressEvent";
import { User } from "@/models/User";

const MAX_BODY_SIZE = 8 * 1024;

const claimSchema = z.object({
  milestoneId: z.string().min(1).max(100),
});

function jsonError(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...headers,
      },
    },
  );
}

function jsonSuccess(data: Record<string, unknown>, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

async function getAuthenticatedUser() {
  const user = await getCurrentUser();

  if (!user) {
    return { error: jsonError("Authentication required.", 401) };
  }

  return { user };
}

export async function GET() {
  try {
    const auth = await getAuthenticatedUser();

    if ("error" in auth) {
      return auth.error;
    }

    await connectToDatabase();

    const user = await User.findById(auth.user.id)
      .select("completedAnalyses completedChallenges completedMilestones")
      .lean();

    if (!user) {
      return jsonError("User not found.", 404);
    }

    const milestoneIds = LEARNING_MILESTONES.map((milestone) => milestone.id);

    const completedEvents = await ProgressEvent.find({
      userId: auth.user.id,
      sourceType: "milestone",
      sourceId: { $in: milestoneIds },
    })
      .select("sourceId")
      .lean();

    const completedIds = new Set(
      completedEvents.map((event) => event.sourceId),
    );

    const progress = {
      completedAnalyses: user.completedAnalyses ?? 0,
      completedChallenges: user.completedChallenges ?? 0,
    };

    const milestones = LEARNING_MILESTONES.map((milestone) => ({
      ...milestone,
      reward: XP_REWARDS.milestone,
      completed: completedIds.has(milestone.id),
      eligible: isMilestoneEligible(milestone, progress),
    }));

    return jsonSuccess({
      milestones,
      progress,
      completedMilestones: user.completedMilestones ?? 0,
    });
  } catch (error) {
    console.error("Milestone loading failed:", error);
    return jsonError("Unable to load learning milestones.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser();

    if ("error" in auth) {
      return auth.error;
    }

    let rateLimitResult;

    try {
      rateLimitResult = await milestoneRateLimits.claim.limit(auth.user.id);
    } catch (error) {
      console.error("Milestone rate limit failed:", error);
      return jsonError("Milestone service is temporarily unavailable.", 503);
    }

    if (!rateLimitResult.success) {
      const retryAfter = Math.min(
        300,
        Math.max(1, Math.ceil((rateLimitResult.reset - Date.now()) / 1000)),
      );

      return jsonError(
        "Too many milestone claims. Please try again later.",
        429,
        {
          "Retry-After": String(retryAfter),
        },
      );
    }

    const contentType = request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();

    if (contentType !== "application/json") {
      return jsonError("Content-Type must be application/json.", 415);
    }

    const bodyResult = await readJsonBody(request, MAX_BODY_SIZE);

    if (!bodyResult.success) {
      return jsonError(bodyResult.message, bodyResult.status);
    }

    const validation = claimSchema.safeParse(bodyResult.data);

    if (!validation.success) {
      return jsonError("Invalid milestone request.", 400);
    }

    const milestone = LEARNING_MILESTONES.find(
      (item) => item.id === validation.data.milestoneId,
    );

    if (!milestone) {
      return jsonError("Milestone not found.", 404);
    }

    await connectToDatabase();

    const user = await User.findById(auth.user.id)
      .select("completedAnalyses completedChallenges")
      .lean();

    if (!user) {
      return jsonError("User not found.", 404);
    }

    const progress = {
      completedAnalyses: user.completedAnalyses ?? 0,
      completedChallenges: user.completedChallenges ?? 0,
    };

    if (!isMilestoneEligible(milestone, progress)) {
      return jsonError("Milestone requirements are not completed yet.", 403);
    }

    const result = await awardProgressionXp({
      userId: auth.user.id,
      sourceType: "milestone",
      sourceId: milestone.id,
    });

    if (!result.awarded) {
      return jsonSuccess(
        {
          success: true,
          alreadyCompleted: true,
          milestoneId: milestone.id,
          xpAwarded: 0,
        },
        200,
      );
    }

    return jsonSuccess({
      success: true,
      alreadyCompleted: false,
      milestoneId: milestone.id,
      xpAwarded: result.xpAwarded,
      totalXp: result.totalXp,
      pokemonName: result.pokemonName,
      pokemonXp: result.pokemonXp,
      level: result.level,
      evolutionStage: result.evolutionStage,
      previousLevel: result.previousLevel,
      previousEvolutionStage: result.previousEvolutionStage,
    });
  } catch (error) {
    console.error("Milestone claim failed:", error);
    return jsonError("Unable to claim milestone reward.", 500);
  }
}
