"use client";

import { useEffect, useMemo, useState } from "react";
import ProgressCelebration from "@/components/dashboard/ProgressCelebration";
import { useProgressCelebration } from "@/hooks/useProgressCelebration";

type Language = "javascript" | "typescript" | "python";
type Difficulty = "beginner" | "intermediate" | "advanced";

type Challenge = {
  id: string;
  language: Language;
  difficulty: Difficulty;
  title: string;
  type: "output" | "debug" | "implementation";
  prompt: string;
  code: string;
  options: readonly string[];
};

type SubmissionResult = {
  correct?: boolean;
  alreadyCompleted?: boolean;
  xpAwarded?: number;
  totalXp?: number;
  pokemonName?: string | null;
  pokemonXp?: number;
  level?: number;
  evolutionStage?: number;
  explanation?: string;
  previousLevel?: number;
  previousEvolutionStage?: number;
  error?: string;
  message?: string;
  status?: number;
};

const languageLabels: Record<Language, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
};

const difficultyLabels: Record<Difficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

function shuffleChallenges(items: Challenge[]) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));

    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

export default function Challenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>(
    [],
  );
  const [language, setLanguage] = useState<"all" | Language>("all");
  const [difficulty, setDifficulty] = useState<"all" | Difficulty>("all");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, SubmissionResult>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");

  const { celebration, showProgressCelebration, dismissCelebration } =
    useProgressCelebration();

  useEffect(() => {
    let active = true;

    async function loadChallenges() {
      try {
        const response = await fetch("/api/challenges", {
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load challenges.");
        }

        if (active) {
          setChallenges(data.challenges);
          setCompletedChallengeIds(data.completedChallengeIds ?? []);
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load challenges.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadChallenges();

    return () => {
      active = false;
    };
  }, []);

  const filteredChallenges = useMemo(
    () =>
      challenges.filter(
        (challenge) =>
          (language === "all" || challenge.language === language) &&
          (difficulty === "all" || challenge.difficulty === difficulty),
      ),
    [challenges, language, difficulty],
  );

  const completedCount = completedChallengeIds.length;
  const remainingCount = Math.max(challenges.length - completedCount, 0);

  function isChallengeCompleted(challengeId: string) {
    return (
      completedChallengeIds.includes(challengeId) ||
      results[challengeId]?.correct === true
    );
  }

  function shuffleAvailableChallenges() {
    setChallenges((current) => {
      const available = shuffleChallenges(
        current.filter((challenge) => !isChallengeCompleted(challenge.id)),
      );

      const completed = current.filter((challenge) =>
        isChallengeCompleted(challenge.id),
      );

      return [...available, ...completed];
    });
  }

  async function submitAnswer(challenge: Challenge) {
    const answer = answers[challenge.id];

    if (!answer || submitting || isChallengeCompleted(challenge.id)) {
      return;
    }

    setSubmitting(challenge.id);
    setResults((current) => {
      const next = { ...current };
      delete next[challenge.id];
      return next;
    });

    try {
      const response = await fetch("/api/challenges", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          challengeId: challenge.id,
          answer,
        }),
      });

      const data: SubmissionResult = await response.json();

      if (response.ok || response.status === 409) {
        if (data.correct) {
          setCompletedChallengeIds((current) =>
            current.includes(challenge.id)
              ? current
              : [...current, challenge.id],
          );
        }

        if (response.ok && data.correct && !data.alreadyCompleted) {
          showProgressCelebration(data);
        }

        setResults((current) => ({
          ...current,
          [challenge.id]: data,
        }));
      } else {
        setResults((current) => ({
          ...current,
          [challenge.id]: {
            correct: response.status === 400 ? false : undefined,
            status: response.status,
            error: data.error || "Unable to submit your answer.",
          },
        }));
      }
    } catch {
      setResults((current) => ({
        ...current,
        [challenge.id]: {
          error: "Network error. Please try again.",
        },
      }));
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <section className="min-w-0">
      <div className="mb-8 min-w-0 rounded-2xl border border-[#D6A84B]/15 bg-[#111113] p-4 sm:p-6">
        <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A84B]">
              Practice arena
            </p>

            <h2 className="mt-2 wrap-break-word text-xl font-bold text-white sm:text-2xl">
              Choose your next challenge
            </h2>

            <p className="mt-2 text-sm leading-6 text-white/45">
              Learn by solving problems, one challenge at a time.
            </p>
          </div>

          <button
            type="button"
            onClick={shuffleAvailableChallenges}
            disabled={remainingCount < 2}
            className="w-full shrink-0 rounded-xl border border-[#D6A84B]/25 bg-[#D6A84B]/[0.07] px-4 py-3 text-xs font-bold text-[#E6BD69] transition hover:bg-[#D6A84B]/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BD69] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            <span aria-hidden="true">↻ </span>
            Shuffle challenges
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="min-w-0 rounded-xl border border-white/[0.07] bg-white/2 p-3 sm:p-4">
            <p className="text-xs text-white/45">Total challenges</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {challenges.length}
            </p>
          </div>

          <div className="min-w-0 rounded-xl border border-emerald-400/15 bg-emerald-400/4 p-3 sm:p-4">
            <p className="text-xs text-white/45">Completed</p>
            <p className="mt-2 text-2xl font-bold text-emerald-300">
              {completedCount}
            </p>
          </div>

          <div className="col-span-2 min-w-0 rounded-xl border border-[#D6A84B]/15 bg-[#D6A84B]/4 p-3 sm:col-span-1 sm:p-4">
            <p className="text-xs text-white/45">Remaining</p>
            <p className="mt-2 text-2xl font-bold text-[#E6BD69]">
              {remainingCount}
            </p>
          </div>
        </div>

        {challenges.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <span className="text-white/45">Your progress</span>
              <span className="shrink-0 font-semibold text-[#E6BD69]">
                {Math.round((completedCount / challenges.length) * 100)}%
              </span>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full bg-white/[0.07]"
              role="progressbar"
              aria-label="Challenge completion progress"
              aria-valuemin={0}
              aria-valuemax={challenges.length}
              aria-valuenow={completedCount}
            >
              <div
                className="h-full rounded-full bg-[#D6A84B] transition-all duration-500"
                style={{
                  width: `${(completedCount / challenges.length) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
          <label className="min-w-0 text-xs text-white/45">
            Language
            <select
              value={language}
              onChange={(event) =>
                setLanguage(event.target.value as "all" | Language)
              }
              className="mt-2 min-w-0 w-full rounded-xl border border-white/10 bg-[#1A1A20] px-3 py-3 text-sm text-white outline-none transition focus:border-[#D6A84B]/60 focus-visible:ring-2 focus-visible:ring-[#D6A84B]/30"
            >
              <option value="all">All languages</option>
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
            </select>
          </label>

          <label className="min-w-0 text-xs text-white/45">
            Difficulty
            <select
              value={difficulty}
              onChange={(event) =>
                setDifficulty(event.target.value as "all" | Difficulty)
              }
              className="mt-2 min-w-0 w-full rounded-xl border border-white/10 bg-[#1A1A20] px-3 py-3 text-sm text-white outline-none transition focus:border-[#D6A84B]/60 focus-visible:ring-2 focus-visible:ring-[#D6A84B]/30"
            >
              <option value="all">All levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
        </div>
      </div>

      {loading && (
        <p role="status" className="py-12 text-center text-sm text-white/45">
          Loading challenges...
        </p>
      )}

      {!loading && loadError && (
        <div
          role="alert"
          className="wrap-break-word rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300 sm:p-5"
        >
          {loadError}
        </div>
      )}

      {!loading && !loadError && filteredChallenges.length === 0 && (
        <p className="py-12 text-center text-sm text-white/45">
          No challenges match these filters.
        </p>
      )}

      {!loading && !loadError && filteredChallenges.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/40">
          <span>{filteredChallenges.length} challenges shown</span>
          <span>Completed challenges appear last</span>
        </div>
      )}

      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        {filteredChallenges.map((challenge, index) => {
          const result = results[challenge.id];
          const isSubmitting = submitting === challenge.id;
          const completed = isChallengeCompleted(challenge.id);

          const xpReward = {
            beginner: 25,
            intermediate: 50,
            advanced: 75,
          }[challenge.difficulty];

          return (
            <article
              key={challenge.id}
              className={`min-w-0 rounded-2xl border bg-[#111113] p-4 transition sm:p-6 ${
                completed ? "border-emerald-400/20" : "border-white/10"
              }`}
            >
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D6A84B]">
                  Challenge {String(index + 1).padStart(2, "0")}
                </span>

                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  {completed && (
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/8 px-3 py-1 text-[10px] font-bold text-emerald-300">
                      ✓ Completed
                    </span>
                  )}

                  <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold text-white/55">
                    {languageLabels[challenge.language]}
                  </span>

                  <span className="rounded-full border border-[#D6A84B]/20 bg-[#D6A84B]/6 px-3 py-1 text-[10px] font-semibold text-[#E6BD69]">
                    {difficultyLabels[challenge.difficulty]}
                  </span>
                </div>
              </div>

              <h3 className="mt-5 wrap-break-word text-lg font-bold text-white">
                {challenge.title}
              </h3>

              <p className="mt-2 wrap-break-word text-sm leading-6 text-white/55">
                {challenge.prompt}
              </p>

              <pre className="mt-5 block w-full max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-white/[0.07] bg-[#09090C] p-3 text-xs leading-6 text-[#E6BD69] sm:p-4">
                <code className="block w-max min-w-full">{challenge.code}</code>
              </pre>

              <div className="mt-5 min-w-0 space-y-2.5">
                {challenge.options.map((option, optionIndex) => {
                  const selected = answers[challenge.id] === option;

                  return (
                    <label
                      key={option}
                      className={`flex min-w-0 items-start gap-3 rounded-xl border p-3 text-sm transition ${
                        selected
                          ? "border-[#D6A84B]/50 bg-[#D6A84B]/[0.07] text-white"
                          : "border-white/[0.07] bg-white/1.5 text-white/65 hover:border-white/20"
                      } ${
                        completed
                          ? "cursor-default opacity-70"
                          : "cursor-pointer"
                      }`}
                    >
                      <input
                        type="radio"
                        name={challenge.id}
                        value={option}
                        checked={selected}
                        disabled={completed || isSubmitting}
                        onChange={() =>
                          setAnswers((current) => ({
                            ...current,
                            [challenge.id]: option,
                          }))
                        }
                        className="mt-0.5 shrink-0 accent-[#D6A84B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BD69]"
                      />

                      <span className="min-w-0 flex-1 wrap-break-word">
                        <span className="mr-2 text-xs text-white/30">
                          {String.fromCharCode(65 + optionIndex)}.
                        </span>
                        {option}
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#E6BD69]">
                  +{xpReward} XP
                </span>

                <button
                  type="button"
                  disabled={!answers[challenge.id] || isSubmitting || completed}
                  onClick={() => void submitAnswer(challenge)}
                  className="w-full rounded-xl bg-[#D6A84B] px-5 py-3 text-xs font-bold text-[#17130B] transition hover:bg-[#E6BD69] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BD69] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111113] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:py-2.5"
                >
                  {isSubmitting
                    ? "Checking..."
                    : completed
                      ? "Completed"
                      : "Submit answer"}
                </button>
              </div>

              {result && (
                <div
                  aria-live="polite"
                  className={`mt-5 min-w-0 wrap-break-word rounded-xl border p-4 ${
                    result.correct
                      ? "border-emerald-400/20 bg-emerald-400/5"
                      : result.status && result.status !== 400
                        ? "border-amber-400/20 bg-amber-400/5"
                        : "border-red-400/20 bg-red-400/5"
                  }`}
                >
                  <p
                    className={`text-sm font-bold ${
                      result.correct ? "text-emerald-300" : "text-red-300"
                    }`}
                  >
                    {result.alreadyCompleted
                      ? "Already completed"
                      : result.correct
                        ? `Correct! +${result.xpAwarded ?? 0} XP`
                        : result.status === 429
                          ? "Submission limit reached"
                          : result.status === 503
                            ? "Service temporarily unavailable"
                            : result.status && result.status !== 400
                              ? "Submission failed"
                              : "Not quite. Try again."}
                  </p>

                  {result.error && (
                    <p className="mt-2 wrap-break-word text-xs leading-5 text-red-200/75">
                      {result.error}
                    </p>
                  )}

                  {result.message && (
                    <p className="mt-2 wrap-break-word text-xs leading-5 text-white/60">
                      {result.message}
                    </p>
                  )}

                  {result.explanation && (
                    <p className="mt-3 wrap-break-word text-xs leading-6 text-white/65">
                      {result.explanation}
                    </p>
                  )}

                  {result.correct && result.pokemonName && (
                    <p className="mt-2 wrap-break-word text-xs text-[#E6BD69]">
                      {result.pokemonName} gained {result.pokemonXp} XP. Level{" "}
                      {result.level}.
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <ProgressCelebration
        celebration={celebration}
        onClose={dismissCelebration}
      />
    </section>
  );
}
