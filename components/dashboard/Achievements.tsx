"use client";

import { useEffect, useState } from "react";

type Achievement = {
  id: string;
  title: string;
  description: string;
  requirement: string;
  icon: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  target: number;
  current: number;
  unlocked: boolean;
  percentage: number;
};

type AchievementResponse = {
  achievements: Achievement[];
  stats: {
    total: number;
    unlocked: number;
    locked: number;
  };
};

const RARITY_STYLES: Record<
  Achievement["rarity"],
  { label: string; className: string }
> = {
  common: {
    label: "Common",
    className: "border-white/10 bg-white/4 text-[#B8B8C0]",
  },
  rare: {
    label: "Rare",
    className: "border-sky-400/20 bg-sky-400/8 text-sky-300",
  },
  epic: {
    label: "Epic",
    className: "border-purple-400/20 bg-purple-400/8 text-purple-300",
  },
  legendary: {
    label: "Legendary",
    className: "border-[#D6A84B]/30 bg-[#D6A84B]/10 text-[#E6BD69]",
  },
};

async function fetchAchievements(): Promise<AchievementResponse> {
  const response = await fetch("/api/achievements", {
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Unable to load achievements.");
  }

  return result;
}

export default function Achievements() {
  const [data, setData] = useState<AchievementResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetchAchievements()
      .then((result) => {
        if (!cancelled) {
          setData(result);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading achievements.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-white/5" />
        <div className="h-28 animate-pulse rounded-2xl border border-white/5 bg-white/3" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-2xl border border-white/5 bg-white/3"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <section className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6">
        <h2 className="text-lg font-semibold text-white">
          Unable to load achievements
        </h2>
        <p className="mt-2 text-sm text-[#A6A6AE]">
          {error || "Please try again."}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError("");

            fetchAchievements()
              .then(setData)
              .catch((err: unknown) => {
                setError(
                  err instanceof Error
                    ? err.message
                    : "Unable to load achievements.",
                );
              })
              .finally(() => setLoading(false));
          }}
          className="mt-5 rounded-xl border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
        >
          Try again
        </button>
      </section>
    );
  }

  const unlockPercentage =
    data.stats.total > 0
      ? Math.round((data.stats.unlocked / data.stats.total) * 100)
      : 0;

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#D6A84B]">
          Developer Progression
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Achievements & Badges
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A6A6AE] sm:text-base">
          Every milestone in your coding journey deserves recognition. Complete
          activities, unlock achievements, and build your developer legacy.
        </p>
      </div>

      <div className="rounded-2xl border border-[#D6A84B]/20 bg-linear-to-br from-[#D6A84B]/10 to-transparent p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#B8B8C0]">
              Achievement Collection
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-bold tabular-nums text-white">
                {data.stats.unlocked}
              </span>
              <span className="text-lg text-[#777780]">
                / {data.stats.total}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#A6A6AE]">
              {data.stats.locked === 0
                ? "You've unlocked every achievement. Outstanding!"
                : `${data.stats.locked} achievements remaining to unlock.`}
            </p>
          </div>

          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-[#D6A84B]/30 bg-[#D6A84B]/10">
            <span className="text-3xl font-bold text-[#E6BD69]">
              {unlockPercentage}%
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#B8B8C0]">
              Collection progress
            </span>
            <span className="font-bold tabular-nums text-[#E6BD69]">
              {data.stats.unlocked} of {data.stats.total} unlocked
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Achievement collection progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={unlockPercentage}
            className="h-4 overflow-hidden rounded-full border border-white/10 bg-white/10 p-0.5"
          >
            <div
              className="h-full rounded-full bg-linear-to-r from-[#D6A84B] via-[#E6BD69] to-[#F5D58A] shadow-[0_0_12px_rgba(214,168,75,0.55)] transition-[width] duration-700 ease-out"
              style={{ width: `${unlockPercentage}%` }}
            />
          </div>

          <p className="text-right text-xs font-semibold tabular-nums text-[#E6BD69]">
            {unlockPercentage}% completed
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">
            Your Achievements
          </h2>
          <p className="mt-1 text-sm text-[#777780]">
            Unlock badges by completing developer activities.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#A6A6AE]">
          <span className="h-2 w-2 rounded-full bg-[#D6A84B]" />
          {data.stats.unlocked} unlocked
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.achievements.map((achievement) => {
          const rarity = RARITY_STYLES[achievement.rarity];

          const progress = Math.min(100, Math.max(0, achievement.percentage));

          return (
            <article
              key={achievement.id}
              className={`group relative overflow-hidden rounded-2xl border p-5 transition duration-300 ${
                achievement.unlocked
                  ? "border-[#D6A84B]/20 bg-linear-to-br from-[#D6A84B]/8 to-white/2 hover:border-[#D6A84B]/40"
                  : "border-white/[0.07] bg-white/2 hover:border-white/15"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${
                    achievement.unlocked
                      ? "border border-[#D6A84B]/20 bg-[#D6A84B]/10"
                      : "border border-white/6 bg-white/4 grayscale opacity-60"
                  }`}
                >
                  {achievement.icon}
                </div>

                <span
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${rarity.className}`}
                >
                  {rarity.label}
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">
                    {achievement.title}
                  </h3>

                  {achievement.unlocked && (
                    <span
                      className="text-xs text-[#E6BD69]"
                      title="Unlocked"
                      aria-label="Unlocked"
                    >
                      ✓
                    </span>
                  )}
                </div>

                <p className="mt-2 min-h-10 text-sm leading-5 text-[#A6A6AE]">
                  {achievement.description}
                </p>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#A6A6AE]">
                    {achievement.unlocked ? "Completed" : "Progress"}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="font-medium tabular-nums text-white/75">
                      {achievement.current.toLocaleString()} /{" "}
                      {achievement.target.toLocaleString()}
                    </span>
                    <span className="min-w-9 rounded-md bg-[#D6A84B]/10 px-1.5 py-1 text-center font-bold tabular-nums text-[#E6BD69]">
                      {progress}%
                    </span>
                  </div>
                </div>

                <div
                  className="h-2.5 overflow-hidden rounded-full bg-white/10 ring-1 ring-inset ring-white/10"
                  role="progressbar"
                  aria-label={`${achievement.title} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                >
                  <div
                    className={`h-full rounded-full bg-linear-to-r from-[#D6A84B] to-[#F1CF7A] transition-[width] duration-700 ease-out ${
                      achievement.unlocked
                        ? "shadow-[0_0_10px_rgba(214,168,75,0.45)]"
                        : "shadow-[0_0_6px_rgba(214,168,75,0.25)]"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="mt-3 text-xs text-[#777780]">
                  {achievement.requirement}
                </p>
              </div>

              {achievement.unlocked && (
                <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#D6A84B]/10" />
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
