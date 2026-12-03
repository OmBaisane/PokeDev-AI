"use client";

import { useCallback, useEffect, useState } from "react";

import ProgressCelebration from "@/components/dashboard/ProgressCelebration";
import { useProgressCelebration } from "@/hooks/useProgressCelebration";

type Requirement = {
  sourceType: "analysis" | "challenge";
  current: number;
  progress: number;
  target: number;
  completed: boolean;
};

type DailyQuest = {
  id: string;
  title: string;
  description: string;
  icon: string;
  rewardXp: number;
  progress: number;
  target: number;
  percentage: number;
  completed: boolean;
  claimed: boolean;
  requirements: Requirement[];
};

type WeeklyQuest = {
  id: string;
  title: string;
  description: string;
  targetAnalyses: number;
  targetChallenges: number;
  reward: number;
  completedAnalyses: number;
  completedChallenges: number;
  totalTarget: number;
  totalCompleted: number;
  isComplete: boolean;
  progress: number;
  claimed: boolean;
};

type ActivityCounts = {
  analysis: number;
  challenge: number;
};

type QuestsResponse = {
  loginReward: {
    rewardXp: number;
    dateKey: string;
    claimed: boolean;
    pending: boolean;
  };
  daily: {
    dateKey: string;
    quests: DailyQuest[];
    activityCounts: ActivityCounts;
    completedQuests: number;
    claimedQuests: number;
    pendingRewards: number;
    totalQuests: number;
  };
  weekly: {
    weekKey: string;
    quests: WeeklyQuest[];
    activityCounts: ActivityCounts;
    completedQuests: number;
    claimedQuests: number;
    pendingRewards: number;
    totalQuests: number;
  };
  pendingRewards: number;
};

type ClaimAction =
  | { action: "login" }
  | { action: "daily"; questId: string }
  | { action: "weekly"; questId: string };

