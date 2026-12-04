export type ChapterProgress = {
  collected: number;
  total: number;
  hearts: number;
  heartsTotal: number;
  bestScore: number;
};

export type Save = {
  started: boolean;
  unlocked: number;
  score: number;
  memories: string[];
  medals: string[];
  chapterStats: Record<number, ChapterProgress>;
  volume: number;
  muted: boolean;
  ridePhoto?: string;
  allChaptersUnlocked: boolean;
};

const KEY = "nossa-historia-save-v1";

export const defaultSave = (): Save => ({
  started: false,
  unlocked: 1,
  score: 0,
  memories: [],
  medals: [],
  chapterStats: {},
  volume: 0.7,
  muted: false,
  allChaptersUnlocked: false,
});
export function loadSave(): Save {
  try {
    const r = localStorage.getItem(KEY);
    if (!r) return defaultSave();
    const parsed = JSON.parse(r) as Partial<Save>;
    return {
      ...defaultSave(),
      ...parsed,
      memories: Array.isArray(parsed.memories) ? parsed.memories : [],
      medals: Array.isArray(parsed.medals) ? parsed.medals : [],
      chapterStats: parsed.chapterStats && typeof parsed.chapterStats === "object" ? parsed.chapterStats : {},
    };
  } catch {
    return defaultSave();
  }
}

export function writeSave(s: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function addUnique(list: string[], id: string) {
  return list.includes(id) ? list : [...list, id];
}
