import { indexedDB } from "fake-indexeddb";
import { Blob as NodeBlob } from "node:buffer";
import { beforeAll, describe, expect, it } from "vitest";
import { prepareAlbumPhoto, readAlbumPhoto, removeAlbumPhoto, saveAlbumPhoto } from "../game/albumPhotos";
import { defaultSave, loadSave, writeSave } from "../game/save";

beforeAll(() => {
  Object.defineProperty(globalThis, "indexedDB", { value: indexedDB, configurable: true });
  // fake-indexeddb clones with Node's structuredClone, not jsdom's Blob implementation.
  Object.defineProperty(globalThis, "Blob", { value: NodeBlob, configurable: true });
});

describe("personal album photos", () => {
  it("saves a photo and replaces it for the same memory without changing game progress", async () => {
    const save = { ...defaultSave(), score: 275, unlocked: 3, memories: ["earned"], medals: ["medal"] };
    writeSave(save);
    await saveAlbumPhoto("test-memory", new Blob(["first"], { type: "image/jpeg" }));
    expect((await readAlbumPhoto("test-memory"))?.size).toBe(5);
    await saveAlbumPhoto("test-memory", new Blob(["replacement"], { type: "image/jpeg" }));
    const persisted = await readAlbumPhoto("test-memory");
    expect(persisted?.size).toBe(11);
    expect(persisted?.type).toBe("image/jpeg");
    expect(loadSave()).toEqual(save);
    await removeAlbumPhoto("test-memory");
    localStorage.clear();
  });

  it("removes only the selected memory photo", async () => {
    await saveAlbumPhoto("one", new Blob(["one"]));
    await saveAlbumPhoto("two", new Blob(["two"]));
    await removeAlbumPhoto("one");
    expect(await readAlbumPhoto("one")).toBeNull();
    expect((await readAlbumPhoto("two"))?.size).toBe(3);
    await removeAlbumPhoto("two");
  });

  it("rejects non-image files before attempting to decode them", async () => {
    await expect(prepareAlbumPhoto(new File(["not an image"], "file.txt", { type: "text/plain" }))).rejects.toThrow("Escolha uma foto JPG, PNG ou WebP");
  });
});