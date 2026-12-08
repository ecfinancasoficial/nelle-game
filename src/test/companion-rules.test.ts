import { describe, expect, it } from "vitest";
import { atTogetherDestination, canSwitchCharacter, isTogetherChapter, otherCharacter } from "../game/companionRules";

describe("alternância do casal", () => {
  it("preserva os encontros nos capítulos 1, 4 e 5", () => {
    for (const chapter of [1, 4, 5]) expect(isTogetherChapter(chapter)).toBe(false);
  });
  it("permite caminhada conjunta nos capítulos 2, 3 e 6 a 14", () => {
    for (const chapter of [2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14]) expect(isTogetherChapter(chapter)).toBe(true);
    expect(isTogetherChapter(15)).toBe(false);
  });
  it("alterna Eduardo e Danelle nos dois sentidos", () => {
    expect(otherCharacter("eduardo")).toBe("danelle");
    expect(otherCharacter("danelle")).toBe("eduardo");
  });
  it("bloqueia trocas em diálogos, passeios e finalizações", () => {
    expect(canSwitchCharacter(10, false, false, false)).toBe(true);
    expect(canSwitchCharacter(10, true, false, false)).toBe(false);
    expect(canSwitchCharacter(10, false, true, false)).toBe(false);
    expect(canSwitchCharacter(10, false, false, true)).toBe(false);
    expect(canSwitchCharacter(1, false, false, false)).toBe(false);
  });
  it("conclui no destino fixo, não junto do parceiro no início", () => {
    expect(atTogetherDestination({ x: 140, y: 590 }, 3300)).toBe(false);
    expect(atTogetherDestination({ x: 3290, y: 590 }, 3300)).toBe(true);
    expect(atTogetherDestination({ x: 3290, y: 300 }, 3300)).toBe(false);
  });
});