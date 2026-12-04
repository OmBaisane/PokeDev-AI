import { connection, NextResponse } from "next/server";
import mongoose from "mongoose";

import { getCurrentUser } from "@/lib/auth/dal";
import { connectToDatabase } from "@/lib/db/mongoose";

import { DebugAnalysis } from "@/models/DebugAnalysis";
import { ProgressEvent } from "@/models/ProgressEvent";

import { challengeBank } from "@/lib/challenges/bank";
import { LEARNING_MILESTONES } from "@/lib/progression/milestones";
import { DAILY_QUESTS } from "@/lib/progression/daily-quests";
import { WEEKLY_QUESTS } from "@/lib/progression/weekly-quests";

const ACTIVITY_PERIOD_DAYS = 30;
const RECENT_ACTIVITY_LIMIT = 10;

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const userObjectId = new mongoose.Types.ObjectId(user.id);

    // Use UTC consistently for activity aggregation and date labels.
    const periodStart = new Date();
    periodStart.setUTCHours(0, 0, 0, 0);
    periodStart.setUTCDate(periodStart.getUTCDate() - ACTIVITY_PERIOD_DAYS + 1);

    const [
      languageResults,
      xpResults,
      challengeEvents,
      activityResults,
      recentAnalyses,
      recentProgressEvents,
      totalAnalyses,
      totalMilestones,
    ] = await Promise.all([
      // Lifetime language breakdown.
      DebugAnalysis.aggregate([
        {
          $match: {
            userId: userObjectId,
          },
        },
        {
          $group: {
            _id: "$language",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // Lifetime XP breakdown.
      ProgressEvent.aggregate([
        { $match: { userId: userObjectId } },
        {
          $group: {
            _id: "$sourceType",
            xp: { $sum: "$xpAwarded" },
            count: { $sum: 1 },
          },
        },
      ]),

      // All challenge completion events.
      ProgressEvent.find({
        userId: userObjectId,
        sourceType: "challenge",
      })
        .select("sourceId createdAt xpAwarded")
        .sort({ createdAt: -1 })
        .lean(),

      // Last 30 UTC days of analysis activity.
      DebugAnalysis.aggregate([
        {
          $match: {
            userId: userObjectId,
            createdAt: { $gte: periodStart },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            analyses: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Latest saved analyses.
      DebugAnalysis.find({ userId: userObjectId })
        .select("_id language createdAt")
        .sort({ createdAt: -1 })
        .limit(RECENT_ACTIVITY_LIMIT)
        .lean(),

      // Latest non-analysis reward events.
      ProgressEvent.find({
        userId: userObjectId,
        sourceType: {
          $in: [
            "challenge",
            "milestone",
            "daily-login",
            "daily-quest",
            "weekly-quest",
          ],
        },
      })
        .select("sourceType sourceId xpAwarded createdAt")
        .sort({ createdAt: -1 })
        .limit(RECENT_ACTIVITY_LIMIT)
        .lean(),

      DebugAnalysis.countDocuments({
        userId: userObjectId,
      }),

      ProgressEvent.countDocuments({
        userId: userObjectId,
        sourceType: "milestone",
      }),
    ]);

    // XP breakdown by reward source.
    const xpCounts: Record<string, { xp: number; count: number }> = {
      analysis: { xp: 0, count: 0 },
      challenge: { xp: 0, count: 0 },
      milestone: { xp: 0, count: 0 },
      "daily-login": { xp: 0, count: 0 },
      "daily-quest": { xp: 0, count: 0 },
      "weekly-quest": { xp: 0, count: 0 },
    };

    for (const result of xpResults) {
      if (Object.hasOwn(xpCounts, result._id)) {
        xpCounts[result._id] = {
          xp: result.xp,
          count: result.count,
        };
      }
    }

    // Challenge completion statistics.
    const challengeCounts: Record<string, number> = {
      beginner: 0,
      intermediate: 0,
      advanced: 0,
    };

    const challengeLanguageCounts = new Map<string, number>();

    for (const event of challengeEvents) {
      const challenge = challengeBank.find(
        (item) => item.id === event.sourceId,
      );

      if (!challenge) continue;

      if (Object.hasOwn(challengeCounts, challenge.difficulty)) {
        challengeCounts[challenge.difficulty] += 1;
      }

      challengeLanguageCounts.set(
        challenge.language,
        (challengeLanguageCounts.get(challenge.language) ?? 0) + 1,
      );
    }

    const challengeLanguages = Array.from(
      challengeLanguageCounts,
      ([language, count]) => ({ language, count }),
    ).sort((a, b) => b.count - a.count);

    // Activity trend for the last 30 UTC days.
    const activityMap = new Map<
      string,
      { analyses: number; challenges: number }
    >();

    for (const result of activityResults) {
      activityMap.set(result._id, {
        analyses: result.analyses,
        challenges: 0,
      });
    }

    const challengeTrendResults = await ProgressEvent.aggregate([
      {
        $match: {
          userId: userObjectId,
          sourceType: "challenge",
          createdAt: { $gte: periodStart },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "UTC",
            },
          },
          challenges: { $sum: 1 },
        },
      },
    ]);

    for (const result of challengeTrendResults) {
      const existing = activityMap.get(result._id) ?? {
        analyses: 0,
        challenges: 0,
      };

      existing.challenges = result.challenges;
      activityMap.set(result._id, existing);
    }

    const activityTrend: Array<{
      date: string;
      analyses: number;
      challenges: number;
    }> = [];

    for (let i = ACTIVITY_PERIOD_DAYS - 1; i >= 0; i--) {
      const date = new Date();
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCDate(date.getUTCDate() - i);

      const dateKey = date.toISOString().slice(0, 10);
      const activity = activityMap.get(dateKey);

      activityTrend.push({
        date: dateKey,
        analyses: activity?.analyses ?? 0,
        challenges: activity?.challenges ?? 0,
      });
    }

    // Match each recent analysis with its own reward event.
    const recentAnalysisIds = recentAnalyses.map((analysis) =>
      analysis._id.toString(),
    );

    const analysisRewardEvents =
      recentAnalysisIds.length > 0
        ? await ProgressEvent.find({
            userId: userObjectId,
            sourceType: "analysis",
            sourceId: { $in: recentAnalysisIds },
          })
            .select("sourceId xpAwarded")
            .lean()
        : [];

    const analysisXpById = new Map(
      analysisRewardEvents.map((event) => [event.sourceId, event.xpAwarded]),
    );

    const analysisActivity = recentAnalyses.map((analysis) => ({
      type: "analysis",
      title: "Code Analysis",
      description: `${analysis.language} code analyzed`,
      language: analysis.language,
      xpAwarded: analysisXpById.get(analysis._id.toString()) ?? 0,
      createdAt: analysis.createdAt.toISOString(),
    }));

    // Recent reward activity.
    const rewardActivity = recentProgressEvents.map((event) => {
      let title = "XP Reward";
      let description = "Progress reward claimed";

      if (event.sourceType === "challenge") {
        const challenge = challengeBank.find(
          (item) => item.id === event.sourceId,
        );

        title = challenge?.title ?? "Coding Challenge";
        description = "Challenge completed";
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

      if (event.sourceType === "daily-login") {
        title = "Daily Login Reward";
        description = "Daily login reward claimed";
      }

      if (event.sourceType === "weekly-quest") {
        const questId = event.sourceId.split(":").slice(1).join(":");
        const quest = WEEKLY_QUESTS.find((item) => item.id === questId);

        title = quest?.title ?? "Weekly Quest";
        description = "Weekly quest reward claimed";
      }

      return {
        type: event.sourceType,
        title,
        description,
        language: null,
        xpAwarded: event.xpAwarded,
        createdAt: event.createdAt.toISOString(),
      };
    });

    const recentActivity = [...analysisActivity, ...rewardActivity]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, RECENT_ACTIVITY_LIMIT);

    const languages = languageResults.map((result) => ({
      language: result._id,
      count: result.count,
    }));

    const totalChallenges = challengeEvents.length;

    const totalXp = Object.values(xpCounts).reduce(
      (total, item) => total + item.xp,
      0,
    );

    const totalRewardEvents = Object.values(xpCounts).reduce(
      (total, item) => total + item.count,
      0,
    );

    // Analysis rewards belong to analyses, so don't count them twice.
    const nonAnalysisRewardEvents = totalRewardEvents - xpCounts.analysis.count;

    const totalActivities = totalAnalyses + nonAnalysisRewardEvents;

    const xpBreakdown = Object.entries(xpCounts).map(([source, data]) => ({
      source,
      xp: data.xp,
      count: data.count,
    }));

    return NextResponse.json({
      overview: {
        totalXp,
        totalAnalyses,
        totalChallenges,
        totalMilestones,
        totalActivities,
      },
      languages,
      challenges: challengeCounts,
      challengeLanguages,
      xpBreakdown,
      activityTrend,
      recentActivity,
      periodDays: ACTIVITY_PERIOD_DAYS,
    });
  } catch (error) {
    console.error("Developer stats error:", error);

    return NextResponse.json(
      { error: "Failed to load developer stats" },
      { status: 500 },
    );
  }
}
