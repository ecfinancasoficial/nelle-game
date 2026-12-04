import { createFileRoute } from "@tanstack/react-router";
import { GameApp } from "@/game/GameApp";
import socialImage from "@/assets/nossa-historia-social-centered.jpg.asset.json";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Nossa História – Juntos em Todas as Fases" },
      { name: "description", content: "Um jogo de aventura sobre a história de amor de Eduardo e Danelle: amor, família, fé e coragem." },
      { property: "og:title", content: "Nossa História – Juntos em Todas as Fases" },
      { property: "og:description", content: "Jogue a história de amor de Eduardo e Danelle, fase por fase." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: `https://nellegame.lovable.app${socialImage.url}` },
      { name: "twitter:image", content: `https://nellegame.lovable.app${socialImage.url}` },
    ],
  }),
  component: GameApp,
});
