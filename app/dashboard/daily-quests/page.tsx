import { connection } from "next/server";

import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DailyQuests from "@/components/dashboard/DailyQuests";
import { requireVerifiedUser } from "@/lib/auth/permissions";
import { getPokemonElementTheme } from "@/lib/pokemon/theme";

export const instant = false;

export default async function DailyQuestsPage() {
  await connection();

  const user = await requireVerifiedUser();

  return (
    <main
      data-element-theme={getPokemonElementTheme(user.selectedPokemon)}
      className="min-h-screen bg-[#0B0B0D] text-[#F5F2E9]"
    >
      <DashboardHeader userName={user.name} activePage="daily-quests" />

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <DailyQuests />
      </div>
    </main>
  );
}
