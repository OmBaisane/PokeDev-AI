"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type QuestSummary = {
  pendingRewards: number;
  loginReward: {
    pending: boolean;
    claimed: boolean;
  };
};

export default function QuestRewardIndicator() {
  const [pendingCount, setPendingCount] = useState(0);

  const refreshPendingRewards = useCallback(async () => {
    try {
      const response = await fetch("/api/quests", {
        cache: "no-store",
      });

      if (!response.ok) return;

      const data: QuestSummary = await response.json();
      setPendingCount(data.pendingRewards);
    } catch {
      // Keep the last known count if the request fails.
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initializeRewards() {
      try {
        const response = await fetch("/api/quests", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data: QuestSummary = await response.json();

        if (cancelled) return;

        setPendingCount(data.pendingRewards);

        if (data.loginReward.pending && !data.loginReward.claimed) {
          const claimResponse = await fetch("/api/quests", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ action: "login" }),
          });

          if (
            !cancelled &&
            (claimResponse.ok || claimResponse.status === 409)
          ) {
            await refreshPendingRewards();
          }
        }
      } catch {
        // A later refresh can recover from temporary network failures.
      }
    }

    void initializeRewards();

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
      cancelled = true;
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
      href="/dashboard/quests"
      aria-label={`${pendingCount} rewards waiting to be claimed`}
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
