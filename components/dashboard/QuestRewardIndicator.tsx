"use client";

import { useCallback, useEffect, useState } from "react";

import ProgressCelebration from "@/components/dashboard/ProgressCelebration";
import { useProgressCelebration } from "@/hooks/useProgressCelebration";

type DailyQuest = {
  id: string;
  title: string;
  description: string;
  rewardXp: number;
  completed: boolean;
  claimed: boolean;
};

type WeeklyQuest = {
  id: string;
  title: string;
  description: string;
  reward: number;
  isComplete: boolean;
  claimed: boolean;
};

type QuestResponse = {
  loginReward: {
    rewardXp: number;
    dateKey: string;
    claimed: boolean;
    pending: boolean;
  };
  daily: {
    quests: DailyQuest[];
  };
  weekly: {
    quests: WeeklyQuest[];
  };
};

type Milestone = {
  id: string;
  title: string;
  description: string;
  reward: number;
  completed: boolean;
  eligible: boolean;
};

type MilestoneResponse = {
  milestones: Milestone[];
};

type RewardAction =
  | { action: "login" }
  | { action: "daily"; questId: string }
  | { action: "weekly"; questId: string }
  | { milestoneId: string };

type RewardItem = {
  id: string;
  title: string;
  description: string;
  category: "Daily Quest" | "Weekly Quest" | "Milestone" | "Daily Login";
  xp: number;
  action: RewardAction;
};

type RewardsData = {
  quests: QuestResponse;
  milestones: MilestoneResponse;
};

async function fetchRewards(): Promise<RewardsData> {
  const [questResponse, milestoneResponse] = await Promise.all([
    fetch("/api/quests", { cache: "no-store" }),
    fetch("/api/milestones", { cache: "no-store" }),
  ]);

  const [questData, milestoneData] = await Promise.all([
    questResponse.json(),
    milestoneResponse.json(),
  ]);

  if (!questResponse.ok) {
    throw new Error(questData.error || "Unable to load quest rewards.");
  }

  if (!milestoneResponse.ok) {
    throw new Error(milestoneData.error || "Unable to load milestone rewards.");
  }

  return {
    quests: questData as QuestResponse,
    milestones: milestoneData as MilestoneResponse,
  };
}

function getRewardItems(data: RewardsData): RewardItem[] {
  const items: RewardItem[] = [];

  if (data.quests.loginReward.pending && !data.quests.loginReward.claimed) {
    items.push({
      id: "daily-login",
      title: "Daily Login Reward",
      description: "Your daily training reward is ready.",
      category: "Daily Login",
      xp: data.quests.loginReward.rewardXp,
      action: { action: "login" },
    });
  }

  for (const quest of data.quests.daily.quests) {
    if (quest.completed && !quest.claimed) {
      items.push({
        id: `daily-${quest.id}`,
        title: quest.title,
        description: quest.description,
        category: "Daily Quest",
        xp: quest.rewardXp,
        action: {
          action: "daily",
          questId: quest.id,
        },
      });
    }
  }

  for (const quest of data.quests.weekly.quests) {
    if (quest.isComplete && !quest.claimed) {
      items.push({
        id: `weekly-${quest.id}`,
        title: quest.title,
        description: quest.description,
        category: "Weekly Quest",
        xp: quest.reward,
        action: {
          action: "weekly",
          questId: quest.id,
        },
      });
    }
  }

  for (const milestone of data.milestones.milestones) {
    if (milestone.eligible && !milestone.completed) {
      items.push({
        id: `milestone-${milestone.id}`,
        title: milestone.title,
        description: milestone.description,
        category: "Milestone",
        xp: milestone.reward,
        action: {
          milestoneId: milestone.id,
        },
      });
    }
  }

  return items;
}

