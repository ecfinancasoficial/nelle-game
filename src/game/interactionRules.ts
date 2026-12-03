export const INTERACTION_RADIUS = 110;
export const COASTER_BONUS = 200;
export const ENVIRONMENT_BONUS = 75;
export function canInteract(player: { x: number; y: number }, target: { x: number; y: number }, busy = false) {
  return !busy && Math.abs(player.x - target.x) <= INTERACTION_RADIUS && Math.abs(player.y - target.y) <= 100;
}
export function rewardOnce(completed: Set<string>, id: string, bonus: number) {
  if (completed.has(id)) return 0;
  completed.add(id);
  return bonus;
}
