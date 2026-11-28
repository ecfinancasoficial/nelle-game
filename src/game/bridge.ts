export type Line = { who: string; text: string };

export type GameEvent =
  | { type: "hud"; collected: number; total: number; hearts: number; heartsTotal: number; score: number; objective?: string }
  | { type: "collect"; id: string }
  | { type: "dialog"; id: string; lines: Line[] }
  | { type: "sfx"; name: "jump" | "collect" | "heart" | "success" | "land" | "snap" | "firework" | "rock" | "chime" }
  | { type: "complete"; chapter?: number; hearts: number; heartsTotal: number; score: number };

export type Bridge = {
  input: { left: boolean; right: boolean; jump: boolean; act: boolean; run: boolean };
  emit: (e: GameEvent) => void;
  blocked: () => boolean;
  activeChapter?: number;
};
