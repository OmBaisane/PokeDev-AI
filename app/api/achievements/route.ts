import { connection, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/dal";
import { connectToDatabase } from "@/lib/db/mongoose";
import { User } from "@/models/User";
import { ACHIEVEMENTS } from "@/lib/progression/achievements";

export async function GET() {
  await connection();

  try {
    const authUser = await getCurrentUser();

    if (!authUser) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    if (!authUser.emailVerifiedAt) {
      return NextResponse.json(
        { error: "Please verify your email first." },
        { status: 403 },
      );
    }

    await connectToDatabase();

    const user = await User.findById(authUser.id)
      .select(
        "completedAnalyses completedChallenges completedMilestones totalXp",
      )
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const progress = {
      completedAnalyses: user.completedAnalyses ?? 0,
      completedChallenges: user.completedChallenges ?? 0,
      completedMilestones: user.completedMilestones ?? 0,
      totalXp: user.totalXp ?? 0,
      totalActivities:
        (user.completedAnalyses ?? 0) + (user.completedChallenges ?? 0),
    };

    const achievements = ACHIEVEMENTS.map((achievement) => {
      const current = progress[achievement.metric];

      return {
        ...achievement,
        current,
        unlocked: current >= achievement.target,
        percentage: Math.min(
          100,
          Math.round((current / achievement.target) * 100),
        ),
      };
    });

    return NextResponse.json({
      achievements,
      stats: {
        total: achievements.length,
        unlocked: achievements.filter((item) => item.unlocked).length,
        locked: achievements.filter((item) => !item.unlocked).length,
      },
    });
  } catch (error) {
    console.error("[Achievements] Failed to load:", error);

    return NextResponse.json(
      { error: "Unable to load achievements." },
      { status: 500 },
    );
  }
}