async function fetchQuests(): Promise<QuestsResponse> {
  const response = await fetch("/api/quests", {
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Unable to load quests.");
  }

  return result as QuestsResponse;
}

export default function Quests() {
  const [data, setData] = useState<QuestsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const { celebration, showProgressCelebration, dismissCelebration } =
    useProgressCelebration();

  const loadQuests = useCallback(async () => {
    try {
      const result = await fetchQuests();
      setData(result);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load quests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialQuests() {
      try {
        const result = await fetchQuests();

        if (!cancelled) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load quests.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialQuests();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleClaim(claim: ClaimAction, id: string) {
    try {
      setClaimingId(id);
      setFeedback("");
      setError("");

      const response = await fetch("/api/quests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(claim),
      });

      const result = await response.json();

      if (!response.ok && response.status !== 409) {
        throw new Error(result.error || "Unable to claim reward.");
      }

      if (!result.alreadyClaimed && response.ok) {
        showProgressCelebration(result);
        setFeedback(
          `Reward claimed successfully! You earned ${result.xpAwarded} XP.`,
        );
      } else {
        setFeedback("This reward has already been claimed.");
      }

      await loadQuests();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to claim reward.");
    } finally {
      setClaimingId(null);
    }
  }

  const dailyQuests = data?.daily.quests ?? [];
  const weeklyQuests = data?.weekly.quests ?? [];

  const dailyPendingXp = dailyQuests
    .filter((quest) => quest.completed && !quest.claimed)
    .reduce((total, quest) => total + quest.rewardXp, 0);

  const weeklyPendingXp = weeklyQuests
    .filter((quest) => quest.isComplete && !quest.claimed)
    .reduce((total, quest) => total + quest.reward, 0);

  const loginPendingXp =
    data?.loginReward.pending && !data.loginReward.claimed
      ? data.loginReward.rewardXp
      : 0;

  const pendingXp = dailyPendingXp + weeklyPendingXp + loginPendingXp;

  const completedDaily = data?.daily.completedQuests ?? 0;
  const completedWeekly = data?.weekly.completedQuests ?? 0;

  return (
    <section className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-[#D6A84B]/20 bg-linear-to-br from-[#191714] via-[#111113] to-[#101014] p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#D6A84B]/[0.07] blur-3xl" />

        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6A84B]">
            Your training journey
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Quests
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
            Build a consistent coding habit, complete real development
            activities and earn XP for your Pokémon.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.07] bg-black/20 p-4">
              <p className="text-xs text-white/40">Daily quests completed</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading
                  ? "—"
                  : `${completedDaily}/${data?.daily.totalQuests ?? 0}`}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-black/20 p-4">
              <p className="text-xs text-white/40">Weekly quests completed</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading
                  ? "—"
                  : `${completedWeekly}/${data?.weekly.totalQuests ?? 0}`}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-black/20 p-4">
              <p className="text-xs text-white/40">Pending XP rewards</p>
              <p className="mt-2 text-2xl font-bold text-[#E6BD69]">
                {loading ? "—" : `+${pendingXp} XP`}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-white/55">
                Daily quest completion
              </span>
              <span className="font-bold text-[#E6BD69]">
                {loading
                  ? "—"
                  : `${data?.daily.totalQuests ? Math.round((completedDaily / data.daily.totalQuests) * 100) : 0}%`}
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-linear-to-r from-[#B98932] to-[#F0D28B] transition-all duration-500"
                style={{
                  width: `${
                    data?.daily.totalQuests
                      ? (completedDaily / data.daily.totalQuests) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {!loading && data && (
        <div
          className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
            data.loginReward.claimed
              ? "border-emerald-400/20 bg-emerald-400/[0.035]"
              : "border-[#D6A84B]/25 bg-[#D6A84B]/6"
          }`}
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D6A84B]/10 text-2xl">
              🎁
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-[#E6BD69]">Daily Login Reward</h2>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    data.loginReward.claimed
                      ? "bg-emerald-400/10 text-emerald-300"
                      : "bg-[#D6A84B]/10 text-[#E6BD69]"
                  }`}
                >
                  {data.loginReward.claimed ? "CLAIMED" : "DAILY REWARD"}
                </span>
              </div>

              <p className="mt-1 text-sm text-white/50">
                Your daily training bonus.
              </p>

              <p className="mt-3 text-lg font-bold text-white">
                +{data.loginReward.rewardXp} XP
              </p>

              <p className="mt-1 text-[11px] text-white/35">
                {data.loginReward.claimed
                  ? "Today's login reward has been added to your progression."
                  : "Your login reward is being processed automatically."}
              </p>
            </div>
          </div>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3 text-sm text-emerald-300"
        >
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm text-red-300"
        >
          {error}
          <button
            type="button"
            onClick={() => void loadQuests()}
            className="ml-3 font-semibold underline underline-offset-4"
          >
            Retry
          </button>
        </div>
      )}

      <div id="daily-quest-board" className="scroll-mt-24 space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A84B]">
            Daily progression
          </p>
          <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
            Today&apos;s Quest Board
          </h2>
          <p className="mt-1 text-xs text-white/35">
            Complete coding activities to unlock daily rewards.
          </p>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-white/6 bg-white/2.5"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {dailyQuests.map((quest, index) => {
              const isClaiming = claimingId === `daily-${quest.id}`;

              return (
                <article
                  key={quest.id}
                  className={`rounded-2xl border p-5 ${
                    quest.claimed
                      ? "border-emerald-400/20 bg-emerald-400/[0.035]"
                      : quest.completed
                        ? "border-[#D6A84B]/30 bg-[#D6A84B]/[0.035]"
                        : "border-white/[0.07] bg-[#111113]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/5 text-xl">
                        {quest.claimed ? "✓" : quest.icon}
                      </div>
                      <div>
                        <h3 className="font-bold text-white">{quest.title}</h3>
                        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/35">
                          Daily Quest {String(index + 1).padStart(2, "0")}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold text-white/50">
                      {quest.claimed
                        ? "CLAIMED"
                        : quest.completed
                          ? "READY"
                          : "IN PROGRESS"}
                    </span>
                  </div>

                  <p className="mt-5 min-h-10 text-sm leading-5 text-white/55">
                    {quest.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs text-white/45">Quest reward</span>
                    <span className="text-sm font-bold text-[#E6BD69]">
                      +{quest.rewardXp} XP
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {quest.requirements.map((requirement) => (
                      <div key={requirement.sourceType}>
                        <div className="mb-2 flex justify-between text-[10px] text-white/40">
                          <span>
                            {requirement.sourceType === "analysis"
                              ? "AI analyses"
                              : "Coding challenges"}
                          </span>
                          <span>
                            {requirement.progress}/{requirement.target}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
                          <div
                            className="h-full rounded-full bg-[#D6A84B] transition-all"
                            style={{
                              width: `${
                                requirement.target > 0
                                  ? (requirement.progress /
                                      requirement.target) *
                                    100
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    {quest.claimed ? (
                      <p className="text-xs font-semibold text-emerald-300">
                        ✓ Reward claimed successfully
                      </p>
                    ) : quest.completed ? (
                      <button
                        type="button"
                        onClick={() =>
                          void handleClaim(
                            { action: "daily", questId: quest.id },
                            `daily-${quest.id}`,
                          )
                        }
                        disabled={claimingId !== null}
                        className="w-full rounded-xl bg-[#D6A84B] px-4 py-3 text-sm font-bold text-[#15120B] transition hover:bg-[#E6BD69] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isClaiming
                          ? "Claiming reward..."
                          : `Claim ${quest.rewardXp} XP`}
                      </button>
                    ) : (
                      <div className="rounded-xl border border-white/6 bg-white/2.5 px-4 py-3 text-center text-xs font-semibold text-white/35">
                        Complete the requirements to unlock
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div id="weekly-quest-board" className="scroll-mt-24 space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A84B]">
            Weekly progression
          </p>
          <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
            This Week&apos;s Quest Board
          </h2>
          <p className="mt-1 text-xs text-white/35">
            Your weekly activity resets every Monday (UTC).
          </p>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-56 animate-pulse rounded-2xl border border-white/6 bg-white/2.5"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {weeklyQuests.map((quest, index) => {
              const isClaiming = claimingId === `weekly-${quest.id}`;

              return (
                <article
                  key={quest.id}
                  className={`rounded-2xl border p-5 ${
                    quest.claimed
                      ? "border-emerald-400/20 bg-emerald-400/[0.035]"
                      : quest.isComplete
                        ? "border-[#D6A84B]/30 bg-[#D6A84B]/[0.035]"
                        : "border-white/[0.07] bg-[#111113]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-white">{quest.title}</h3>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/35">
                        Weekly Quest {String(index + 1).padStart(2, "0")}
                      </p>
                    </div>

                    <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold text-white/50">
                      {quest.claimed
                        ? "CLAIMED"
                        : quest.isComplete
                          ? "READY"
                          : "IN PROGRESS"}
                    </span>
                  </div>

                  <p className="mt-5 min-h-10 text-sm leading-5 text-white/55">
                    {quest.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs text-white/45">Quest reward</span>
                    <span className="text-sm font-bold text-[#E6BD69]">
                      +{quest.reward} XP
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {quest.targetAnalyses > 0 && (
                      <ActivityProgress
                        label="AI analyses"
                        current={quest.completedAnalyses}
                        target={quest.targetAnalyses}
                      />
                    )}

                    {quest.targetChallenges > 0 && (
                      <ActivityProgress
                        label="Coding challenges"
                        current={quest.completedChallenges}
                        target={quest.targetChallenges}
                      />
                    )}
                  </div>

                  <div className="mt-5">
                    {quest.claimed ? (
                      <p className="text-xs font-semibold text-emerald-300">
                        ✓ Reward claimed successfully
                      </p>
                    ) : quest.isComplete ? (
                      <button
                        type="button"
                        onClick={() =>
                          void handleClaim(
                            { action: "weekly", questId: quest.id },
                            `weekly-${quest.id}`,
                          )
                        }
                        disabled={claimingId !== null}
                        className="w-full rounded-xl bg-[#D6A84B] px-4 py-3 text-sm font-bold text-[#15120B] transition hover:bg-[#E6BD69] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isClaiming
                          ? "Claiming reward..."
                          : `Claim ${quest.reward} XP`}
                      </button>
                    ) : (
                      <div className="rounded-xl border border-white/6 bg-white/2.5 px-4 py-3 text-center text-xs font-semibold text-white/35">
                        Complete the requirements to unlock
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <p className="text-center text-[11px] text-white/30">
        Daily quests reset at 00:00 UTC · Weekly quests reset every Monday at
        00:00 UTC
      </p>

      <ProgressCelebration
        celebration={celebration}
        onClose={dismissCelebration}
      />
    </section>
  );
}

function ActivityProgress({
  label,
  current,
  target,
}: {
  label: string;
  current: number;
  target: number;
}) {
  const percentage = target > 0 ? Math.min(100, (current / target) * 100) : 0;

  return (
    <div>
      <div className="mb-2 flex justify-between text-[10px] text-white/40">
        <span>{label}</span>
        <span>
          {current}/{target}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
        <div
          className="h-full rounded-full bg-[#D6A84B] transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
