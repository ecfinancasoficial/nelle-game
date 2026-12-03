export type Line = { who: string; text: string };

export type CollectItem = {
  id: string;
  emoji: string;
  title: string;
  desc: string;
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
    }
  | { type: "collect"; item: CollectItem }
  | { type: "dialog"; id: string; lines: Line[] }
  | { type: "phone_minigame" }
  | { type: "ride_photo"; image: string }
  | { type: "sfx"; name: "jump" | "collect" | "heart" | "success" | "land" | "snap" | "firework" | "rock" | "chime" }
  | { type: "complete"; chapter?: number; hearts: number; heartsTotal: number; score: number };

export type Bridge = {
  input: { left: boolean; right: boolean; jump: boolean; act: boolean; run: boolean };
  emit: (e: GameEvent) => void;
  blocked: () => boolean;
  activeChapter?: number;
};
