export type AchievementMetric =
  | "completedAnalyses"
  | "completedChallenges"
  | "completedMilestones"
  | "totalXp"
  | "totalActivities";

export type Achievement = {
  id: string;
  title: string;
  description: string;
  requirement: string;
  metric: AchievementMetric;
  target: number;
  icon: string;
  rarity: "common" | "rare" | "epic" | "legendary";
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-debug",
    title: "First Debug",
    description: "Complete your first AI code analysis.",
    requirement: "Complete 1 AI analysis",
    metric: "completedAnalyses",
    target: 1,
    icon: "🔍",
    rarity: "common",
  },
  {
    id: "debug-specialist",
    title: "Debug Specialist",
    description: "Complete 10 AI code analyses.",
    requirement: "Complete 10 AI analyses",
    metric: "completedAnalyses",
    target: 10,
    icon: "🧠",
    rarity: "rare",
  },
  {
    id: "first-challenge",
    title: "Challenge Accepted",
    description: "Solve your first coding challenge.",
    requirement: "Complete 1 coding challenge",
    metric: "completedChallenges",
    target: 1,
    icon: "⚡",
    rarity: "common",
  },
  {
    id: "challenge-master",
    title: "Challenge Master",
    description: "Solve 10 coding challenges.",
    requirement: "Complete 10 coding challenges",
    metric: "completedChallenges",
    target: 10,
    icon: "🏆",
    rarity: "epic",
  },
  {
    id: "xp-collector",
    title: "XP Collector",
    description: "Earn 500 total XP.",
    requirement: "Earn 500 total XP",
    metric: "totalXp",
    target: 500,
    icon: "✨",
    rarity: "rare",
  },
  {
    id: "milestone-hunter",
    title: "Milestone Hunter",
    description: "Claim five learning milestones.",
    requirement: "Complete 5 learning milestones",
    metric: "completedMilestones",
    target: 5,
    icon: "🎯",
    rarity: "epic",
  },
  {
    id: "dedicated-developer",
    title: "Dedicated Developer",
    description: "Complete 25 development activities.",
    requirement: "Complete 25 combined activities",
    metric: "totalActivities",
    target: 25,
    icon: "👑",
    rarity: "legendary",
  },
];
