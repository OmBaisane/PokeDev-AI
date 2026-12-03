export const WEEKLY_QUESTS = [
  {
    id: "weekly-debug-explorer",
    title: "Debug Explorer",
    description: "Complete 5 AI code analyses this week.",
    targetAnalyses: 5,
    targetChallenges: 0,
    reward: 50,
  },
  {
    id: "weekly-challenge-hunter",
    title: "Challenge Hunter",
    description: "Complete 5 coding challenges this week.",
    targetAnalyses: 0,
    targetChallenges: 5,
    reward: 75,
  },
  {
    id: "weekly-balanced-trainer",
    title: "Balanced Trainer",
    description: "Complete 3 analyses and 3 coding challenges this week.",
    targetAnalyses: 3,
    targetChallenges: 3,
    reward: 100,
  },
] as const;

export type WeeklyQuestId = (typeof WEEKLY_QUESTS)[number]["id"];

export function getUtcWeekRange(date = new Date()) {
  const start = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );

  const day = start.getUTCDay();
  const daysSinceMonday = (day + 6) % 7;

  start.setUTCDate(start.getUTCDate() - daysSinceMonday);

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);

  const weekKey = start.toISOString().slice(0, 10);

  return {
    weekKey,
    start,
    end,
  };
}

export function getWeeklyQuestProgress(
  quest: (typeof WEEKLY_QUESTS)[number],
  completedAnalyses: number,
  completedChallenges: number,
) {
  const analyses = Math.min(completedAnalyses, quest.targetAnalyses);
  const challenges = Math.min(completedChallenges, quest.targetChallenges);

  const totalTarget = quest.targetAnalyses + quest.targetChallenges;
  const totalCompleted = analyses + challenges;

  return {
    completedAnalyses: analyses,
    completedChallenges: challenges,
    totalTarget,
    totalCompleted,
    isComplete: totalCompleted >= totalTarget,
    progress:
      totalTarget === 0
        ? 0
        : Math.min(100, Math.round((totalCompleted / totalTarget) * 100)),
  };
}
