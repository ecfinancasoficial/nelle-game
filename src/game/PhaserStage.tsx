import { useEffect, useRef } from "react";
import type { Bridge } from "./bridge";

export function PhaserStage({ bridge, onGame }: { bridge: Bridge; onGame: (g: { events: { emit: (n: string, ...a: unknown[]) => void } } | null) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let game: import("phaser").Game | null = null; let dead = false;
    void (async () => {
      const Phaser = (await import("phaser")).default;
      const { Phase1Scene } = await import("./scenes/Phase1Scene");
      if (dead || !ref.current) return;
      game = new Phaser.Game({
        type: Phaser.AUTO, parent: ref.current, width: 1280, height: 720, backgroundColor: "#0b1f4d",
        physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } },
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        callbacks: { preBoot: (g) => g.registry.set("bridge", bridge) },
        scene: [Phase1Scene],
      });
      onGame(game);
      if (import.meta.env.DEV) (window as unknown as Record<string, unknown>)["__game"] = game;
      ref.current.dataset["sceneReady"] = "1";
    })();
    return () => { dead = true; onGame(null); game?.destroy(true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={ref} className="absolute inset-0" />;
}
