import type { PlayableCharacter } from "./companionRules";

export type Line = { who: string; text: string };

export type CollectItem = {
  id: string;
  emoji: string;
  title: string;
  desc: string;
};

export type HudProgressItem = {
  x: number;
  collected: boolean;
  emoji: string;
};

export type GameEvent =
  | {
      type: "hud";
      collected: number;
      total: number;
      hearts: number;
      heartsTotal: number;
      score: number;
      objective?: string;
      targetX?: number;
      playerX?: number;
      endX?: number;
      worldWidth?: number;
      progressItems?: HudProgressItem[];
      specialTarget?: { x: number; emoji: string; label: string } | null;
      hint?: string | undefined;
      character?: PlayableCharacter;
      canSwitch?: boolean;
    }
  | { type: "collect"; item: CollectItem }
  | { type: "dialog"; id: string; lines: Line[] }
  | { type: "phone_minigame" }
  | { type: "incomplete_prompt"; missingItems: number; needMariana: boolean }
  | { type: "ride_photo"; image: string }
  | { type: "sfx"; name: "jump" | "collect" | "heart" | "success" | "land" | "snap" | "firework" | "rock" | "chime" | "blip" }
  | {
      type: "complete";
      chapter?: number;
      collected?: number;
      total?: number;
      hearts: number;
      heartsTotal: number;
      score: number;
      breakdown?: {
        collectibles: number;
        hearts: number;
        interactions: number;
        completion: number;
      };
    };

export type Bridge = {
  input: { left: boolean; right: boolean; jump: boolean; act: boolean; run: boolean };
  emit: (e: GameEvent) => void;
  blocked: () => boolean;
  activeChapter?: number;
};
