"use client";

import Image from "next/image";

import { POKEMON_EVOLUTION } from "@/lib/progression/config";
import type { ProgressCelebrationData } from "@/hooks/useProgressCelebration";

type Props = {
  celebration: ProgressCelebrationData | null;
  onClose: () => void;
};

const idleGifs: Record<
  "Pyronix" | "Aquavex" | "Thornyx",
  readonly [string, string, string]
> = {
  Pyronix: [
    "/images/pokemon/idle/pyronix.gif",
    "/images/pokemon/idle/cindervolt.gif",
    "/images/pokemon/idle/solpyrax.gif",
  ],
  Aquavex: [
    "/images/pokemon/idle/aquavex.gif",
    "/images/pokemon/idle/rivucrest.gif",
    "/images/pokemon/idle/tiderion.gif",
  ],
  Thornyx: [
    "/images/pokemon/idle/thornyx.gif",
    "/images/pokemon/idle/briarthorn.gif",
    "/images/pokemon/idle/verdantyr.gif",
  ],
};

const evolutionGifs: Record<
  "Pyronix" | "Aquavex" | "Thornyx",
  readonly [string, string]
> = {
  Pyronix: [
    "/images/pokemon/evolution/pyronix-to-cindervolt-evolution.gif",
    "/images/pokemon/evolution/cindervolt-to-solpyrax-evolution.gif",
  ],
  Aquavex: [
    "/images/pokemon/evolution/aquavex-to-rivucrest-evolution.gif",
    "/images/pokemon/evolution/rivucrest-to-tiderion-evolution.gif",
  ],
  Thornyx: [
    "/images/pokemon/evolution/thornyx-to-briarthorn-evolution.gif",
    "/images/pokemon/evolution/briarthorn-to-verdantyr-evolution.gif",
  ],
};

export default function ProgressCelebration({ celebration, onClose }: Props) {
  if (!celebration) return null;

  const stages = POKEMON_EVOLUTION[celebration.pokemonName].stages;

  const currentPokemon = stages.find(
    (stage) => stage.stage === celebration.evolutionStage,
  );

  const previousPokemon = stages.find(
    (stage) => stage.stage === celebration.previousEvolutionStage,
  );

  if (!currentPokemon) return null;

  const isEvolution = celebration.kind === "evolution";

  const currentStageIndex = celebration.evolutionStage - 1;

  const pokemonImage =
    idleGifs[celebration.pokemonName][currentStageIndex as 0 | 1 | 2];

  const transitionIndex =
    celebration.evolutionStage === celebration.previousEvolutionStage + 1
      ? celebration.previousEvolutionStage - 1
      : -1;

  const evolutionGif =
    isEvolution && transitionIndex >= 0 && transitionIndex <= 1
      ? evolutionGifs[celebration.pokemonName][transitionIndex as 0 | 1]
      : null;

  const celebrationImage = evolutionGif ?? pokemonImage;

  return (
    <div
      className="progress-celebration-backdrop fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="progress-celebration-title"
        className="progress-celebration-card relative w-full max-w-md overflow-hidden rounded-3xl border border-[#D6A84B]/30 bg-[#111113] p-7 text-center shadow-[0_25px_100px_rgba(0,0,0,0.65)] sm:p-9"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-[#D6A84B]/10 blur-3xl"
        />

        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D6A84B]">
            {isEvolution ? "Evolution unlocked" : "Progression achieved"}
          </p>

          <h2
            id="progress-celebration-title"
            className="mt-3 text-3xl font-black tracking-tight text-[#F5F2E9] sm:text-4xl"
          >
            {isEvolution ? "EVOLUTION!" : "LEVEL UP!"}
          </h2>

          <div className="progress-celebration-pokemon relative mx-auto mt-5 flex h-52 w-52 items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-5 rounded-full bg-[#D6A84B]/10 blur-2xl"
            />

            <picture className="relative h-48 w-48">
              <source
                media="(prefers-reduced-motion: reduce)"
                srcSet={`/images/pokemon/${currentPokemon.name.toLowerCase()}.png`}
              />

              <Image
                src={celebrationImage}
                alt={
                  evolutionGif
                    ? `${previousPokemon?.name ?? celebration.pokemonName} evolving into ${currentPokemon.name}`
                    : currentPokemon.name
                }
                width={190}
                height={190}
                priority
                unoptimized
                className="relative h-48 w-48 object-contain drop-shadow-[0_12px_25px_rgba(214,168,75,0.18)]"
              />
            </picture>
          </div>

          {isEvolution ? (
            <>
              <p className="mt-2 text-sm text-white/45">
                {previousPokemon?.name ?? celebration.pokemonName}
                {" evolved into"}
              </p>

              <p className="mt-1 text-2xl font-extrabold text-[#E6BD69]">
                {currentPokemon.name}!
              </p>

              <p className="mt-3 text-sm text-white/50">
                Your companion has reached a new evolution stage.
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-2xl font-extrabold text-[#E6BD69]">
                Level {celebration.level}
              </p>

              <p className="mt-3 text-sm text-white/50">
                {currentPokemon.name} is getting stronger. Keep training!
              </p>
            </>
          )}

          <div className="mt-7 flex items-center justify-center gap-3">
            <div className="rounded-xl border border-white/10 bg-white/4 px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-white/35">
                Level
              </p>

              <p className="mt-1 text-lg font-bold text-white">
                {celebration.previousLevel}
                <span className="mx-2 text-[#D6A84B]">→</span>
                {celebration.level}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/4 px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-white/35">
                Evolution
              </p>

              <p className="mt-1 text-lg font-bold text-white">
                {celebration.previousEvolutionStage}
                <span className="mx-2 text-[#D6A84B]">→</span>
                {celebration.evolutionStage}
              </p>
            </div>
          </div>

          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="mt-8 w-full rounded-xl bg-[#D6A84B] px-5 py-3.5 text-sm font-extrabold text-[#17130B] transition hover:bg-[#E6BD69]"
          >
            Continue training
          </button>
        </div>
      </section>
    </div>
  );
}
