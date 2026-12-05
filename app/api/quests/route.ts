import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";

import { readJsonBody } from "@/lib/http/read-json-body";
import { getCurrentUser } from "@/lib/auth/dal";
import { questRateLimits } from "@/lib/auth/rate-limit";
import { connectToDatabase } from "@/lib/db/mongoose";
import { ProgressEvent } from "@/models/ProgressEvent";
import { awardProgressionXp } from "@/lib/progression/reward-service";
import { XP_REWARDS } from "@/lib/progression/config";

import {
  DAILY_QUESTS,
  getDailyQuestProgress,
  getUtcDayRange,
  type DailyQuestActivityCounts,
} from "@/lib/progression/daily-quests";

import {
  WEEKLY_QUESTS,
  getUtcWeekRange,
  getWeeklyQuestProgress,
} from "@/lib/progression/weekly-quests";

const MAX_BODY_SIZE = 4 * 1024;

const requestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("login"),
  }),
  z.object({
    action: z.literal("daily"),
    questId: z.string().min(1).max(100),
  }),
  z.object({
    action: z.literal("weekly"),
    questId: z.string().min(1).max(100),
  }),
]);

type ActivityCounts = DailyQuestActivityCounts;

type ActivityCountResult = {
  _id: "analysis" | "challenge";
  count: number;
};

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
    return {
      error: jsonError("Authentication required.", 401),
    };
  }

  return { user };
}

async function getActivityCounts(
  userId: string,
  start: Date,
  end: Date,
): Promise<ActivityCounts> {
  const results = await ProgressEvent.aggregate<ActivityCountResult>([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        sourceType: { $in: ["analysis", "challenge"] },
        createdAt: {
          $gte: start,
          $lt: end,
        },
      },
    },
    {
      $group: {
        _id: "$sourceType",
        count: { $sum: 1 },
      },
    },
  ]);

  const counts: ActivityCounts = {
    analysis: 0,
    challenge: 0,
  };

  for (const result of results) {
    if (result._id === "analysis") {
      counts.analysis = result.count;
    }

    if (result._id === "challenge") {
      counts.challenge = result.count;
    }
  }

  return counts;
}

async function claimReward(
  userId: string,
  sourceType: "daily-login" | "daily-quest" | "weekly-quest",
  questId?: string,
) {
  if (sourceType === "daily-login") {
    const { dateKey } = getUtcDayRange();

    const reward = await awardProgressionXp({
      userId,
      sourceType: "daily-login",
      dateKey,
    });

    return {
      reward,
      periodKey: dateKey,
    };
  }

  if (sourceType === "daily-quest" && questId) {
    const { dateKey, start, end } = getUtcDayRange();

    const quest = DAILY_QUESTS.find((item) => item.id === questId);

    if (!quest) {
      return null;
    }

    const activityCounts = await getActivityCounts(userId, start, end);
    const progress = getDailyQuestProgress(quest, activityCounts);

    if (!progress.completed) {
      return {
        incomplete: true as const,
        progress,
      };
    }

    const reward = await awardProgressionXp({
      userId,
      sourceType: "daily-quest",
      questId: quest.id,
      dateKey,
    });

    return {
      reward,
      periodKey: dateKey,
    };
  }

  if (sourceType === "weekly-quest" && questId) {
    const { weekKey, start, end } = getUtcWeekRange();

    const quest = WEEKLY_QUESTS.find((item) => item.id === questId);

    if (!quest) {
      return null;
    }

    const activityCounts = await getActivityCounts(userId, start, end);

    const progress = getWeeklyQuestProgress(
      quest,
      activityCounts.analysis,
      activityCounts.challenge,
    );

    if (!progress.isComplete) {
      return {
        incomplete: true as const,
        progress,
      };
    }

    const reward = await awardProgressionXp({
      userId,
      sourceType: "weekly-quest",
      questId: quest.id,
      weekKey,
    });

    return {
      reward,
      periodKey: weekKey,
    };
  }

  return null;
}

