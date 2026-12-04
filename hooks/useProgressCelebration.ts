"use client";

import { useCallback, useState } from "react";

import type { PokemonName } from "@/lib/progression/config";

export type ProgressCelebrationData = {
  kind: "level-up" | "evolution";
  pokemonName: PokemonName;
  previousLevel: number;
  level: number;
  previousEvolutionStage: number;
  evolutionStage: number;
};

type ProgressionRewardPayload = {
  awarded?: boolean;
  correct?: boolean;
  success?: boolean;
  alreadyClaimed?: boolean;
  alreadyCompleted?: boolean;
  alreadyAwarded?: boolean;
  xpAwarded?: number;
  pokemonName?: string | null;
  previousLevel?: number;
  previousEvolutionStage?: number;
  level?: number;
  evolutionStage?: number;
};

function isPokemonName(value: unknown): value is PokemonName {
  return value === "Pyronix" || value === "Aquavex" || value === "Thornyx";
}

function isValidNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function useProgressCelebration() {
  const [celebration, setCelebration] =
    useState<ProgressCelebrationData | null>(null);

  const showProgressCelebration = useCallback(
    (payload: ProgressionRewardPayload | null | undefined) => {
      if (!payload) return;

      const isNewReward =
        payload.awarded === true ||
        (payload.success === true && payload.alreadyClaimed === false) ||
        (payload.success === true && payload.alreadyCompleted === false) ||
        (payload.correct === true && payload.alreadyCompleted === false);

      if (
        !isNewReward ||
        payload.alreadyClaimed === true ||
        payload.alreadyAwarded === true ||
        payload.alreadyCompleted === true ||
        !isValidNumber(payload.xpAwarded) ||
        payload.xpAwarded <= 0 ||
        !isPokemonName(payload.pokemonName) ||
        !isValidNumber(payload.previousLevel) ||
        !isValidNumber(payload.previousEvolutionStage) ||
        !isValidNumber(payload.level) ||
        !isValidNumber(payload.evolutionStage) ||
        !Number.isInteger(payload.previousLevel) ||
        !Number.isInteger(payload.previousEvolutionStage) ||
        !Number.isInteger(payload.level) ||
        !Number.isInteger(payload.evolutionStage) ||
        payload.previousLevel < 1 ||
        payload.level < payload.previousLevel ||
        payload.previousEvolutionStage < 1 ||
        payload.previousEvolutionStage > 3 ||
        payload.evolutionStage < payload.previousEvolutionStage ||
        payload.evolutionStage > 3
      ) {
        return;
      }

      const evolved = payload.evolutionStage > payload.previousEvolutionStage;

      const levelledUp = payload.level > payload.previousLevel;

      if (!evolved && !levelledUp) return;

      setCelebration({
        kind: evolved ? "evolution" : "level-up",
        pokemonName: payload.pokemonName,
        previousLevel: payload.previousLevel,
        previousEvolutionStage: payload.previousEvolutionStage,
        level: payload.level,
        evolutionStage: payload.evolutionStage,
      });
    },
    [],
  );

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  return {
    celebration,
    showProgressCelebration,
    dismissCelebration,
  };
}
