import type { Save } from "./save";

export type SecretTaps = { count: number; lastTap: number };
export const SECRET_TAP_COUNT = 5;
export const SECRET_TAP_GAP = 1500;

export function registerSecretTap(previous: SecretTaps, now: number): SecretTaps {
  return {
    count: now - previous.lastTap <= SECRET_TAP_GAP ? previous.count + 1 : 1,
    lastTap: now,
  };
}

export function unlockAllChapters(save: Save): Save {
  return { ...save, allChaptersUnlocked: true };
}

export function canPlayChapter(save: Save, chapter: number): boolean {
  return chapter >= 1 && chapter <= 14 && (save.allChaptersUnlocked || chapter <= save.unlocked);
}