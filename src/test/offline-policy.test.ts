import { describe, expect, it } from "vitest";
import { isGameWorker, shouldDisableOffline } from "../lib/offline-policy";

const published = { production: true, framed: false, hostname: "nellegame.lovable.app", search: "" };

describe("offline safety", () => {
  it("enables offline for the installed published game and custom domains", () => {
    expect(shouldDisableOffline(published)).toBe(false);
    expect(shouldDisableOffline({ ...published, hostname: "preview-v2--shop.example.com" })).toBe(false);
  });
  it("never registers in development, frames, or Lovable previews", () => {
    expect(shouldDisableOffline({ ...published, production: false })).toBe(true);
    expect(shouldDisableOffline({ ...published, framed: true })).toBe(true);
    for (const hostname of [
      "id-preview--1af38259-2ba1-4a93-b833-e2afe4e1142c.lovable.app",
      "PREVIEW-2--game.gpt-eng.com", "preview--game.gptengineer.run",
      "project--1af38259-2ba1-4a93-b833-e2afe4e1142c-dev.lovable.app",
      "lovableproject.com", "game.lovableproject.com", "lovableproject-dev.com",
      "game.lovableproject-dev.com", "beta.lovable.dev", "game.beta.lovable.dev",
    ]) expect(shouldDisableOffline({ ...published, hostname })).toBe(true);
  });
  it("supports the explicit offline kill switch", () => {
    expect(shouldDisableOffline({ ...published, search: "?sw=off" })).toBe(true);
    expect(shouldDisableOffline({ ...published, search: "?sw=on" })).toBe(false);
  });
  it("unregisters only the same-origin app worker, never messaging workers", () => {
    expect(isGameWorker("https://nellegame.lovable.app/sw.js", "https://nellegame.lovable.app")).toBe(true);
    expect(isGameWorker("https://nellegame.lovable.app/firebase-messaging-sw.js", "https://nellegame.lovable.app")).toBe(false);
    expect(isGameWorker("https://example.com/sw.js", "https://nellegame.lovable.app")).toBe(false);
  });
});