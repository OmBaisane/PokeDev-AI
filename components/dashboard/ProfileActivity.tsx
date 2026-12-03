"use client";

import { useEffect, useState } from "react";

type Activity = {
  id?: string;
  type: string;
  title: string;
  description: string;
  language: string | null;
  xpAwarded: number;
  createdAt: string;
};

type StatsData = {
  overview: {
    totalXp: number;
    totalAnalyses: number;
    totalChallenges: number;
    totalMilestones: number;
    totalActivities: number;
  };
  languages: {
    language: string;
    count: number;
    percentage: number;
  }[];
  xpBreakdown: {
    source: string;
    xp: number;
    count: number;
  }[];
  recentActivity: Activity[];
};

function formatLabel(value: string) {
  return value
    .replaceAll("-", " ")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function ProfileActivity() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadStats() {
      try {
        const response = await fetch("/api/developer-stats", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error ?? "Unable to load developer activity.");
        }

        if (active) {
          setStats(result as StatsData);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load developer activity.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadStats();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A84B]">
          Your journey
        </p>
        <h2 className="mt-1 text-xl font-bold text-white">
          Developer Activity
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Your coding activity and latest progression rewards.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-52 animate-pulse rounded-2xl bg-zinc-900" />
          <div className="h-52 animate-pulse rounded-2xl bg-zinc-900" />
        </div>
      ) : error || !stats ? (
        <div className="rounded-2xl border border-white/10 bg-[#111114] p-5">
          <p className="text-sm text-red-300">
            {error || "Developer activity is unavailable."}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 text-xs font-semibold text-[#E6BD69] hover:underline"
          >
            Refresh page
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#111114] p-5">
              <h3 className="font-semibold text-white">Language Activity</h3>
              <p className="mt-1 text-xs text-zinc-500">
                Your saved AI code analyses
              </p>

              {stats.languages.length === 0 ? (
                <p className="mt-5 text-sm text-zinc-400">
                  No language activity yet.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {stats.languages.map((item) => (
                    <div key={item.language}>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-zinc-300">
                          {formatLabel(item.language)}
                        </span>
                        <span className="text-[#E6BD69]">
                          {item.count} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-[#D6A84B]"
                          style={{
                            width: `${Math.min(100, Math.max(0, item.percentage))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111114] p-5">
              <h3 className="font-semibold text-white">XP Breakdown</h3>
              <p className="mt-1 text-xs text-zinc-500">
                Rewards earned from your activities
              </p>

              {stats.xpBreakdown.every((item) => item.xp === 0) ? (
                <p className="mt-5 text-sm text-zinc-400">
                  No XP rewards recorded yet.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {stats.xpBreakdown
                    .filter((item) => item.xp > 0)
                    .map((item) => (
                      <div
                        key={item.source}
                        className="flex items-center justify-between gap-3 border-b border-white/5 pb-3 last:border-0"
                      >
                        <div>
                          <p className="text-sm text-zinc-300">
                            {formatLabel(item.source)}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            {item.count} rewards
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-[#E6BD69]">
                          +{item.xp.toLocaleString("en-IN")} XP
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111114] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-white">Recent Activity</h3>
                <p className="mt-1 text-xs text-zinc-500">
                  Your latest analyses, challenges and rewards
                </p>
              </div>
              <a
                href="/dashboard/stats"
                className="text-xs font-semibold text-[#E6BD69] hover:underline"
              >
                Full Developer Stats →
              </a>
            </div>

            {stats.recentActivity.length === 0 ? (
              <p className="mt-5 text-sm text-zinc-400">
                Your recent activity will appear here.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-white/5">
                {stats.recentActivity.map((activity, index) => (
                  <div
                    key={
                      activity.id ??
                      `${activity.type}-${activity.createdAt}-${activity.title}-${index}`
                    }
                    className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-[#D6A84B]/20 bg-[#D6A84B]/10 px-2 py-1 text-[10px] font-semibold text-[#E6BD69]">
                          {formatLabel(activity.type)}
                        </span>
                        {activity.language && (
                          <span className="text-xs text-zinc-500">
                            {formatLabel(activity.language)}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {activity.title}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {activity.description}
                      </p>
                      <p className="mt-1 text-[10px] text-zinc-600">
                        {formatDate(activity.createdAt)}
                      </p>
                    </div>

                    {activity.xpAwarded > 0 && (
                      <span className="shrink-0 text-sm font-semibold text-[#E6BD69]">
                        +{activity.xpAwarded} XP
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
