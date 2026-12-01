"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type DailyQuestResponse = {
  quests: {
    completed: boolean;
    claimed: boolean;
  }[];
};

export default function QuestRewardIndicator() {
  const [pendingCount, setPendingCount] = useState(0);

  const refreshPendingRewards = useCallback(async () => {
    try {
      const response = await fetch("/api/daily-quests", {
        cache: "no-store",
      });

      if (!response.ok) return;

      const data: DailyQuestResponse = await response.json();

      const pending = data.quests.filter(
        (quest) => quest.completed && !quest.claimed,
      ).length;

      setPendingCount(pending);
    } catch {
      // Keep the last known count if the request fails.
    }
  }, []);

  useEffect(() => {
    const initialFetch = window.setTimeout(() => {
      void refreshPendingRewards();
    }, 0);

    const interval = window.setInterval(() => {
      void refreshPendingRewards();
    }, 60_000);

    function handleFocus() {
      void refreshPendingRewards();
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refreshPendingRewards();
      }
    }

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearTimeout(initialFetch);
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refreshPendingRewards]);

  if (pendingCount === 0) {
    return null;
  }

  return (
    <Link
      href="/dashboard/daily-quests"
      aria-label={`${pendingCount} daily quest rewards waiting to be claimed`}
      title={`${pendingCount} rewards waiting to be claimed`}
      className="relative flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#D6A84B]/30 bg-[#D6A84B]/8 px-2.5 text-[#E6BD69] transition hover:bg-[#D6A84B]/15"
    >
      <span aria-hidden="true" className="text-base">
        🎁
      </span>

      <span className="text-xs font-bold tabular-nums">{pendingCount}</span>

      <span className="hidden text-[10px] font-semibold sm:inline">
        Rewards
      </span>

      <span
        aria-hidden="true"
        className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-pulse rounded-full border-2 border-[#0B0B0D] bg-emerald-400"
      />
    </Link>
  );
}
