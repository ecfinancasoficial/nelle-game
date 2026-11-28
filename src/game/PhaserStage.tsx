import { useEffect, useRef } from "react";
import type { Bridge } from "./bridge";

export function PhaserStage({
  bridge,
  chapter = 1,
  onGame,
}: {
  bridge: Bridge;
  chapter?: number;
  onGame: (g: { events: { emit: (n: string, ...a: unknown[]) => void }; scene: { start: (key: string, data?: unknown) => void; stop: (key: string) => void; getScene: (key: string) => unknown }; registry: { set: (k: string, v: unknown) => void } } | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const gameInstanceRef = useRef<import("phaser").Game | null>(null);

  useEffect(() => {
    let dead = false;
    void (async () => {
      const Phaser = (await import("phaser")).default;
      const { StoryScene } = await import("./scenes/StoryScene");
      if (dead || !ref.current) return;

      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: ref.current,
        width: 1280,
        height: 720,
        backgroundColor: "#0b1f4d",
        physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } },
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        callbacks: {
          preBoot: (g) => {
            g.registry.set("bridge", bridge);
            g.registry.set("activeChapter", chapter);
          },
        },
        scene: [StoryScene],
      });

      gameInstanceRef.current = game;
      onGame(game as unknown as Parameters<typeof onGame>[0]);

      if (import.meta.env.DEV) {
        (window as unknown as Record<string, unknown>)["__game"] = game;
      }
      ref.current.dataset["sceneReady"] = "1";
    })();

    return () => {
      dead = true;
      onGame(null);
      gameInstanceRef.current?.destroy(true);
      gameInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter]);

  return <div ref={ref} className="absolute inset-0" />;
}
