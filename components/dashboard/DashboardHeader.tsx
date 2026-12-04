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
      <div className="mx-auto max-w-[1600px] px-3 sm:px-6 xl:px-5 2xl:px-8">
        <div className="flex flex-col gap-3 py-3 xl:flex-row xl:items-center xl:justify-between xl:gap-4">
          {/* Brand and mobile navigation */}
          <div className="flex min-w-0 items-center justify-between gap-3 xl:shrink-0">
            <Link
              href="/dashboard"
              className="flex shrink-0 items-center gap-2.5"
              aria-label="PokeDev AI dashboard"
            >
              <Image
                src="/branding/pokedev-symbol.png"
                alt=""
                width={36}
                height={36}
                priority
                className="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9"
              />

              <div className="min-w-0">
                <p className="whitespace-nowrap text-sm font-extrabold tracking-tight text-white sm:text-lg">
                  PokeDev <span className="text-[#D6A84B]">AI</span>
                </p>

                <p className="whitespace-nowrap text-[7px] font-semibold tracking-[0.2em] text-white/35 sm:text-[9px] sm:tracking-[0.24em]">
                  TRAIN. CODE. EVOLVE.
                </p>
              </div>
            </Link>

            <div className="xl:hidden">
              <MobileDashboardNav activePage={activePage} />
            </div>
          </div>

          {/* Desktop navigation */}
          <DesktopDashboardNav activePage={activePage} />

          {/* User and dashboard controls */}
          <div className="flex w-full min-w-0 items-center justify-between gap-2 sm:justify-end sm:gap-3 xl:w-auto xl:shrink-0">
            <div className="min-w-0 sm:mr-1 sm:text-right">
              <p
                title={userName}
                className="max-w-40 truncate text-xs font-semibold text-white/80 sm:text-sm"
              >
                {userName}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <QuestRewardIndicator />

              <ThemeSwitcher />

              <form action={logoutAction} className="shrink-0">
                <button
                  type="submit"
                  aria-label="Log out"
                  title="Log out"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/3 text-white/60 transition hover:border-red-400/30 hover:bg-red-400/8 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BD69]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4.5 w-4.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M10 17l5-5-5-5" />
                    <path d="M15 12H3" />
                    <path d="M12 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
