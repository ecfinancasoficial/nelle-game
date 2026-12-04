import { describe, expect, it } from "vitest";
import { defaultSave, loadSave, writeSave } from "../game/save";
import { canPlayChapter, registerSecretTap, SECRET_TAP_COUNT, unlockAllChapters } from "../game/secretUnlock";

describe("secret chapter unlock", () => {
  it("requires exactly five consecutive taps", () => {
    expect(SECRET_TAP_COUNT).toBe(5);
    let taps = { count: 0, lastTap: 0 };
    for (let i = 1; i <= 4; i++) taps = registerSecretTap(taps, 10000 + i * 200);
    expect(taps.count).toBe(4);
    expect(taps.count >= SECRET_TAP_COUNT).toBe(false);
    taps = registerSecretTap(taps, 11000);
    expect(taps.count >= SECRET_TAP_COUNT).toBe(true);
  });

  it("restarts the sequence after a pause", () => {
    expect(registerSecretTap({ count: 4, lastTap: 10000 }, 11501).count).toBe(1);
  });

  it("opens all 14 chapters without granting unearned progress or rewards", () => {
    const original = { ...defaultSave(), unlocked: 3, score: 275, memories: ["memory"], medals: ["medal"] };
    const unlocked = unlockAllChapters(original);
    for (let n = 1; n <= 14; n++) expect(canPlayChapter(unlocked, n)).toBe(true);
    expect(canPlayChapter(original, 14)).toBe(false);
    expect(canPlayChapter(unlocked, 15)).toBe(false);
    expect(unlocked).toEqual({ ...original, allChaptersUnlocked: true });
  });

  it("keeps secret access after saving and reopening the game", () => {
    writeSave(unlockAllChapters(defaultSave()));
    expect(canPlayChapter(loadSave(), 14)).toBe(true);
    localStorage.clear();
  });
});