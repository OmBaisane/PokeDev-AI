"use client";

import { useCallback, useEffect, useState } from "react";

import ProgressCelebration from "@/components/dashboard/ProgressCelebration";
import { useProgressCelebration } from "@/hooks/useProgressCelebration";

type QuestRequirement = {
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
  requirements: QuestRequirement[];
};

type DailyQuestResponse = {
  dateKey: string;
  quests: DailyQuest[];
  activityCounts: {
    analysis: number;
    challenge: number;
  };
  completedQuests: number;
  totalQuests: number;
};

async function fetchDailyQuests(): Promise<DailyQuestResponse> {
  const response = await fetch("/api/daily-quests", {
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Unable to load daily quests.");
  }

  return result;
}

export default function DailyQuests() {
  const [data, setData] = useState<DailyQuestResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const { celebration, showProgressCelebration, dismissCelebration } =
    useProgressCelebration();

  const loadQuests = useCallback(async () => {
    try {
      const result = await fetchDailyQuests();
      setData(result);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load daily quests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialQuests() {
      try {
        const result = await fetchDailyQuests();

        if (!cancelled) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load daily quests.",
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

  async function handleClaim(questId: string) {
    try {
      setClaimingId(questId);
      setFeedback("");
      setError("");

      const response = await fetch("/api/daily-quests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ questId }),
      });

      const result = await response.json();

      if (!response.ok && response.status !== 409) {
        throw new Error(result.error || "Unable to claim quest reward.");
      }

      if (!result.alreadyClaimed) {
        showProgressCelebration(result);
      }

      setFeedback(
        result.alreadyClaimed
          ? "This daily quest reward has already been claimed."
          : `Quest completed! You earned ${result.xpAwarded} XP.`,
      );

      await loadQuests();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to claim daily quest reward.",
      );
    } finally {
      setClaimingId(null);
    }
  }

  const quests = data?.quests ?? [];

  const claimedCount = quests.filter((quest) => quest.claimed).length;

  const completedCount = quests.filter((quest) => quest.completed).length;

  const pendingQuests = quests.filter(
    (quest) => quest.completed && !quest.claimed,
  );

  const pendingCount = pendingQuests.length;

  const pendingXp = pendingQuests.reduce(
    (total, quest) => total + quest.rewardXp,
    0,
  );

  const totalQuests = data?.totalQuests ?? 0;

  const completionPercentage =
    totalQuests > 0 ? (completedCount / totalQuests) * 100 : 0;

  return (
    <section className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-[#D6A84B]/20 bg-linear-to-br from-[#191714] via-[#111113] to-[#101014] p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#D6A84B]/[0.07] blur-3xl" />

        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6A84B]">
            Your daily training
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Daily Quests
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
            Complete real coding activities, finish your daily quests and earn
            bonus XP to help your Pokémon evolve.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.07] bg-black/20 p-4">
              <p className="text-xs text-white/40">Rewards claimed</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading ? "—" : `${claimedCount}/${totalQuests}`}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-black/20 p-4">
              <p className="text-xs text-white/40">AI analyses today</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading ? "—" : (data?.activityCounts.analysis ?? 0)}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-black/20 p-4">
              <p className="text-xs text-white/40">Challenges today</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading ? "—" : (data?.activityCounts.challenge ?? 0)}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-white/55">
                Quest completion
              </span>
              <span className="font-bold text-[#E6BD69]">
                {loading ? "—" : `${Math.round(completionPercentage)}%`}
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-linear-to-r from-[#B98932] to-[#F0D28B] transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          {data?.dateKey && (
            <p className="mt-4 text-[11px] text-white/35">
              Quest date: {data.dateKey} (UTC)
            </p>
          )}
        </div>
      </div>

      {!loading && pendingCount > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="relative overflow-hidden rounded-2xl border border-[#D6A84B]/30 bg-[#D6A84B]/[0.07] p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6A84B]/10 text-xl">
                🎁
              </div>

              <div>
                <p className="font-bold text-[#E6BD69]">
                  Your rewards are ready!
                </p>

                <p className="mt-1 text-sm leading-5 text-white/55">
                  You have {pendingCount} completed{" "}
                  {pendingCount === 1 ? "quest" : "quests"} waiting to be
                  claimed.
                </p>

                <p className="mt-2 text-sm font-bold text-white">
                  +{pendingXp} XP available to claim
                </p>
              </div>
            </div>

            <a
              href="#quest-board"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#D6A84B] px-5 py-3 text-xs font-bold text-[#15120B] transition hover:bg-[#E6BD69]"
            >
              Claim your rewards
              <span className="ml-2" aria-hidden="true">
                ↓
              </span>
            </a>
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

      <div
        id="quest-board"
        className="flex scroll-mt-24 items-end justify-between gap-4"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A84B]">
            Daily progression
          </p>
          <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
            Today&apos;s Quest Board
          </h2>
          {!loading && (
            <p className="mt-1 text-xs text-white/35">
              {claimedCount} claimed · {pendingCount} ready to claim
            </p>
          )}
        </div>

        <span className="shrink-0 text-xs text-white/35">
          Rewards expire daily
        </span>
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
          {data?.quests.map((quest, index) => {
            const isClaiming = claimingId === quest.id;

            return (
              <article
                key={quest.id}
                className={`rounded-2xl border p-5 transition ${
                  quest.claimed
                    ? "border-emerald-400/20 bg-emerald-400/[0.035]"
                    : quest.completed
                      ? "border-[#D6A84B]/30 bg-[#D6A84B]/[0.035]"
                      : "border-white/[0.07] bg-[#111113]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl ${
                        quest.claimed
                          ? "bg-emerald-400/10"
                          : quest.completed
                            ? "bg-[#D6A84B]/10"
                            : "bg-white/5"
                      }`}
                    >
                      {quest.claimed ? "✓" : quest.icon}
                    </div>

                    <div>
                      <h3 className="font-bold text-white">{quest.title}</h3>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/35">
                        Daily Quest {String(index + 1).padStart(2, "0")}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      quest.claimed
                        ? "bg-emerald-400/10 text-emerald-300"
                        : quest.completed
                          ? "bg-[#D6A84B]/10 text-[#E6BD69]"
                          : "bg-white/5 text-white/40"
                    }`}
                  >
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

                <div className="mt-5 flex items-center justify-between gap-3">
                  <p className="text-xs text-white/45">Quest reward</p>
                  <p className="shrink-0 text-sm font-bold text-[#E6BD69]">
                    +{quest.rewardXp} XP
                  </p>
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
                          className={`h-full rounded-full transition-all duration-500 ${
                            requirement.completed
                              ? "bg-emerald-400"
                              : "bg-[#D6A84B]"
                          }`}
                          style={{
                            width: `${
                              (requirement.progress / requirement.target) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  {quest.claimed ? (
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                      <span>✓</span>
                      Reward claimed successfully
                    </div>
                  ) : quest.completed ? (
                    <button
                      type="button"
                      onClick={() => void handleClaim(quest.id)}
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

      <ProgressCelebration
        celebration={celebration}
        onClose={dismissCelebration}
      />
    </section>
  );
}