export default function QuestRewardIndicator() {
  const [data, setData] = useState<RewardsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const { celebration, showProgressCelebration, dismissCelebration } =
    useProgressCelebration();

  const refreshRewards = useCallback(async () => {
    try {
      const result = await fetchRewards();
      setData(result);
      setError("");
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load rewards.");
      return null;
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initializeRewards() {
      try {
        const result = await fetchRewards();

        if (cancelled) return;

        setData(result);
        setError("");

        // Preserve the existing automatic daily-login reward behavior.
        if (
          result.quests.loginReward.pending &&
          !result.quests.loginReward.claimed
        ) {
          const response = await fetch("/api/quests", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ action: "login" }),
          });

          if (cancelled) return;

          if (response.ok) {
            const updated = await fetchRewards();

            if (!cancelled && updated) {
              setData(updated);
            }
          } else if (response.status !== 409) {
            // Keep the login reward visible for manual claiming.
            setError("Your daily login reward is waiting to be claimed.");
          } else {
            const updated = await fetchRewards();

            if (!cancelled && updated) {
              setData(updated);
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load rewards.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void initializeRewards();

    const interval = window.setInterval(() => {
      void refreshRewards();
    }, 60_000);

    function handleFocus() {
      void refreshRewards();
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refreshRewards();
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
  }, [refreshRewards, showProgressCelebration]);

  useEffect(() => {
    if (!isOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  async function handleClaim(item: RewardItem) {
    try {
      setClaimingId(item.id);
      setError("");
      setFeedback("");

      const isMilestone = "milestoneId" in item.action;

      const response = await fetch(
        isMilestone ? "/api/milestones" : "/api/quests",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(item.action),
        },
      );

      const result = await response.json();

      if (!response.ok && response.status !== 409) {
        throw new Error(result.error || "Unable to claim reward.");
      }

      const alreadyClaimed =
        result.alreadyClaimed === true || result.alreadyCompleted === true;

      if (!alreadyClaimed && response.ok) {
        showProgressCelebration(result);
        setFeedback(`Successfully claimed ${result.xpAwarded} XP!`);
      } else {
        setFeedback("This reward has already been claimed.");
      }

      const updated = await fetchRewards();

      if (updated) {
        setData(updated);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to claim reward.");
    } finally {
      setClaimingId(null);
    }
  }

  const rewardItems = data ? getRewardItems(data) : [];

  const pendingCount = rewardItems.length;

  const pendingXp = rewardItems.reduce((total, item) => total + item.xp, 0);

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setIsOpen((current) => !current);
            setFeedback("");
          }}
          aria-label={`${pendingCount} unclaimed rewards`}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          title="Rewards Center"
          className="relative flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#D6A84B]/30 bg-[#D6A84B]/8 px-2.5 text-[#E6BD69] transition hover:bg-[#D6A84B]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BD69]"
        >
          <span aria-hidden="true" className="text-base">
            🎁
          </span>

          {pendingCount > 0 && (
            <span className="text-xs font-bold tabular-nums">
              {pendingCount}
            </span>
          )}

          <span className="hidden text-[10px] font-semibold sm:inline">
            Rewards
          </span>

          {pendingCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-pulse rounded-full border-2 border-[#0B0B0D] bg-emerald-400"
            />
          )}
        </button>

        {isOpen && (
          <div
            role="dialog"
            aria-label="Rewards Center"
            className="absolute right-0 top-12 z-100 flex max-h-[min(75vh,620px)] w-[min(92vw,390px)] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#D6A84B]/25 bg-[#111113] shadow-2xl shadow-black/60 max-sm:fixed max-sm:left-1/2 max-sm:right-auto max-sm:top-16 max-sm:-translate-x-1/2"
          >
            <div className="border-b border-white/[0.07] bg-linear-to-br from-[#191714] to-[#111113] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D6A84B]">
                    Your progression
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-white">
                    Rewards Center
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close rewards center"
                  className="rounded-lg px-2 py-1 text-lg text-white/50 transition hover:bg-white/5 hover:text-white"
                >
                  ×
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/[0.07] bg-black/20 p-3">
                  <p className="text-[10px] text-white/40">Unclaimed rewards</p>
                  <p className="mt-1 text-2xl font-black text-white">
                    {loading ? "—" : pendingCount}
                  </p>
                </div>

                <div className="rounded-xl border border-[#D6A84B]/15 bg-[#D6A84B]/5 p-3">
                  <p className="text-[10px] text-white/40">Available XP</p>
                  <p className="mt-1 text-2xl font-black text-[#E6BD69]">
                    {loading ? "—" : `+${pendingXp}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-400/20 bg-red-400/[0.07] p-3 text-xs text-red-300"
                >
                  {error}
                  <button
                    type="button"
                    onClick={() => {
                      setRefreshing(true);
                      void refreshRewards();
                    }}
                    className="ml-2 font-bold underline underline-offset-2"
                  >
                    Retry
                  </button>
                </div>
              )}

              {feedback && (
                <p
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-emerald-400/20 bg-emerald-400/6 p-3 text-xs font-semibold text-emerald-300"
                >
                  {feedback}
                </p>
              )}

              {loading ? (
                <div className="space-y-3 py-5 text-center text-sm text-white/40">
                  Loading your rewards...
                </div>
              ) : rewardItems.length === 0 ? (
                <div className="py-9 text-center">
                  <span className="text-4xl" aria-hidden="true">
                    ✨
                  </span>
                  <h3 className="mt-3 font-bold text-white">All caught up!</h3>
                  <p className="mt-1 text-xs text-white/40">
                    No unclaimed rewards right now. Keep training!
                  </p>
                </div>
              ) : (
                rewardItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-white/[0.07] bg-white/2.5 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#D6A84B]">
                          {item.category}
                        </p>

                        <h3 className="mt-1 font-bold text-white">
                          {item.title}
                        </h3>
                      </div>

                      <span className="shrink-0 rounded-lg bg-[#D6A84B]/10 px-2 py-1 text-xs font-extrabold text-[#E6BD69]">
                        +{item.xp} XP
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-5 text-white/45">
                      {item.description}
                    </p>

                    <button
                      type="button"
                      onClick={() => void handleClaim(item)}
                      disabled={claimingId !== null}
                      className="mt-4 w-full rounded-lg bg-[#D6A84B] px-3 py-2.5 text-xs font-extrabold text-[#15120B] transition hover:bg-[#E6BD69] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {claimingId === item.id
                        ? "Claiming reward..."
                        : `Claim ${item.xp} XP`}
                    </button>
                  </article>
                ))
              )}
            </div>

            <div className="border-t border-white/[0.07] p-3">
              <button
                type="button"
                onClick={() => {
                  setRefreshing(true);
                  void refreshRewards();
                }}
                disabled={refreshing}
                className="w-full rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-white/55 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                {refreshing ? "Refreshing..." : "Refresh rewards"}
              </button>
            </div>
          </div>
        )}
      </div>

      <ProgressCelebration
        celebration={celebration}
        onClose={dismissCelebration}
      />
    </>
  );
}
