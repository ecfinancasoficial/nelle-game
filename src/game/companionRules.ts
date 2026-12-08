export type PlayableCharacter = "eduardo" | "danelle";

// Encounter chapters keep the original protagonist and destination.
export function isTogetherChapter(chapter: number): boolean {
  return chapter >= 1 && chapter <= 14 && ![1, 4, 5].includes(chapter);
}

export function canSwitchCharacter(chapter: number, blocked: boolean, riding: boolean, finishing: boolean): boolean {
  return isTogetherChapter(chapter) && !blocked && !riding && !finishing;
}

export function atTogetherDestination(player: { x: number; y: number }, endX: number): boolean {
  return Math.abs(player.x - endX) < 120 && player.y > 480 && player.y < 650;
}

export function otherCharacter(character: PlayableCharacter): PlayableCharacter {
  return character === "eduardo" ? "danelle" : "eduardo";
}