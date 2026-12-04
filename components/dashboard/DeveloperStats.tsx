"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type LanguageStat = {
  language: string;
  count: number;
};

type BreakdownStat = {
  source?: string;
  difficulty?: string;
  language?: string;
  xp?: number;
  count: number;
};

type ActivityDay = {
  date: string;
  analyses: number;
  challenges: number;
};

type RecentActivity = {
  id?: string;
  type: string;
  title: string;
  description: string;
  language?: string | null;
  xpAwarded: number;
  createdAt: string;
};

type DeveloperStatsData = {
  overview: {
    totalXp: number;
    totalAnalyses: number;
    totalChallenges: number;
    totalMilestones: number;
    totalActivities: number;
  };
  languages: LanguageStat[];
  challenges: {
    beginner: number;
    intermediate: number;
    advanced: number;
  };
  challengeLanguages: LanguageStat[];
  xpBreakdown: BreakdownStat[];
  activityTrend: ActivityDay[];
  recentActivity: RecentActivity[];
  periodDays: number;
};

const panelClass =
  "rounded-2xl border border-white/[0.07] bg-[#111113] p-5 sm:p-6";

const mutedText = "text-[#A6A6AE]";

function formatLabel(value: string | null | undefined) {
  if (!value) return "Other";

  return value
    .replaceAll("-", " ")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string, options?: Intl.DateTimeFormatOptions) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    ...options,
  }).format(date);
}

function formatDateTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getBarWidth(value: number, maximum: number) {
  if (maximum <= 0 || value <= 0) return "0%";

  return `${Math.max(3, Math.min(100, (value / maximum) * 100))}%`;
}

function getDayTotal(day: ActivityDay) {
  return (day.analyses ?? 0) + (day.challenges ?? 0);
}

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <h2 className="text-base font-bold text-[#F5F2E9]">{title}</h2>

      <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
        {description}
      </p>
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
  symbol,
}: {
  label: string;
  value: string | number;
  detail: string;
  symbol: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#111113] p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#A6A6AE]">{label}</span>

        <span className="text-lg text-[#D6A84B]">{symbol}</span>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-[#F5F2E9]">
        {value}
      </p>

      <p className="mt-1 text-[11px] text-white/35">{detail}</p>
    </div>
  );
}

