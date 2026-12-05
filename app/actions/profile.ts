"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/auth/permissions";
import { connectToDatabase } from "@/lib/db/mongoose";
import { ACHIEVEMENTS } from "@/lib/progression/achievements";
import { User } from "@/models/User";

const trainerNameSchema = z
  .string()
  .trim()
  .min(2, "Trainer name must contain at least 2 characters.")
  .max(60, "Trainer name cannot exceed 60 characters.");

const featuredBadgesSchema = z
  .array(z.string().min(1).max(100))
  .max(3, "You can feature a maximum of three badges.")
  .refine(
    (ids) => new Set(ids).size === ids.length,
    "Duplicate badges are not allowed.",
  );

export async function updateTrainerNameAction(name: unknown) {
  const parsed = trainerNameSchema.safeParse(name);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid trainer name.",
    };
  }

  const user = await requireUser();
  await connectToDatabase();

  const updatedUser = await User.findOneAndUpdate(
    { _id: user.id, isActive: true },
    { $set: { name: parsed.data } },
    { returnDocument: "after", runValidators: true },
  )
    .select("name")
    .lean();

  if (!updatedUser) {
    return {
      success: false,
      message: "Unable to update trainer name.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");

  return {
    success: true,
    message: "Trainer name updated successfully.",
    name: updatedUser.name,
  };
}

export async function updateFeaturedBadgesAction(badgeIds: unknown) {
  const parsed = featuredBadgesSchema.safeParse(badgeIds);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid badge selection.",
    };
  }

  const user = await requireUser();
  await connectToDatabase();

  const currentUser = await User.findOne({
    _id: user.id,
    isActive: true,
  })
    .select("completedAnalyses completedChallenges completedMilestones totalXp")
    .lean();

  if (!currentUser) {
    return {
      success: false,
      message: "Unable to find your trainer account.",
    };
  }

  const progress = {
    completedAnalyses: currentUser.completedAnalyses ?? 0,
    completedChallenges: currentUser.completedChallenges ?? 0,
    completedMilestones: currentUser.completedMilestones ?? 0,
    totalXp: currentUser.totalXp ?? 0,
    totalActivities:
      (currentUser.completedAnalyses ?? 0) +
      (currentUser.completedChallenges ?? 0),
  };

  const unlockedIds = new Set(
    ACHIEVEMENTS.filter(
      (achievement) => progress[achievement.metric] >= achievement.target,
    ).map((achievement) => achievement.id),
  );

  const invalidIds = parsed.data.filter((id) => !unlockedIds.has(id));

  if (invalidIds.length > 0) {
    return {
      success: false,
      message: "You can only feature achievements you have unlocked.",
    };
  }

  await User.updateOne(
    { _id: user.id, isActive: true },
    { $set: { featuredBadgeIds: parsed.data } },
    { runValidators: true },
  );

  revalidatePath("/dashboard/profile");

  return {
    success: true,
    message: "Featured badges updated successfully.",
    featuredBadgeIds: parsed.data,
  };
}
