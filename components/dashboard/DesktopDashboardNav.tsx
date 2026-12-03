"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type ActivePage =
  | "dashboard"
  | "debug-lab"
  | "challenges"
  | "quests"
  | "milestones"
  | "achievements"
  | "stats"
  | "history"
  | "profile";

type DesktopDashboardNavProps = {
  activePage: ActivePage;
};

type MenuName = "practice" | "progress";

const practiceLinks = [
  {
    label: "Challenges",
    href: "/dashboard/challenges",
    key: "challenges",
  },
  {
    label: "Quests",
    href: "/dashboard/quests",
    key: "quests",
  },
] as const;

const progressLinks = [
  {
    label: "Milestones",
    href: "/dashboard/milestones",
    key: "milestones",
  },
  {
    label: "Achievements",
    href: "/dashboard/achievements",
    key: "achievements",
  },
  {
    label: "Developer Stats",
    href: "/dashboard/stats",
    key: "stats",
  },
] as const;

export default function DesktopDashboardNav({
  activePage,
}: DesktopDashboardNavProps) {
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openMenu) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !navRef.current?.contains(event.target)
      ) {
        setOpenMenu(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  function renderDropdown(
    menu: MenuName,
    label: string,
    links: ReadonlyArray<{
      label: string;
      href: string;
      key: string;
    }>,
    isActive: boolean,
  ) {
    const isOpen = openMenu === menu;
    const menuId = `desktop-${menu}-menu`;

    return (
      <div className="relative">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() =>
            setOpenMenu((current) => (current === menu ? null : menu))
          }
          className={`flex items-center gap-1.5 whitespace-nowrap text-sm transition ${
            isActive
              ? "font-semibold text-[#E6BD69]"
              : "text-white/55 hover:text-[#E6BD69]"
          }`}
        >
          {label}
          <span
            aria-hidden="true"
            className={`text-xs transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          >
            ⌄
          </span>
        </button>

        {isOpen && (
          <div
            id={menuId}
            className="absolute left-0 top-full z-50 mt-3 w-52 rounded-xl border border-[#D6A84B]/20 bg-[#111114] p-2 shadow-xl shadow-black/30"
          >
            {links.map((item) => {
              const itemIsActive = activePage === item.key;

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={itemIsActive ? "page" : undefined}
                  onClick={() => setOpenMenu(null)}
                  className={`block rounded-lg px-3 py-2.5 text-sm transition ${
                    itemIsActive
                      ? "bg-[#D6A84B]/10 font-semibold text-[#E6BD69]"
                      : "text-white/60 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <nav
      ref={navRef}
      aria-label="Dashboard navigation"
      className="hidden items-center gap-6 lg:flex"
    >
      <Link
        href="/dashboard"
        aria-current={activePage === "dashboard" ? "page" : undefined}
        className={`whitespace-nowrap text-sm transition ${
          activePage === "dashboard"
            ? "font-semibold text-[#E6BD69]"
            : "text-white/55 hover:text-[#E6BD69]"
        }`}
      >
        Dashboard
      </Link>

      <Link
        href="/dashboard/debug-lab"
        aria-current={activePage === "debug-lab" ? "page" : undefined}
        className={`whitespace-nowrap text-sm transition ${
          activePage === "debug-lab"
            ? "font-semibold text-[#E6BD69]"
            : "text-white/55 hover:text-[#E6BD69]"
        }`}
      >
        Debug Lab
      </Link>

      {renderDropdown(
        "practice",
        "Practice",
        practiceLinks,
        activePage === "challenges" || activePage === "quests",
      )}

      {renderDropdown(
        "progress",
        "Progress",
        progressLinks,
        activePage === "milestones" ||
          activePage === "achievements" ||
          activePage === "stats",
      )}

      <Link
        href="/dashboard/history"
        aria-current={activePage === "history" ? "page" : undefined}
        className={`whitespace-nowrap text-sm transition ${
          activePage === "history"
            ? "font-semibold text-[#E6BD69]"
            : "text-white/55 hover:text-[#E6BD69]"
        }`}
      >
        History
      </Link>

      <Link
        href="/dashboard/profile"
        aria-current={activePage === "profile" ? "page" : undefined}
        className={`whitespace-nowrap text-sm transition ${
          activePage === "profile"
            ? "font-semibold text-[#E6BD69]"
            : "text-white/55 hover:text-[#E6BD69]"
        }`}
      >
        Profile
      </Link>
    </nav>
  );
}
