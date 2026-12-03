import { Suspense } from "react";
import { connection } from "next/server";

import Profile from "@/components/dashboard/Profile";
import ProfileActivity from "@/components/dashboard/ProfileActivity";
import DashboardHeader from "@/components/dashboard/DashboardHeader";

import { requireUser } from "@/lib/auth/permissions";
import { getPokemonProgression } from "@/lib/progression/config";
import { getPokemonElementTheme } from "@/lib/pokemon/theme";

function ProfileLoading() {
  return (
    <div className="min-h-screen bg-[#0B0B0D] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-8 w-48 rounded-lg bg-zinc-800" />
        <div className="h-48 rounded-2xl bg-zinc-900" />
        <div className="h-32 rounded-2xl bg-zinc-900" />
        <div className="h-64 rounded-2xl bg-zinc-900" />
      </div>
    </div>
  );
}

async function ProfileContent() {
  await connection();

  const user = await requireUser();
  const trainerProgress = getPokemonProgression(user.totalXp);
  const theme = getPokemonElementTheme(user.selectedPokemon);

  return (
    <div
      className="min-h-screen bg-[#0B0B0D] text-white"
      data-element-theme={theme}
    >
      <DashboardHeader activePage="profile" userName={user.name} />

      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <Profile
          user={{
            id: user.id,
            name: user.name,
            totalXp: user.totalXp,
            completedAnalyses: user.completedAnalyses,
            completedChallenges: user.completedChallenges,
            completedMilestones: user.completedMilestones,
            featuredBadgeIds: user.featuredBadgeIds,
            createdAt: user.createdAt,
            selectedPokemon: user.selectedPokemon,
            selectedPokemonProgress: user.selectedPokemonProgress,
          }}
          trainerProgress={trainerProgress}
        />

        <div className="mx-auto mt-10 w-full max-w-6xl">
          <ProfileActivity />
        </div>
      </main>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <ProfileContent />
    </Suspense>
  );
}
