import {
  albumMemories,
  chapterDialogsData,
  chapters,
  names,
  type Chapter,
  type ChapterDialogs,
  type Memory,
} from "./content";

export type FamilyCustomizations = {
  names?: Partial<typeof names>;
  chapters?: Record<number, { title?: string; subtitle?: string; objective?: string }>;
  memories?: Record<string, { title?: string; subtitle?: string; text?: string }>;
};

const CUSTOM_KEY = "nossa-historia-custom-v1";

export function loadCustomizations(): FamilyCustomizations {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as FamilyCustomizations;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCustomizations(custom: FamilyCustomizations): void {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom));
  } catch {
    /* ignore */
  }
}

export function resetCustomizations(): void {
  try {
    localStorage.removeItem(CUSTOM_KEY);
  } catch {
    /* ignore */
  }
}

export function getEffectiveNames(custom = loadCustomizations()): typeof names {
  return {
    ...names,
    ...(custom.names || {}),
  };
}

export function getEffectiveChapters(custom = loadCustomizations()): Chapter[] {
  const overrides = custom.chapters || {};
  return chapters.map((chap) => {
    const patch = overrides[chap.n];
    if (!patch) return chap;
    return {
      ...chap,
      title: patch.title?.trim() || chap.title,
      subtitle: patch.subtitle?.trim() || chap.subtitle,
      objective: patch.objective?.trim() || chap.objective,
    };
  });
}

export function getEffectiveAlbumMemories(custom = loadCustomizations()): Memory[] {
  const overrides = custom.memories || {};
  return albumMemories.map((mem) => {
    const patch = overrides[mem.id];
    if (!patch) return mem;
    return {
      ...mem,
      title: patch.title?.trim() || mem.title,
      subtitle: patch.subtitle?.trim() || mem.subtitle,
      text: patch.text?.trim() || mem.text,
    };
  });
}

export function getEffectiveDialogs(chapterNum: number, custom = loadCustomizations()): ChapterDialogs | undefined {
  const base = chapterDialogsData[chapterNum];
  if (!base) return undefined;
  const n = getEffectiveNames(custom);
  const mapSpeaker = (who: string) => {
    if (who === names.hero) return n.hero;
    if (who === names.heroine) return n.heroine;
    if (who === names.cousin) return n.cousin;
    if (who === names.twin1) return n.twin1;
    if (who === names.twin2) return n.twin2;
    if (who === names.youngest) return n.youngest;
    return who;
  };
  const remap = (lines: { who: string; text: string }[]) =>
    lines.map((line) => ({ who: mapSpeaker(line.who), text: line.text }));

  const out: ChapterDialogs = {
    intro: remap(base.intro),
    final: remap(base.final),
  };
  if (base.mid) out.mid = remap(base.mid);
  return out;
}