function BreakdownBars({
  items,
  labelKey,
  valueKey,
  emptyMessage,
}: {
  items?: BreakdownStat[];
  labelKey: "source" | "difficulty" | "language";
  valueKey: "count" | "xp";
  emptyMessage: string;
}) {
  const safeItems = items ?? [];

  if (safeItems.length === 0) {
    return <p className={`text-sm ${mutedText}`}>{emptyMessage}</p>;
  }

  const maximum = Math.max(...safeItems.map((item) => item[valueKey] ?? 0), 0);

  return (
    <div className="space-y-4">
      {safeItems.map((item, index) => {
        const label = item[labelKey] ?? "Other";
        const value = item[valueKey] ?? 0;

        return (
          <div key={`${label}-${index}`}>
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <span className="truncate font-medium text-white/75">
                {formatLabel(label)}
              </span>

              <span className="shrink-0 tabular-nums text-[#E6BD69]">
                {value.toLocaleString("en-IN")}
                {valueKey === "xp" ? " XP" : ""}
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/6">
              <div
                className="h-full rounded-full bg-linear-to-r from-[#B88935] to-[#E6BD69] transition-all duration-500"
                style={{
                  width: getBarWidth(value, maximum),
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ActivityChart({ data }: { data: ActivityDay[] }) {
  const safeData = data ?? [];

  const maximum = Math.max(...safeData.map((day) => getDayTotal(day)), 1);

  const activeDays = safeData.filter((day) => getDayTotal(day) > 0).length;

  const totalActivities = safeData.reduce(
    (sum, day) => sum + getDayTotal(day),
    0,
  );

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-white/50">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D6A84B]" />
          AI Analyses
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#9B8AE8]" />
          Challenges
        </span>

        <span className="ml-auto text-white/35">
          {activeDays} active days · {totalActivities} activities
        </span>
      </div>

      {totalActivities === 0 ? (
        <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-white/10 text-center text-sm text-white/40">
          Your activity will appear here as you use PokéDev.
        </div>
      ) : (
        <>
          <div
            className="flex h-36 items-end gap-0.75 sm:gap-1"
            role="img"
            aria-label={`Daily activity over ${safeData.length} days. ${totalActivities} total activities across ${activeDays} active days.`}
          >
            {safeData.map((day) => {
              const analysisHeight = ((day.analyses ?? 0) / maximum) * 100;

              const challengeHeight = ((day.challenges ?? 0) / maximum) * 100;

              return (
                <div
                  key={day.date}
                  className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
                  title={`${formatDate(day.date)}: ${day.analyses ?? 0} analyses, ${day.challenges ?? 0} challenges`}
                >
                  <div
                    className="w-full rounded-t-xs bg-[#9B8AE8]"
                    style={{
                      height: `${challengeHeight}%`,
                      minHeight: day.challenges > 0 ? "3px" : "0",
                    }}
                  />

                  <div
                    className="w-full rounded-t-xs bg-[#D6A84B]"
                    style={{
                      height: `${analysisHeight}%`,
                      minHeight: day.analyses > 0 ? "3px" : "0",
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex justify-between text-[10px] text-white/30">
            <span>{safeData[0] ? formatDate(safeData[0].date) : ""}</span>

            <span>Last 30 days</span>

            <span>
              {safeData.at(-1) ? formatDate(safeData.at(-1)!.date) : ""}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-56 rounded-lg bg-white/6" />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 rounded-2xl bg-white/5" />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-64 rounded-2xl bg-white/5" />
        <div className="h-64 rounded-2xl bg-white/5" />
      </div>
    </div>
  );
}

export default function DeveloperStats() {
  const [stats, setStats] = useState<DeveloperStatsData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/developer-stats", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "Unable to load developer stats.",
        );
      }

      setStats(result as DeveloperStatsData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading stats.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchStats() {
      try {
        const response = await fetch("/api/developer-stats", {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            typeof result.error === "string"
              ? result.error
              : "Unable to load developer stats.",
          );
        }

        if (!controller.signal.aborted) {
          setStats(result as DeveloperStatsData);
          setError("");
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading stats.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchStats();

    return () => {
      controller.abort();
    };
  }, []);

  const averageXp = useMemo(() => {
    if (!stats || stats.overview.totalActivities === 0) {
      return 0;
    }

    return Math.round(stats.overview.totalXp / stats.overview.totalActivities);
  }, [stats]);

  const activeDays = useMemo(
    () =>
      stats?.activityTrend.filter((day) => getDayTotal(day) > 0).length ?? 0,
    [stats],
  );

  if (loading) {
    return <LoadingState />;
  }

  if (error || !stats) {
    return (
      <div className={`${panelClass} text-center`}>
        <p className="text-sm font-semibold text-white/80">
          Could not load Developer Stats
        </p>

        <p className="mt-2 text-xs text-white/45">
          {error || "Please try again."}
        </p>

        <button
          type="button"
          onClick={() => void loadStats()}
          className="mt-5 rounded-xl border border-[#D6A84B]/30 bg-[#D6A84B]/10 px-4 py-2 text-xs font-semibold text-[#E6BD69] transition hover:bg-[#D6A84B]/15"
        >
          Retry
        </button>
      </div>
    );
  }

  const {
    overview,
    languages,
    challenges,
    challengeLanguages,
    xpBreakdown,
    activityTrend,
    recentActivity,
  } = stats;

  const safeLanguages = languages ?? [];
  const safeChallengeLanguages = challengeLanguages ?? [];
  const safeXpBreakdown = xpBreakdown ?? [];
  const safeActivityTrend = activityTrend ?? [];
  const safeRecentActivity = recentActivity ?? [];

  const totalLanguageAnalyses = safeLanguages.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  const difficultyBreakdown: BreakdownStat[] = [
    {
      difficulty: "beginner",
      count: challenges?.beginner ?? 0,
    },
    {
      difficulty: "intermediate",
      count: challenges?.intermediate ?? 0,
    },
    {
      difficulty: "advanced",
      count: challenges?.advanced ?? 0,
    },
  ].filter((item) => item.count > 0);

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D6A84B]">
          Your development journey
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F5F2E9] sm:text-3xl">
          Developer Stats
        </h1>

        <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${mutedText}`}>
          Understand your coding activity, language preferences, challenge
          progress, and XP earned across PokéDev.
        </p>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total Activities"
          value={overview.totalActivities.toLocaleString("en-IN")}
          detail="Analyses + progression rewards"
          symbol="⌘"
        />

        <StatCard
          label="Languages Explored"
          value={safeLanguages.length}
          detail="Lifetime saved analyses"
          symbol="⌁"
        />

        <StatCard
          label="Average XP"
          value={averageXp}
          detail="XP per activity"
          symbol="✦"
        />

        <StatCard
          label="Active Days"
          value={`${activeDays}/${stats.periodDays || 30}`}
          detail="Last 30 days"
          symbol="◷"
        />
      </section>

      <section className={panelClass}>
        <SectionTitle
          title="30-Day Activity"
          description="Your daily AI analysis and coding challenge activity."
        />

        <ActivityChart data={safeActivityTrend} />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className={panelClass}>
          <SectionTitle
            title="Language Breakdown"
            description="Languages you've analyzed, based on your saved Debug Lab sessions."
          />

          {safeLanguages.length === 0 ? (
            <p className={`text-sm ${mutedText}`}>
              No language activity yet. Run your first AI analysis to start
              building this breakdown.
            </p>
          ) : (
            <div className="space-y-4">
              {safeLanguages.map((item) => {
                const percentage =
                  totalLanguageAnalyses > 0
                    ? Math.round((item.count / totalLanguageAnalyses) * 100)
                    : 0;

                return (
                  <div key={item.language}>
                    <div className="mb-2 flex justify-between gap-3 text-xs">
                      <span className="font-medium text-white/75">
                        {formatLabel(item.language)}
                      </span>

                      <span className="text-[#E6BD69]">
                        {item.count} · {percentage}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/6">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-[#B88935] to-[#E6BD69]"
                        style={{
                          width: `${Math.max(0, Math.min(100, percentage))}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={panelClass}>
          <SectionTitle
            title="XP Breakdown"
            description="How you've earned progression XP across PokéDev."
          />

          <BreakdownBars
            items={safeXpBreakdown}
            labelKey="source"
            valueKey="xp"
            emptyMessage="No XP activity recorded yet."
          />
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className={panelClass}>
          <SectionTitle
            title="Challenge Difficulty"
            description={`${overview.totalChallenges} completed challenges.`}
          />

          <BreakdownBars
            items={difficultyBreakdown}
            labelKey="difficulty"
            valueKey="count"
            emptyMessage="Complete a coding challenge to see your difficulty breakdown."
          />
        </div>

        <div className={panelClass}>
          <SectionTitle
            title="Challenge Languages"
            description="Languages used in your completed coding challenges."
          />

          <BreakdownBars
            items={safeChallengeLanguages}
            labelKey="language"
            valueKey="count"
            emptyMessage="Complete a coding challenge to see your language breakdown."
          />
        </div>
      </section>

      <section className={panelClass}>
        <SectionTitle
          title="Recent Activity"
          description="Your latest analyses, challenges, milestones, and quest rewards."
        />

        {safeRecentActivity.length === 0 ? (
          <p className={`text-sm ${mutedText}`}>
            No recent activity yet. Start coding to build your activity history.
          </p>
        ) : (
          <div className="divide-y divide-white/6">
            {safeRecentActivity.map((activity, index) => (
              <div
                key={
                  activity.id ||
                  `${activity.type}-${activity.createdAt}-${activity.title}-${index}`
                }
                className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-[#D6A84B]/15 bg-[#D6A84B]/[0.07] px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[#E6BD69]">
                      {formatLabel(activity.type)}
                    </span>

                    {activity.language && (
                      <span className="text-[10px] text-white/35">
                        {formatLabel(activity.language)}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 truncate text-sm font-semibold text-white/85">
                    {activity.title || "Activity"}
                  </p>

                  <p className="mt-1 line-clamp-2 text-xs text-white/40">
                    {activity.description || "Activity recorded"}
                  </p>

                  <p className="mt-2 text-[10px] text-white/30">
                    {formatDateTime(activity.createdAt)}
                  </p>
                </div>

                {activity.xpAwarded > 0 && (
                  <span className="shrink-0 text-xs font-bold text-[#E6BD69]">
                    +{activity.xpAwarded} XP
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="text-center text-[10px] text-white/25">
        Activity trend covers the last {stats.periodDays || 30} days. Stats
        update from your saved PokéDev activity.
      </p>
    </div>
  );
}
