"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";

import { POKEMON_EVOLUTION } from "@/lib/progression/config";
import type { ProgressCelebrationData } from "@/hooks/useProgressCelebration";

type Props = {
  celebration: ProgressCelebrationData | null;
  onClose: () => void;
};

const idleImages: Record<
  "Pyronix" | "Aquavex" | "Thornyx",
  readonly [string, string, string]
> = {
  Pyronix: [
    "/images/pokemon/idle/pyronix.webp",
    "/images/pokemon/idle/cindervolt.webp",
    "/images/pokemon/idle/solpyrax.webp",
  ],
  Aquavex: [
    "/images/pokemon/idle/aquavex.webp",
    "/images/pokemon/idle/rivucrest.webp",
    "/images/pokemon/idle/tiderion.webp",
  ],
  Thornyx: [
    "/images/pokemon/idle/thornyx.webp",
    "/images/pokemon/idle/briarthorn.webp",
    "/images/pokemon/idle/verdantyr.webp",
  ],
};

const evolutionImages: Record<
  "Pyronix" | "Aquavex" | "Thornyx",
  readonly [string, string]
> = {
  Pyronix: [
    "/images/pokemon/evolution/pyronix-to-cindervolt-evolution.webp",
    "/images/pokemon/evolution/cindervolt-to-solpyrax-evolution.webp",
  ],
  Aquavex: [
    "/images/pokemon/evolution/aquavex-to-rivucrest-evolution.webp",
    "/images/pokemon/evolution/rivucrest-to-tiderion-evolution.webp",
  ],
  Thornyx: [
    "/images/pokemon/evolution/thornyx-to-briarthorn-evolution.webp",
    "/images/pokemon/evolution/briarthorn-to-verdantyr-evolution.webp",
  ],
};

export default function ProgressCelebration({ celebration, onClose }: Props) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!celebration) return;

    const previouslyFocusedElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = document.querySelectorAll<HTMLElement>(
        ".progress-celebration-card button:not([disabled]), .progress-celebration-card [href], .progress-celebration-card input:not([disabled]), .progress-celebration-card select:not([disabled]), .progress-celebration-card textarea:not([disabled]), .progress-celebration-card [tabindex]:not([tabindex='-1'])",
      );

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        event.preventDefault();
        return;
      }

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      if (previouslyFocusedElement?.isConnected) {
        previouslyFocusedElement.focus();
      }
    };
  }, [celebration, onClose]);

  if (!celebration) return null;

  if (
    !Number.isInteger(celebration.evolutionStage) ||
    celebration.evolutionStage < 1 ||
    celebration.evolutionStage > 3 ||
    !Number.isInteger(celebration.previousEvolutionStage) ||
    celebration.previousEvolutionStage < 1 ||
    celebration.previousEvolutionStage > 3
  ) {
    return null;
  }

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
    idleImages[celebration.pokemonName][currentStageIndex as 0 | 1 | 2];

  const transitionIndex =
    celebration.evolutionStage === celebration.previousEvolutionStage + 1
      ? celebration.previousEvolutionStage - 1
      : -1;

  const evolutionImage =
    isEvolution && transitionIndex >= 0 && transitionIndex <= 1
      ? evolutionImages[celebration.pokemonName][transitionIndex as 0 | 1]
      : null;

  const celebrationImage = evolutionImage ?? pokemonImage;

  return createPortal(
    <div
      className="progress-celebration-backdrop fixed inset-0 z-9999 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="progress-celebration-title"
        aria-describedby="progress-celebration-description"
        className="progress-celebration-card relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-[#D6A84B]/30 bg-[#111113] p-7 text-center shadow-[0_25px_100px_rgba(0,0,0,0.65)] sm:p-9"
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
                srcSet={`/images/pokemon/${currentPokemon.name.toLowerCase()}.webp`}
              />

              <Image
                src={celebrationImage}
                alt={
                  evolutionImage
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

              <p
                id="progress-celebration-description"
                className="mt-3 text-sm text-white/50"
              >
                Your companion has reached a new evolution stage.
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-2xl font-extrabold text-[#E6BD69]">
                Level {celebration.level}
              </p>

              <p
                id="progress-celebration-description"
                className="mt-3 text-sm text-white/50"
              >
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
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="mt-8 w-full rounded-xl bg-[#D6A84B] px-5 py-3.5 text-sm font-extrabold text-[#17130B] transition hover:bg-[#E6BD69]"
          >
            Continue training
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
