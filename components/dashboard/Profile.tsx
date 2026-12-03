"use client";

import { useEffect, useMemo, useState, useTransition } from "react";

import {
  updateFeaturedBadgesAction,
  updateTrainerNameAction,
} from "@/app/actions/profile";

type Achievement = {
  id: string;
  title?: string;
  name?: string;
  description?: string;
  icon?: string;
  emoji?: string;
  rarity?: string;
  unlocked?: boolean;
  current?: number;
  target?: number;
  percentage?: number;
};

type ProfileProps = {
  user: {
    id: string;
    name: string;
    totalXp: number;
    completedAnalyses: number;
    completedChallenges: number;
    completedMilestones: number;
    featuredBadgeIds: string[];
    createdAt: string | Date | null;
    selectedPokemon: "Pyronix" | "Aquavex" | "Thornyx" | null;
    selectedPokemonProgress: {
      level: number;
      evolutionStage: number;
      xp?: number;
    } | null;
  };
  trainerProgress: {
    level: number;
    evolutionStage: number;
    xp?: number;
  };
};

const POKEMON_DETAILS = {
  Pyronix: {
    element: "Fire",
    color: "#F97316",
    evolutions: ["Pyronix", "Cindervolt", "Solpyrax"],
    emoji: "🔥",
  },
  Aquavex: {
    element: "Water",
    color: "#38BDF8",
    evolutions: ["Aquavex", "Rivucrest", "Tiderion"],
    emoji: "💧",
  },
  Thornyx: {
    element: "Grass",
    color: "#4ADE80",
    evolutions: ["Thornyx", "Briarthorn", "Verdantyr"],
    emoji: "🌿",
  },
} as const;

const RARITY_COLORS: Record<string, string> = {
  common: "border-zinc-600 bg-zinc-800/60",
  rare: "border-sky-500/40 bg-sky-500/10",
  epic: "border-purple-500/40 bg-purple-500/10",
  legendary: "border-[#D6A84B]/50 bg-[#D6A84B]/10",
};

