import "server-only";

import mongoose from "mongoose";

import { User } from "@/models/User";
import { ProgressEvent } from "@/models/ProgressEvent";
import { connectToDatabase } from "@/lib/db/mongoose";

import {
  XP_REWARDS,
  getPokemonProgression,
  type ChallengeDifficulty,
} from "@/lib/progression/config";

import { DAILY_QUESTS, getUtcDateKey } from "@/lib/progression/daily-quests";
import {
  WEEKLY_QUESTS,
  getUtcWeekRange,
} from "@/lib/progression/weekly-quests";

type AwardProgressionXpInput =
  | {
      userId: string;
      sourceType: "analysis";
      sourceId: string;
    }
  | {
      userId: string;
      sourceType: "challenge";
      sourceId: string;
      difficulty: ChallengeDifficulty;
    }
  | {
      userId: string;
      sourceType: "milestone";
      sourceId: string;
    }
  | {
      userId: string;
      sourceType: "daily-quest";
      questId: string;
      dateKey: string;
    }
  | {
      userId: string;
      sourceType: "daily-login";
      dateKey: string;
    }
  | {
      userId: string;
      sourceType: "weekly-quest";
      questId: string;
      weekKey: string;
    };

type AwardProgressionXpResult = {
  awarded: boolean;
  xpAwarded: number;
  totalXp?: number;
  pokemonName?: string | null;
  pokemonXp?: number;
  previousLevel?: number;
  previousEvolutionStage?: number;
  level?: number;
  evolutionStage?: number;
};

function getRewardAmount(input: AwardProgressionXpInput): number {
  switch (input.sourceType) {
    case "analysis":
      return XP_REWARDS.analysis;

    case "challenge":
      return XP_REWARDS.challenge[input.difficulty];

    case "milestone":
      return XP_REWARDS.milestone;

    case "daily-login": {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(input.dateKey) ||
        input.dateKey !== getUtcDateKey()
      ) {
        throw new Error("Daily login reward has expired.");
      }

      return XP_REWARDS.dailyLogin;
    }

    case "daily-quest": {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(input.dateKey) ||
        input.dateKey !== getUtcDateKey()
      ) {
        throw new Error("Daily quest has expired.");
      }

      const quest = DAILY_QUESTS.find(
        (dailyQuest) => dailyQuest.id === input.questId,
      );

      if (!quest) {
        throw new Error("Invalid daily quest.");
      }

      return quest.rewardXp;
    }

    case "weekly-quest": {
      const { weekKey } = getUtcWeekRange();

      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(input.weekKey) ||
        input.weekKey !== weekKey
      ) {
        throw new Error("Weekly quest has expired.");
      }

      const quest = WEEKLY_QUESTS.find(
        (weeklyQuest) => weeklyQuest.id === input.questId,
      );

      if (!quest) {
        throw new Error("Invalid weekly quest.");
      }

      return quest.reward;
    }
  }
}

function getProgressionSourceId(input: AwardProgressionXpInput): string {
  switch (input.sourceType) {
    case "daily-login":
      return input.dateKey;

    case "daily-quest":
      return `${input.dateKey}:${input.questId}`;

    case "weekly-quest":
      return `${input.weekKey}:${input.questId}`;

    default:
      return input.sourceId.trim();
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function awardProgressionXp(
  input: AwardProgressionXpInput,
): Promise<AwardProgressionXpResult> {
  if (!mongoose.isValidObjectId(input.userId)) {
    throw new Error("Invalid user ID.");
  }

  const sourceId = getProgressionSourceId(input);

  if (!sourceId || sourceId.length > 150) {
    throw new Error("Invalid progression source ID.");
  }

  const xpAwarded = getRewardAmount(input);

  await connectToDatabase();
  await ProgressEvent.init();

  const session = await mongoose.startSession();

  let result: AwardProgressionXpResult | null = null;

  try {
    await session.withTransaction(async () => {
      const user = await User.findById(input.userId).session(session);

      if (!user) {
        throw new Error("User not found.");
      }

      if (!user.isActive) {
        throw new Error("User is not eligible for progression rewards.");
      }

      const pokemonName = user.selectedPokemon ?? null;

      const event = new ProgressEvent({
        userId: user._id,
        sourceType: input.sourceType,
        sourceId,
        xpAwarded,
        pokemonName,
      });

      await event.save({ session });

      const increments: Record<string, number> = {
        totalXp: xpAwarded,
      };

      if (input.sourceType === "analysis") {
        increments.completedAnalyses = 1;
      }

      if (input.sourceType === "challenge") {
        increments.completedChallenges = 1;
      }

      if (input.sourceType === "milestone") {
        increments.completedMilestones = 1;
      }

      let pokemonResult: ReturnType<typeof getPokemonProgression> | null = null;

      let previousPokemonResult: ReturnType<
        typeof getPokemonProgression
      > | null = null;

      if (pokemonName) {
        const currentPokemonXp = user.pokemonProgress?.[pokemonName]?.xp ?? 0;

        previousPokemonResult = getPokemonProgression(currentPokemonXp);

        pokemonResult = getPokemonProgression(currentPokemonXp + xpAwarded);

        increments[`pokemonProgress.${pokemonName}.xp`] = xpAwarded;
      }

      const updateOperations: Record<string, unknown> = {
        $inc: increments,
      };

      if (pokemonName && pokemonResult) {
        updateOperations.$set = {
          [`pokemonProgress.${pokemonName}.level`]: pokemonResult.level,
          [`pokemonProgress.${pokemonName}.evolutionStage`]:
            pokemonResult.evolutionStage,
        };
      }

      const updatedUser = await User.findByIdAndUpdate(
        user._id,
        updateOperations,
        {
          returnDocument: "after",
          session,
          runValidators: true,
        },
      );

      if (!updatedUser) {
        throw new Error("Could not update user progression.");
      }

      result = {
        awarded: true,
        xpAwarded,
        totalXp: updatedUser.totalXp,
        pokemonName,
        ...(pokemonName && pokemonResult && previousPokemonResult
          ? {
              pokemonXp: updatedUser.pokemonProgress[pokemonName].xp,
              previousLevel: previousPokemonResult.level,
              previousEvolutionStage: previousPokemonResult.evolutionStage,
              level: pokemonResult.level,
              evolutionStage: pokemonResult.evolutionStage,
            }
          : {}),
      };
    });

    if (!result) {
      throw new Error("Progression reward could not be processed.");
    }

    return result;
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return {
        awarded: false,
        xpAwarded: 0,
      };
    }

    throw error;
  } finally {
    await session.endSession();
  }
}
