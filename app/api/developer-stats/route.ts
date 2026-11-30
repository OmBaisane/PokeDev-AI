import { connection, NextResponse } from "next/server";
import mongoose from "mongoose";

import { getCurrentUser } from "@/lib/auth/dal";
import { connectToDatabase } from "@/lib/db/mongoose";

import { DebugAnalysis } from "@/models/DebugAnalysis";
import { ProgressEvent } from "@/models/ProgressEvent";

import { challengeBank } from "@/lib/challenges/bank";
import { LEARNING_MILESTONES } from "@/lib/progression/milestones";
import { DAILY_QUESTS } from "@/lib/progression/daily-quests";

const ACTIVITY_PERIOD_DAYS = 30;
const RECENT_ACTIVITY_LIMIT = 10;

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function getUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getActivityPeriod() {
  const end = new Date();
  end.setUTCHours(23, 59, 59, 999);

  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - (ACTIVITY_PERIOD_DAYS - 1));

  return { start, end };
}

function getDateKeys(start: Date): string[] {
  return Array.from({ length: ACTIVITY_PERIOD_DAYS }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() + index);

    return getUtcDateKey(date);
  });
}

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return jsonError("Authentication required.", 401);
    }

    if (!user.emailVerifiedAt) {
      return jsonError("Please verify your email first.", 403);
    }

    await connectToDatabase();

    const userObjectId = new mongoose.Types.ObjectId(user.id);
    const { start, end } = getActivityPeriod();

    const [
      languageResults,
      xpResults,
      challengeEvents,
      activityResults,
      recentAnalyses,
      recentProgressEvents,
    ] = await Promise.all([
      DebugAnalysis.aggregate([
        { $match: { userId: userObjectId } },
        {
          $group: {
            _id: "$language",
            count: { $sum: 1 },
          },
        },
      ]),

      ProgressEvent.aggregate([
        { $match: { userId: userObjectId } },
        {
          $group: {
            _id: "$sourceType",
            totalXp: { $sum: "$xpAwarded" },
            count: { $sum: 1 },
          },
        },
      ]),

      ProgressEvent.find({
        userId: userObjectId,
        sourceType: "challenge",
      })
        .select("sourceId xpAwarded createdAt")
        .sort({ createdAt: -1 })
        .lean(),

      ProgressEvent.aggregate([
        {
          $match: {
            userId: userObjectId,
            sourceType: { $in: ["analysis", "challenge"] },
            createdAt: {
              $gte: start,
              $lte: end,
            },
          },
        },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$createdAt",
                  timezone: "UTC",
                },
              },
              sourceType: "$sourceType",
            },
            count: { $sum: 1 },
          },
        },
      ]),

      DebugAnalysis.find({ userId: userObjectId })
        .select("language createdAt")
        .sort({ createdAt: -1 })
        .limit(RECENT_ACTIVITY_LIMIT)
        .lean(),

      ProgressEvent.find({
        userId: userObjectId,
        sourceType: { $in: ["challenge", "milestone", "daily-quest"] },
      })
        .select("sourceType sourceId xpAwarded createdAt")
        .sort({ createdAt: -1 })
        .limit(RECENT_ACTIVITY_LIMIT)
        .lean(),
    ]);

    // Language statistics
    const languageCounts: Record<string, number> = {
      javascript: 0,
      typescript: 0,
      python: 0,
    };

    for (const result of languageResults) {
      if (result._id in languageCounts) {
        languageCounts[result._id] = result.count;
      }
    }

    const totalAnalyses = Object.values(languageCounts).reduce(
      (total, count) => total + count,
      0,
    );

    const languages = Object.entries(languageCounts).map(
      ([language, count]) => ({
        language,
        count,
        percentage:
          totalAnalyses > 0 ? Math.round((count / totalAnalyses) * 100) : 0,
      }),
    );

    // Challenge statistics
    const challengeById = new Map(
      challengeBank.map((challenge) => [challenge.id, challenge]),
    );

    const difficultyCounts: Record<string, number> = {
      beginner: 0,
      intermediate: 0,
      advanced: 0,
    };

    const challengeLanguageCounts: Record<string, number> = {
      javascript: 0,
      typescript: 0,
      python: 0,
    };

    let matchedChallenges = 0;

    for (const event of challengeEvents) {
      const challenge = challengeById.get(event.sourceId);

      if (!challenge) {
        continue;
      }

      matchedChallenges += 1;
      difficultyCounts[challenge.difficulty] += 1;
      challengeLanguageCounts[challenge.language] += 1;
    }

    const challenges = {
      total: user.completedChallenges,
      matched: matchedChallenges,
      byDifficulty: Object.entries(difficultyCounts).map(
        ([difficulty, count]) => ({
          difficulty,
          count,
        }),
      ),
      byLanguage: Object.entries(challengeLanguageCounts).map(
        ([language, count]) => ({
          language,
          count,
        }),
      ),
    };

    // XP breakdown
    const xpCounts: Record<string, { xp: number; count: number }> = {
      analysis: { xp: 0, count: 0 },
      challenge: { xp: 0, count: 0 },
      milestone: { xp: 0, count: 0 },
      "daily-quest": { xp: 0, count: 0 },
    };

    for (const result of xpResults) {
      if (result._id in xpCounts) {
        xpCounts[result._id] = {
          xp: result.totalXp,
          count: result.count,
        };
      }
    }

    const xpBreakdown = Object.entries(xpCounts).map(([source, values]) => ({
      source,
      ...values,
    }));

    // Daily activity trend: analyses and completed challenges only
    const activityByDate = new Map<
      string,
      { analyses: number; challenges: number }
    >();

    for (const dateKey of getDateKeys(start)) {
      activityByDate.set(dateKey, {
        analyses: 0,
        challenges: 0,
      });
    }

    for (const result of activityResults) {
      const dateKey = result._id.date;
      const day = activityByDate.get(dateKey);

      if (!day) {
        continue;
      }

      if (result._id.sourceType === "analysis") {
        day.analyses = result.count;
      }

      if (result._id.sourceType === "challenge") {
        day.challenges = result.count;
      }
    }

    const activityTrend = Array.from(activityByDate.entries()).map(
      ([date, counts]) => ({
        date,
        analyses: counts.analyses,
        challenges: counts.challenges,
        total: counts.analyses + counts.challenges,
      }),
    );

    // Recent activity
    const recentAnalysisActivities = recentAnalyses.map((analysis) => ({
      id: analysis._id.toString(),
      type: "analysis" as const,
      title: "AI Code Analysis",
      description: `${analysis.language} analysis`,
      language: analysis.language,
      xpAwarded: 10,
      createdAt: analysis.createdAt,
    }));

    const recentRewardActivities = recentProgressEvents.map((event) => {
      let title = "Progress Reward";
      let description = "Progression reward claimed";
      let language: string | null = null;

      if (event.sourceType === "challenge") {
        const challenge = challengeById.get(event.sourceId);

        title = challenge?.title ?? "Coding Challenge";
        description = challenge
          ? `${challenge.language} · ${challenge.difficulty}`
          : "Completed coding challenge";

        language = challenge?.language ?? null;
      }

      if (event.sourceType === "milestone") {
        const milestone = LEARNING_MILESTONES.find(
          (item) => item.id === event.sourceId,
        );

        title = milestone?.title ?? "Learning Milestone";
        description = "Milestone completed";
      }

      if (event.sourceType === "daily-quest") {
        const questId = event.sourceId.split(":").slice(1).join(":");
        const quest = DAILY_QUESTS.find((item) => item.id === questId);

        title = quest?.title ?? "Daily Quest";
        description = "Daily quest reward claimed";
      }

      return {
        id: event._id.toString(),
        type: event.sourceType,
        title,
        description,
        language,
        xpAwarded: event.xpAwarded,
        createdAt: event.createdAt,
      };
    });

    const recentActivity = [
      ...recentAnalysisActivities,
      ...recentRewardActivities,
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, RECENT_ACTIVITY_LIMIT)
      .map((activity) => ({
        ...activity,
        createdAt: new Date(activity.createdAt).toISOString(),
      }));

    return NextResponse.json({
      overview: {
        totalXp: user.totalXp,
        totalAnalyses: user.completedAnalyses,
        totalChallenges: user.completedChallenges,
        totalMilestones: user.completedMilestones,
        totalActivities: user.completedAnalyses + user.completedChallenges,
      },

      languages,

      challenges,

      xpBreakdown,

      activityTrend,

      recentActivity,

      periodDays: ACTIVITY_PERIOD_DAYS,
    });
  } catch (error) {
    console.error("Developer stats retrieval failed:", error);

    return jsonError("Unable to load developer statistics.", 500);
  }
}
