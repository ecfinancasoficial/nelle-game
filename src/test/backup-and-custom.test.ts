import { describe, expect, it } from "vitest";
import { defaultSave, exportBackupJson, normalizeSave, parseBackupJson } from "../game/save";
import {
  getEffectiveAlbumMemories,
  getEffectiveChapters,
  getEffectiveDialogs,
  getEffectiveNames,
} from "../game/customContent";

describe("backup and family customization", () => {
  it("exports and parses backup JSON preserving progress and separate audio volumes", () => {
    const save = {
      ...defaultSave(),
      started: true,
      unlocked: 10,
      score: 1450,
      musicVolume: 0.4,
      sfxVolume: 0.9,
      allChaptersUnlocked: true,
    };
    const raw = exportBackupJson(save, { names: { hero: "Edu" } });
    const parsed = parseBackupJson(raw);
    expect(parsed.save.unlocked).toBe(10);
    expect(parsed.save.musicVolume).toBe(0.4);
    expect(parsed.save.sfxVolume).toBe(0.9);
    expect(parsed.save.allChaptersUnlocked).toBe(true);
    expect(parsed.customizations).toEqual({ names: { hero: "Edu" } });
  });

  it("normalizes legacy saves without separate music/sfx volume fields", () => {
    const normalized = normalizeSave({ started: true, volume: 0.55 });
    expect(normalized.musicVolume).toBe(0.55);
    expect(normalized.sfxVolume).toBe(0.55);
  });

  it("rejects unrelated JSON files when importing a backup", () => {
    expect(() => parseBackupJson(JSON.stringify({ app: "other" }))).toThrow("Arquivo de backup inválido");
  });

  it("applies custom names, chapter titles, and memory text while falling back to defaults", () => {
    const custom = {
      names: { hero: "Edu" },
      chapters: { 1: { title: "Nossa Festa" } },
      memories: { "m1-festa": { text: "Texto personalizado" } },
    };
    expect(getEffectiveNames(custom).hero).toBe("Edu");
    expect(getEffectiveNames(custom).heroine).toBe("Danelle");
    expect(getEffectiveChapters(custom)[0]?.title).toBe("Nossa Festa");
    expect(getEffectiveAlbumMemories(custom)[0]?.text).toBe("Texto personalizado");
    expect(getEffectiveDialogs(1, custom)?.intro.some((line) => line.who === "Edu")).toBe(true);
  });
});
