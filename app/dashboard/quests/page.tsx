import { connection } from "next/server";

import DashboardHeader from "@/components/dashboard/DashboardHeader";
import Quests from "@/components/dashboard/Quests";
import { requireUser } from "@/lib/auth/permissions";
import { getPokemonElementTheme } from "@/lib/pokemon/theme";

export const instant = false;

export default async function QuestsPage() {
  await connection();

  const user = await requireUser();

  return (
    <main
      data-element-theme={getPokemonElementTheme(user.selectedPokemon)}
      className="min-h-screen bg-[#0B0B0D] text-[#F5F2E9]"
    >
      <DashboardHeader userName={user.name} activePage="quests" />

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <Quests />
      </div>
    </main>
  );
}
