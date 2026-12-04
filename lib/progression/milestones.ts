import "server-only";

export const LEARNING_MILESTONES = [
  {
    id: "first-analysis",
    title: "First Analysis",
    description: "Complete your first AI code analysis.",
    requirement: "Complete 1 AI analysis",
    category: "analysis",
    target: 1,
  },
  {
    id: "analysis-apprentice",
    title: "Analysis Apprentice",
    description: "Build your debugging skills through repeated AI analyses.",
    requirement: "Complete 5 AI analyses",
    category: "analysis",
    target: 5,
  },
  {
    id: "analysis-specialist",
    title: "Analysis Specialist",
    description: "Strengthen your debugging skills with consistent practice.",
    requirement: "Complete 10 AI analyses",
    category: "analysis",
    target: 10,
  },
  {
    id: "analysis-master",
    title: "Analysis Master",
    description: "Become a dedicated problem solver through repeated analysis.",
    requirement: "Complete 25 AI analyses",
    category: "analysis",
    target: 25,
  },
  {
    id: "first-challenge",
    title: "First Challenge",
    description: "Solve your first coding challenge.",
    requirement: "Complete 1 coding challenge",
    category: "challenge",
    target: 1,
  },
  {
    id: "challenge-explorer",
    title: "Challenge Explorer",
    description: "Keep sharpening your skills by solving more challenges.",
    requirement: "Complete 5 coding challenges",
    category: "challenge",
    target: 5,
  },
  {
    id: "challenge-veteran",
    title: "Challenge Veteran",
    description: "Prove your consistency across coding challenges.",
    requirement: "Complete 10 coding challenges",
    category: "challenge",
    target: 10,
  },
  {
    id: "challenge-master",
    title: "Challenge Master",
    description: "Demonstrate strong coding practice and persistence.",
    requirement: "Complete 25 coding challenges",
    category: "challenge",
    target: 25,
  },
  {
    id: "dedicated-developer",
    title: "Dedicated Developer",
    description: "Build consistency across analysis and coding practice.",
    requirement: "Complete 10 combined activities",
    category: "combined",
    target: 10,
  },
  {
    id: "consistent-developer",
    title: "Consistent Developer",
    description: "Maintain a balanced routine of debugging and coding.",
    requirement: "Complete 25 combined activities",
    category: "combined",
    target: 25,
  },
  {
    id: "elite-developer",
    title: "Elite Developer",
    description: "Show your dedication across debugging and coding practice.",
    requirement: "Complete 50 combined activities",
    category: "combined",
    target: 50,
  },
] as const;

export type LearningMilestone = (typeof LEARNING_MILESTONES)[number];

export function isMilestoneEligible(
  milestone: LearningMilestone,
  progress: {
    completedAnalyses: number;
    completedChallenges: number;
  },
): boolean {
  switch (milestone.category) {
    case "analysis":
      return progress.completedAnalyses >= milestone.target;

    case "challenge":
      return progress.completedChallenges >= milestone.target;

    case "combined":
      return (
        progress.completedAnalyses + progress.completedChallenges >=
        milestone.target
      );
  }
}