export async function GET() {
  try {
    const auth = await getAuthenticatedUser();

    if ("error" in auth) {
      return auth.error;
    }

    await connectToDatabase();

    const dailyRange = getUtcDayRange();
    const weeklyRange = getUtcWeekRange();

    const dailyQuestSourceIds = DAILY_QUESTS.map(
      (quest) => `${dailyRange.dateKey}:${quest.id}`,
    );

    const weeklyQuestSourceIds = WEEKLY_QUESTS.map(
      (quest) => `${weeklyRange.weekKey}:${quest.id}`,
    );

    const [
      dailyActivity,
      weeklyActivity,
      dailyClaimedEvents,
      weeklyClaimedEvents,
      loginEvent,
    ] = await Promise.all([
      getActivityCounts(auth.user.id, dailyRange.start, dailyRange.end),

      getActivityCounts(auth.user.id, weeklyRange.start, weeklyRange.end),

      ProgressEvent.find({
        userId: auth.user.id,
        sourceType: "daily-quest",
        sourceId: { $in: dailyQuestSourceIds },
      })
        .select("sourceId")
        .lean(),

      ProgressEvent.find({
        userId: auth.user.id,
        sourceType: "weekly-quest",
        sourceId: { $in: weeklyQuestSourceIds },
      })
        .select("sourceId")
        .lean(),

      ProgressEvent.findOne({
        userId: auth.user.id,
        sourceType: "daily-login",
        sourceId: dailyRange.dateKey,
      })
        .select("_id")
        .lean(),
    ]);

    const dailyClaimedIds = new Set(
      dailyClaimedEvents.map((event) => event.sourceId),
    );

    const weeklyClaimedIds = new Set(
      weeklyClaimedEvents.map((event) => event.sourceId),
    );

    const dailyQuests = DAILY_QUESTS.map((quest) => {
      const progress = getDailyQuestProgress(quest, dailyActivity);

      return {
        ...quest,
        ...progress,
        claimed: dailyClaimedIds.has(`${dailyRange.dateKey}:${quest.id}`),
      };
    });

    const weeklyQuests = WEEKLY_QUESTS.map((quest) => {
      const progress = getWeeklyQuestProgress(
        quest,
        weeklyActivity.analysis,
        weeklyActivity.challenge,
      );

      return {
        ...quest,
        ...progress,
        claimed: weeklyClaimedIds.has(`${weeklyRange.weekKey}:${quest.id}`),
      };
    });

    const pendingDailyRewards = dailyQuests.filter(
      (quest) => quest.completed && !quest.claimed,
    ).length;

    const pendingWeeklyRewards = weeklyQuests.filter(
      (quest) => quest.isComplete && !quest.claimed,
    ).length;

    const loginReward = {
      rewardXp: XP_REWARDS.dailyLogin,
      dateKey: dailyRange.dateKey,
      claimed: Boolean(loginEvent),
      pending: !loginEvent,
    };

    return jsonSuccess({
      loginReward,

      daily: {
        dateKey: dailyRange.dateKey,
        quests: dailyQuests,
        activityCounts: dailyActivity,
        completedQuests: dailyQuests.filter((quest) => quest.completed).length,
        claimedQuests: dailyQuests.filter((quest) => quest.claimed).length,
        pendingRewards: pendingDailyRewards,
        totalQuests: dailyQuests.length,
      },

      weekly: {
        weekKey: weeklyRange.weekKey,
        quests: weeklyQuests,
        activityCounts: weeklyActivity,
        completedQuests: weeklyQuests.filter((quest) => quest.isComplete)
          .length,
        claimedQuests: weeklyQuests.filter((quest) => quest.claimed).length,
        pendingRewards: pendingWeeklyRewards,
        totalQuests: weeklyQuests.length,
      },

      pendingRewards:
        pendingDailyRewards +
        pendingWeeklyRewards +
        (loginReward.pending ? 1 : 0),
    });
  } catch (error) {
    console.error("Quest retrieval failed:", error);

    return jsonError("Unable to load quests.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser();

    if ("error" in auth) {
      return auth.error;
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

    const validation = requestSchema.safeParse(bodyResult.data);

    if (!validation.success) {
      return jsonError("Invalid quest request.", 400);
    }

    let rateLimitResult;

    try {
      rateLimitResult = await questRateLimits.claim.limit(auth.user.id);
    } catch (error) {
      console.error("Quest rate limit failed:", error);

      return jsonError("Quest service is temporarily unavailable.", 503);
    }

    if (!rateLimitResult.success) {
      const retryAfter = Math.min(
        300,
        Math.max(1, Math.ceil((rateLimitResult.reset - Date.now()) / 1000)),
      );

      return jsonError(
        "Too many quest requests. Please try again later.",
        429,
        { "Retry-After": String(retryAfter) },
      );
    }

    await connectToDatabase();

    const data = validation.data;

    let result: Awaited<ReturnType<typeof claimReward>>;

    if (data.action === "login") {
      result = await claimReward(auth.user.id, "daily-login");
    } else if (data.action === "daily") {
      result = await claimReward(auth.user.id, "daily-quest", data.questId);
    } else {
      result = await claimReward(auth.user.id, "weekly-quest", data.questId);
    }

    if (!result) {
      return jsonError(
        data.action === "login"
          ? "Unable to process login reward."
          : "Quest not found.",
        data.action === "login" ? 500 : 404,
      );
    }

    if ("incomplete" in result) {
      return jsonError("Quest requirements are not completed yet.", 403);
    }

    if (!("reward" in result) || !result.reward) {
      return jsonError("Unable to process quest reward.", 500);
    }

    const reward = result.reward;

    if (!reward.awarded) {
      return jsonSuccess(
        {
          success: true,
          alreadyClaimed: true,
          action: data.action,
          ...(data.action !== "login" ? { questId: data.questId } : {}),
          xpAwarded: 0,
        },
        409,
      );
    }

    return jsonSuccess({
      success: true,
      alreadyClaimed: false,
      action: data.action,
      ...(data.action !== "login" ? { questId: data.questId } : {}),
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
    console.error("Quest claim failed:", error);

    return jsonError("Unable to process quest reward.", 500);
  }
}
