// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";
import gameIcon from "./src/assets/nossa-historia-192.png.asset.json";
import largeIcon from "./src/assets/nossa-historia-512.png.asset.json";
import appleIcon from "./src/assets/nossa-historia-apple.png.asset.json";

export default defineConfig({
  vite: {
    plugins: [VitePWA({
      strategies: "generateSW",
      outDir: "dist/client",
      filename: "sw.js",
      manifest: false,
      injectRegister: null,
      registerType: "autoUpdate",
      devOptions: { enabled: false },
      workbox: {
        globPatterns: ["**/*.{js,css,woff,woff2,png,webmanifest}"],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        additionalManifestEntries: [gameIcon, largeIcon, appleIcon].map((icon) => ({
          url: icon.url, revision: icon.asset_id,
        })),
        runtimeCaching: [
          {
            urlPattern: ({ request, url }) => request.mode === "navigate" &&
              url.origin === self.location.origin && !/^\/~oauth(?:\/|$)/.test(url.pathname),
            handler: "NetworkFirst",
            options: { networkTimeoutSeconds: 3, cacheableResponse: { statuses: [200] } },
          },
          {
            urlPattern: ({ url }) => url.origin === self.location.origin &&
              /^\/assets\/.+[-.][\w-]{8,}\.(?:js|css|woff2?|png)$/.test(url.pathname),
            handler: "CacheFirst",
            options: { cacheName: "game-hashed-assets", cacheableResponse: { statuses: [200] } },
          },
          {
            urlPattern: ({ url }) => ["fonts.googleapis.com", "fonts.gstatic.com"].includes(url.hostname),
            handler: "StaleWhileRevalidate",
            options: { cacheName: "game-fonts", cacheableResponse: { statuses: [0, 200] } },
          },
        ],
      },
    })],
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