function getJoinedDate(value: string | Date | null) {
  if (!value) return "Unknown";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function getProgressPercent(xp: number) {
  return Math.min(100, Math.max(0, xp % 100));
}

export default function Profile({ user, trainerProgress }: ProfileProps) {
  const [trainerName, setTrainerName] = useState(user.name);
  const [editingName, setEditingName] = useState(false);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [featuredBadges, setFeaturedBadges] = useState<string[]>(
    user.featuredBadgeIds ?? [],
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loadingAchievements, setLoadingAchievements] = useState(true);
  const [isPending, startTransition] = useTransition();

  const unlockedAchievements = useMemo(
    () => achievements.filter((achievement) => achievement.unlocked),
    [achievements],
  );

  useEffect(() => {
    let active = true;

    async function loadAchievements() {
      try {
        const response = await fetch("/api/achievements", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load achievements.");
        }

        const data = await response.json();

        if (active) {
          setAchievements(
            Array.isArray(data.achievements) ? data.achievements : [],
          );
        }
      } catch {
        if (active) {
          setError("Achievements could not be loaded. Please refresh.");
        }
      } finally {
        if (active) {
          setLoadingAchievements(false);
        }
      }
    }

    loadAchievements();

    return () => {
      active = false;
    };
  }, []);

  const selectedPokemon = user.selectedPokemon;
  const pokemonDetails = selectedPokemon
    ? POKEMON_DETAILS[selectedPokemon]
    : null;

  const pokemonStage = Math.min(
    3,
    Math.max(1, user.selectedPokemonProgress?.evolutionStage ?? 1),
  );

  const pokemonEvolution =
    pokemonDetails?.evolutions[pokemonStage - 1] ?? selectedPokemon;

  const trainerXp = user.totalXp ?? 0;
  const pokemonXp = user.selectedPokemonProgress?.xp ?? 0;

  function toggleFeaturedBadge(id: string) {
    setError("");
    setMessage("");

    setFeaturedBadges((current) => {
      if (current.includes(id)) {
        return current.filter((badgeId) => badgeId !== id);
      }

      if (current.length >= 3) {
        setError("You can showcase a maximum of three badges.");
        return current;
      }

      return [...current, id];
    });
  }

  function saveTrainerName() {
    setError("");
    setMessage("");

    startTransition(async () => {
      const result = await updateTrainerNameAction(trainerName);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setTrainerName(result.name ?? trainerName.trim());
      setEditingName(false);
      setMessage(result.message);
    });
  }

  function saveFeaturedBadges() {
    setError("");
    setMessage("");

    startTransition(async () => {
      const result = await updateFeaturedBadgesAction(featuredBadges);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(result.message);
    });
  }

  const displayedBadges = achievements.filter((achievement) =>
    featuredBadges.includes(achievement.id),
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#D6A84B]">
          Trainer Profile
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Your Journey
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Your identity, companion, achievements and progress in one place.
        </p>
      </div>

      {(message || error) && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            error
              ? "border-red-500/30 bg-red-500/10 text-red-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {error || message}
        </div>
      )}

      <section className="rounded-2xl border border-[#D6A84B]/20 bg-[#111114] p-5 sm:p-7">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#D6A84B]/30 bg-[#D6A84B]/10 text-3xl">
              🎮
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Trainer
              </p>

              {editingName ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  <input
                    value={trainerName}
                    onChange={(event) => setTrainerName(event.target.value)}
                    maxLength={60}
                    minLength={2}
                    aria-label="Trainer name"
                    className="min-w-0 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-[#D6A84B]"
                  />
                  <button
                    type="button"
                    onClick={saveTrainerName}
                    disabled={isPending}
                    className="rounded-lg bg-[#D6A84B] px-3 py-2 text-sm font-semibold text-black disabled:opacity-50"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrainerName(user.name);
                      setEditingName(false);
                    }}
                    className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <h2 className="break-all text-2xl font-bold text-white">
                    {trainerName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingName(true)}
                    className="text-xs font-semibold text-[#D6A84B] hover:text-[#E6BD69]"
                  >
                    Edit name
                  </button>
                </div>
              )}

              <p className="mt-1 text-xs text-zinc-500">
                Trainer since {getJoinedDate(user.createdAt)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#D6A84B]/20 bg-black/30 px-5 py-4 sm:min-w-40">
            <p className="text-xs uppercase tracking-wider text-zinc-500">
              Trainer Level
            </p>
            <p className="mt-1 text-3xl font-bold text-[#E6BD69]">
              Lv. {trainerProgress.level}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              {trainerXp.toLocaleString()} total XP
            </p>
          </div>
        </div>

        <div className="mt-7">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-zinc-400">Next trainer level</span>
            <span className="text-[#E6BD69]">
              {getProgressPercent(trainerXp)} / 100 XP
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-[#D6A84B] transition-all"
              style={{ width: `${getProgressPercent(trainerXp)}%` }}
            />
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Debug Analyses",
            value: user.completedAnalyses,
            icon: "🔍",
          },
          {
            label: "Challenges Completed",
            value: user.completedChallenges,
            icon: "⚡",
          },
          {
            label: "Milestones Completed",
            value: user.completedMilestones,
            icon: "🎯",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/10 bg-[#111114] p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">{stat.label}</p>
              <span className="text-xl">{stat.icon}</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {stat.value.toLocaleString()}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#111114] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A84B]">
              Your Companion
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Pokémon Partner
            </h2>
          </div>
          {pokemonDetails && (
            <span
              className="rounded-full border px-3 py-1 text-xs font-semibold"
              style={{
                color: pokemonDetails.color,
                borderColor: `${pokemonDetails.color}55`,
                backgroundColor: `${pokemonDetails.color}12`,
              }}
            >
              {pokemonDetails.element} Type
            </span>
          )}
        </div>

        {selectedPokemon && pokemonDetails ? (
          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border text-5xl"
              style={{
                borderColor: `${pokemonDetails.color}55`,
                backgroundColor: `${pokemonDetails.color}12`,
              }}
            >
              {pokemonDetails.emoji}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-2xl font-bold text-white">
                {pokemonEvolution}
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Original partner: {selectedPokemon}
              </p>

              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <span className="rounded-lg bg-zinc-800 px-3 py-2 text-zinc-300">
                  Level {user.selectedPokemonProgress?.level ?? 1}
                </span>
                <span className="rounded-lg bg-zinc-800 px-3 py-2 text-zinc-300">
                  Evolution Stage {pokemonStage}/3
                </span>
                <span className="rounded-lg bg-zinc-800 px-3 py-2 text-zinc-300">
                  {pokemonXp.toLocaleString()} XP
                </span>
              </div>

              <div className="mt-4">
                <div className="mb-2 flex justify-between text-xs text-zinc-400">
                  <span>Next level progress</span>
                  <span>{getProgressPercent(pokemonXp)} / 100 XP</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${getProgressPercent(pokemonXp)}%`,
                      backgroundColor: pokemonDetails.color,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-5 rounded-xl border border-dashed border-zinc-700 p-5 text-sm text-zinc-400">
            You have not selected a Pokémon partner yet. Choose your starter
            from the dashboard to begin your journey.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#111114] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A84B]">
              Your Collection
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Featured Badges
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Choose up to three unlocked achievements to showcase.
            </p>
          </div>
          <span className="rounded-full border border-[#D6A84B]/30 bg-[#D6A84B]/10 px-3 py-1 text-xs text-[#E6BD69]">
            {featuredBadges.length}/3 selected
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {displayedBadges.length > 0 ? (
            displayedBadges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 ${
                  RARITY_COLORS[badge.rarity ?? "common"] ??
                  RARITY_COLORS.common
                }`}
              >
                <div className="text-2xl">
                  {badge.icon ?? badge.emoji ?? "🏅"}
                </div>
                <p className="mt-3 font-semibold text-white">
                  {badge.title ?? badge.name ?? badge.id}
                </p>
                <p className="mt-1 text-xs capitalize text-zinc-400">
                  {badge.rarity ?? "Achievement"}
                </p>
              </div>
            ))
          ) : (
            <p className="col-span-full rounded-xl border border-dashed border-zinc-700 p-5 text-sm text-zinc-400">
              No featured badges yet. Select unlocked achievements below.
            </p>
          )}
        </div>

        <div className="mt-7 border-t border-white/10 pt-5">
          <h3 className="font-semibold text-white">Choose your badges</h3>

          {loadingAchievements ? (
            <p className="mt-4 text-sm text-zinc-400">
              Loading achievements...
            </p>
          ) : unlockedAchievements.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-400">
              Unlock achievements to feature them on your profile.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {unlockedAchievements.map((badge) => {
                const selected = featuredBadges.includes(badge.id);

                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => toggleFeaturedBadge(badge.id)}
                    aria-pressed={selected}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                      selected
                        ? "border-[#D6A84B]/60 bg-[#D6A84B]/10"
                        : "border-white/10 bg-black/20 hover:border-zinc-600"
                    }`}
                  >
                    <span className="text-2xl">
                      {badge.icon ?? badge.emoji ?? "🏅"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-white">
                        {badge.title ?? badge.name ?? badge.id}
                      </span>
                      <span className="mt-1 block text-xs capitalize text-zinc-500">
                        {badge.rarity ?? "Achievement"}
                      </span>
                    </span>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs ${
                        selected
                          ? "border-[#D6A84B] bg-[#D6A84B] text-black"
                          : "border-zinc-600 text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={saveFeaturedBadges}
            disabled={isPending || loadingAchievements}
            className="mt-5 rounded-xl bg-[#D6A84B] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#E6BD69] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save Featured Badges"}
          </button>
        </div>
      </section>
    </div>
  );
}
