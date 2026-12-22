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
  musicVolume: number;
  sfxVolume: number;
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
  musicVolume: 0.7,
  sfxVolume: 0.7,
  muted: false,
  allChaptersUnlocked: false,
});

export function normalizeSave(parsed: Partial<Save> | null | undefined): Save {
  const base = defaultSave();
  if (!parsed || typeof parsed !== "object") return base;
  const legacyVol = typeof parsed.volume === "number" ? parsed.volume : base.volume;
  return {
    ...base,
    ...parsed,
    volume: legacyVol,
    musicVolume: typeof parsed.musicVolume === "number" ? parsed.musicVolume : legacyVol,
    sfxVolume: typeof parsed.sfxVolume === "number" ? parsed.sfxVolume : legacyVol,
    memories: Array.isArray(parsed.memories) ? parsed.memories : [],
    medals: Array.isArray(parsed.medals) ? parsed.medals : [],
    chapterStats: parsed.chapterStats && typeof parsed.chapterStats === "object" ? parsed.chapterStats : {},
    allChaptersUnlocked: Boolean(parsed.allChaptersUnlocked),
  };
}

export function loadSave(): Save {
  try {
    const r = localStorage.getItem(KEY);
    if (!r) return defaultSave();
    return normalizeSave(JSON.parse(r) as Partial<Save>);
  } catch {
    return defaultSave();
  }
}

export function exportBackupJson(save: Save, customizations?: unknown): string {
  return JSON.stringify(
    {
      app: "nossa-historia",
      version: 1,
      exportedAt: new Date().toISOString(),
      save,
      customizations: customizations ?? null,
    },
    null,
    2
  );
}

export function parseBackupJson(raw: string): { save: Save; customizations?: Record<string, unknown> | null } {
  const parsed = JSON.parse(raw) as { app?: string; save?: Partial<Save>; customizations?: Record<string, unknown> | null };
  if (!parsed || typeof parsed !== "object" || parsed.app !== "nossa-historia" || !parsed.save) {
    throw new Error("Arquivo de backup inválido. Escolha um arquivo exportado pelo Nossa História.");
  }
  return {
    save: normalizeSave(parsed.save),
    customizations: parsed.customizations ?? null,
  };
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
