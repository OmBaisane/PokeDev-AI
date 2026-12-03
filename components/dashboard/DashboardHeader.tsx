import Image from "next/image";
import Link from "next/link";

import { logoutAction } from "@/app/actions/logout";
import ThemeSwitcher from "@/components/dashboard/ThemeSwitcher";
import MobileDashboardNav from "@/components/dashboard/MobileDashboardNav";
import DesktopDashboardNav from "@/components/dashboard/DesktopDashboardNav";
import QuestRewardIndicator from "@/components/dashboard/QuestRewardIndicator";

type DashboardHeaderProps = {
  activePage:
    | "dashboard"
    | "debug-lab"
    | "challenges"
    | "quests"
    | "milestones"
    | "achievements"
    | "stats"
    | "history"
    | "profile";
  userName: string;
};

export default function DashboardHeader({
  userName,
  activePage,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0B0B0D]/95 shadow-lg shadow-black/10 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-3 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3 py-3 sm:py-4">
          <Link
            href="/dashboard"
            className="flex shrink-0 items-center gap-1.5 sm:gap-2"
            aria-label="PokeDev AI dashboard"
          >
            <Image
              src="/branding/pokedev-symbol.png"
              alt=""
              width={32}
              height={32}
              priority
              className="h-7 w-7 shrink-0 object-contain sm:h-9 sm:w-9"
            />

            <div>
              <p className="whitespace-nowrap text-[13px] font-bold tracking-tight sm:text-lg">
                PokeDev <span className="text-[#D6A84B]">AI</span>
              </p>
              <p className="whitespace-nowrap text-[6px] font-semibold tracking-[0.16em] text-white/35 sm:text-[9px] sm:tracking-[0.24em]">
                TRAIN. CODE. EVOLVE.
              </p>
            </div>
          </Link>

          <DesktopDashboardNav activePage={activePage} />

          <div className="ml-auto flex shrink-0 items-center lg:hidden">
            <MobileDashboardNav activePage={activePage} />
          </div>

          <div className="flex w-full items-center justify-end gap-2 sm:w-auto sm:gap-3 lg:ml-auto">
            <div className="hidden text-right sm:block">
              <p className="max-w-40 truncate text-sm font-semibold text-white/85">
                {userName}
              </p>
              <p className="text-[10px] text-white/35">Developer Trainer</p>
            </div>

            <QuestRewardIndicator />

            <ThemeSwitcher />

            <form action={logoutAction}>
              <button
                type="submit"
                className="whitespace-nowrap rounded-lg border border-white/10 px-2.5 py-2 text-[10px] font-semibold text-white/65 transition hover:border-red-400/30 hover:bg-red-400/[0.07] hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BD69] sm:rounded-xl sm:px-4 sm:text-sm"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}
