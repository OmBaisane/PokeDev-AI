import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/dal";
import { dailyQuestRateLimits } from "@/lib/auth/rate-limit";
import { connectToDatabase } from "@/lib/db/mongoose";
import { ProgressEvent } from "@/models/ProgressEvent";
import { awardProgressionXp } from "@/lib/progression/reward-service";

import {
  DAILY_QUESTS,
  getDailyQuestProgress,
  getUtcDayRange,
  type DailyQuestActivityCounts,
} from "@/lib/progression/daily-quests";

const MAX_BODY_SIZE = 4 * 1024;

const claimSchema = z.object({
  questId: z.string().min(1).max(100),
});

function jsonError(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error: message }, { status, headers });
}

async function getVerifiedUser() {
  const user = await getCurrentUser();

  if (!user) {
    return { error: jsonError("Authentication required.", 401) };
  }

  if (!user.emailVerifiedAt) {
    return {
      error: jsonError("Please verify your email first.", 403),
    };
  }

  return { user };
}

async function getActivityCounts(
  userId: string,
  start: Date,
  end: Date,
): Promise<DailyQuestActivityCounts> {
  const events = await ProgressEvent.find({
    userId,
    sourceType: { $in: ["analysis", "challenge"] },
    createdAt: {
      $gte: start,
      $lt: end,
    },
  })
    .select("sourceType")
    .lean();

  const counts: DailyQuestActivityCounts = {
    analysis: 0,
    challenge: 0,
  };

  for (const event of events) {
    if (event.sourceType === "analysis") {
      counts.analysis += 1;
    }

    if (event.sourceType === "challenge") {
      counts.challenge += 1;
    }
  }

  return counts;
}

export async function GET() {
  try {
    const auth = await getVerifiedUser();

    if ("error" in auth) {
      return auth.error;
    }

    await connectToDatabase();

    const { dateKey, start, end } = getUtcDayRange();

    const [activityCounts, claimedEvents] = await Promise.all([
      getActivityCounts(auth.user.id, start, end),

      ProgressEvent.find({
        userId: auth.user.id,
        sourceType: "daily-quest",
        sourceId: {
          $in: DAILY_QUESTS.map((quest) => `${dateKey}:${quest.id}`),
        },
      })
        .select("sourceId")
        .lean(),
    ]);

    const claimedIds = new Set(claimedEvents.map((event) => event.sourceId));

    const quests = DAILY_QUESTS.map((quest) => {
      const progress = getDailyQuestProgress(quest, activityCounts);

      return {
        ...quest,
        ...progress,
        claimed: claimedIds.has(`${dateKey}:${quest.id}`),
      };
    });

    return NextResponse.json({
      dateKey,
      quests,
      activityCounts,
      completedQuests: quests.filter((quest) => quest.claimed).length,
      totalQuests: quests.length,
    });
  } catch (error) {
    console.error("Daily quest retrieval failed:", error);

    return jsonError("Unable to load daily quests.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getVerifiedUser();

    if ("error" in auth) {
      return auth.error;
    }

    let rateLimitResult;

    try {
      rateLimitResult = await dailyQuestRateLimits.claim.limit(auth.user.id);
    } catch (error) {
      console.error("Daily quest rate limit failed:", error);

      return jsonError("Daily quest service is temporarily unavailable.", 503);
    }

    if (!rateLimitResult.success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((rateLimitResult.reset - Date.now()) / 1000),
      );

      return jsonError(
        "Too many claim requests. Please try again later.",
        429,
        { "Retry-After": String(retryAfter) },
      );
    }

    if (!request.headers.get("content-type")?.includes("application/json")) {
      return jsonError("Content-Type must be application/json.", 415);
    }

    const contentLength = Number(request.headers.get("content-length"));

    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_SIZE) {
      return jsonError("Request body is too large.", 413);
    }

    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_SIZE) {
      return jsonError("Request body is too large.", 413);
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonError("Invalid JSON request body.", 400);
    }

    const validation = claimSchema.safeParse(body);

    if (!validation.success) {
      return jsonError("Invalid daily quest request.", 400);
    }

    const quest = DAILY_QUESTS.find(
      (item) => item.id === validation.data.questId,
    );

    if (!quest) {
      return jsonError("Daily quest not found.", 404);
    }

    await connectToDatabase();

    const { dateKey, start, end } = getUtcDayRange();

    const activityCounts = await getActivityCounts(auth.user.id, start, end);

    const progress = getDailyQuestProgress(quest, activityCounts);

    if (!progress.completed) {
      return jsonError("Daily quest requirements are not completed yet.", 403);
    }

    const reward = await awardProgressionXp({
      userId: auth.user.id,
      sourceType: "daily-quest",
      questId: quest.id,
      dateKey,
    });

    if (!reward.awarded) {
      return NextResponse.json(
        {
          success: true,
          alreadyClaimed: true,
          questId: quest.id,
          xpAwarded: 0,
          message: "This daily quest reward has already been claimed.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json({
      success: true,
      alreadyClaimed: false,
      questId: quest.id,
      xpAwarded: reward.xpAwarded,
      totalXp: reward.totalXp,
      pokemonName: reward.pokemonName,
      pokemonXp: reward.pokemonXp,
      level: reward.level,
      evolutionStage: reward.evolutionStage,
      previousLevel: reward.previousLevel,
      previousEvolutionStage: reward.previousEvolutionStage,
    });
  } catch (error) {
    console.error("Daily quest claim failed:", error);

    return jsonError("Unable to claim daily quest reward.", 500);
  }
}
