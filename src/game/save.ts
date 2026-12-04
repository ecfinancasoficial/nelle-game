export type Save = {
  started: boolean; unlocked: number; score: number;
  memories: string[]; medals: string[]; volume: number; muted: boolean;
  ridePhoto?: string;
  allChaptersUnlocked: boolean;
};
const KEY = "nossa-historia-save-v1";
export const defaultSave = (): Save => ({ started: false, unlocked: 1, score: 0, memories: [], medals: [], volume: 0.7, muted: false, allChaptersUnlocked: false });
export function loadSave(): Save {
  try { const r = localStorage.getItem(KEY); return r ? { ...defaultSave(), ...JSON.parse(r) } : defaultSave(); }
  catch { return defaultSave(); }
}
export function writeSave(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } }
export function addUnique(list: string[], id: string) { return list.includes(id) ? list : [...list, id]; }
