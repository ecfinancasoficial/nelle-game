import { describe, expect, it } from "vitest";
import { canInteract, rewardOnce, COASTER_BONUS } from "../game/interactionRules";
import { chapters, environmentInteractions } from "../game/content";
describe("environment interaction rules", () => {
  it("covers all 14 chapters including the existing water slide and phone", () => {
    expect(chapters).toHaveLength(14);
    for (const chapter of chapters) expect(!!environmentInteractions[chapter.n] || [3, 4].includes(chapter.n)).toBe(true);
  });
  it("requires the player to reach the object and forbids boarding during a ride", () => {
    expect(canInteract({ x: 560, y: 600 }, { x: 560, y: 600 })).toBe(true);
    expect(canInteract({ x: 140, y: 600 }, { x: 560, y: 600 })).toBe(false);
    expect(canInteract({ x: 560, y: 300 }, { x: 560, y: 600 })).toBe(false);
    expect(canInteract({ x: 560, y: 600 }, { x: 560, y: 600 }, true)).toBe(false);
  });
  it("awards 200 points for the first coaster ride but not repeated rides", () => {
    const completed = new Set<string>();
    expect(rewardOnce(completed, "coaster", COASTER_BONUS)).toBe(200);
    expect(rewardOnce(completed, "coaster", COASTER_BONUS)).toBe(0);
  });
});
