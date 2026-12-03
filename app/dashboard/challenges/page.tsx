import Link from "next/link";
import { connection } from "next/server";

import Challenges from "@/components/dashboard/Challenges";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { requireUser } from "@/lib/auth/permissions";
import { getPokemonElementTheme } from "@/lib/pokemon/theme";

export const instant = false;

export default async function ChallengesPage() {
  await connection();
  const user = await requireUser();

  return (
    <main
      data-element-theme={getPokemonElementTheme(user.selectedPokemon)}
      className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#0B0B0D] text-[#F5F2E9]"
    >
      <DashboardHeader userName={user.name} activePage="challenges" />

      <div className="mx-auto w-full max-w-7xl min-w-0 px-4 py-8 sm:px-8 sm:py-12 lg:py-14">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-[#A1A1AA] transition hover:text-[#E6BD69] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BD69] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0B0B0D]"
        >
          <span aria-hidden="true">←</span>
          Back to dashboard
        </Link>

        <section className="relative mt-6 min-w-0 overflow-hidden rounded-2xl border border-[#D6A84B]/20 bg-linear-to-br from-[#211B10] via-[#15130F] to-[#101012] p-5 sm:mt-7 sm:rounded-3xl sm:p-8 lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-32 h-64 w-64 rounded-full bg-[#D6A84B]/10 blur-3xl sm:h-80 sm:w-80"
          />

          <div className="relative min-w-0 max-w-3xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6BD69] sm:text-xs sm:tracking-[0.3em]">
              Practice & progression
            </p>

            <h1 className="mt-4 wrap-break-words text-3xl font-black leading-tight tracking-tight min-[400px]:text-4xl sm:mt-5 sm:text-5xl">
              Enter the
              <span className="block bg-linear-to-r from-[#E6BD69] to-[#D6A84B] bg-clip-text text-transparent">
                Challenge Arena
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-[#A1A1AA] sm:mt-5 sm:text-base sm:leading-7">
              Sharpen your JavaScript, TypeScript and Python skills through
              practical coding questions. Solve challenges, earn XP and help
              your companion grow stronger.
            </p>

            <div className="mt-6 flex flex-wrap gap-2 sm:mt-7">
              {["JavaScript", "TypeScript", "Python"].map((language) => (
                <span
                  key={language}
                  className="rounded-full border border-[#D6A84B]/20 bg-[#D6A84B]/8 px-3 py-2 text-[11px] font-semibold text-[#E6BD69] sm:px-4 sm:text-xs"
                >
                  {language}
                </span>
              ))}
            </div>
          </div>
        </section>

        <div className="mt-7 min-w-0 sm:mt-10">
          <Challenges />
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-[11px] leading-6 text-white/30 sm:mt-10 sm:text-xs">
          Challenge answers are validated securely on the server. Each challenge
          can award XP only once.
        </p>
      </div>
    </main>
  );
}
