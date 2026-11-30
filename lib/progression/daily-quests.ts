import "server-only";

export type DailyQuestActivityType = "analysis" | "challenge";

export type DailyQuestRequirement = {
  sourceType: DailyQuestActivityType;
  target: number;
};

export type DailyQuest = {
  id: string;
  title: string;
  description: string;
  icon: string;
  rewardXp: number;
  requirements: DailyQuestRequirement[];
};

export type DailyQuestActivityCounts = Record<DailyQuestActivityType, number>;

export const DAILY_QUESTS: DailyQuest[] = [
  {
    id: "debug-explorer",
    title: "Debug Explorer",
    description: "Complete 1 AI code analysis.",
    icon: "🔍",
    rewardXp: 20,
    requirements: [{ sourceType: "analysis", target: 1 }],
  },
  {
    id: "challenge-hunter",
    title: "Challenge Hunter",
    description: "Complete 2 coding challenges.",
    icon: "⚡",
    rewardXp: 30,
    requirements: [{ sourceType: "challenge", target: 2 }],
  },
  {
    id: "consistency-builder",
    title: "Consistency Builder",
    description: "Complete 1 AI analysis and 1 coding challenge.",
    icon: "🎯",
    rewardXp: 25,
    requirements: [
      { sourceType: "analysis", target: 1 },
      { sourceType: "challenge", target: 1 },
    ],
  },
];

export function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getUtcDayRange(date: Date = new Date()) {
  const dateKey = getUtcDateKey(date);
  const start = new Date(`${dateKey}T00:00:00.000Z`);
  const end = new Date(start);

  end.setUTCDate(end.getUTCDate() + 1);

  return {
    dateKey,
    start,
    end,
  };
}

export function getDailyQuestProgress(
  quest: DailyQuest,
  activityCounts: DailyQuestActivityCounts,
) {
  const requirements = quest.requirements.map((requirement) => {
    const current = activityCounts[requirement.sourceType] ?? 0;
    const progress = Math.min(current, requirement.target);

    return {
      sourceType: requirement.sourceType,
      current,
      progress,
      target: requirement.target,
      completed: current >= requirement.target,
    };
  });

  const progress = requirements.reduce(
    (total, requirement) => total + requirement.progress,
    0,
  );

  const target = requirements.reduce(
    (total, requirement) => total + requirement.target,
    0,
  );

  const completed = requirements.every((requirement) => requirement.completed);

  return {
    progress,
    target,
    percentage: target > 0 ? Math.round((progress / target) * 100) : 0,
    completed,
    requirements,
  };
}
