<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Game architecture
- Character switching uses browser-safe `companionRules.ts`; actor identities stay fixed while `player` denotes the controlled actor, and together chapters finish at a fixed destination so following cannot trigger an early ending.
- Procedural 2.5D rendering lives in `scenes/depth.ts` and resolves global CSS scene tokens once; baked shading, parallax and bevels add depth without changing physics or requiring a 3D engine.
- Story text lives only in `src/game/content.ts`; scenes read from it so a future admin area can edit content without touching game code.
- Phaser is dynamically imported in `PhaserStage` (route is `ssr:false`); scenes talk to React only via the `Bridge` events, React owns menus/dialog/save.
- Use Phaser ease names like "Sine.easeInOut" ("Sine.inOut" throws at runtime).
- Dev-only `window.__game` exposes the Phaser game for scripted checks.
- Offline support uses vite-plugin-pwa generateSW in dist/client and only src/lib/offline.ts registers it after hydration; policy guards unregister the app worker in development/preview/frames and with ?sw=off, so previews stay fresh. Keep the installed manifest's start_url unchanged.
- Precache all game chunks and pointer-backed icons; use NetworkFirst HTML without an index.html fallback and warm the start page after activation, because TanStack Start serves SSR HTML and Phaser loads dynamically.
- App icons use CDN asset pointers in the manifest, install dialog, and Apple head link; keep only the small favicon in public so media stays externalized and browser icon discovery works.
- Home share-image metadata derives its absolute public URL from a CDN asset pointer; this keeps both social tags aligned with the stored image.
- Environment interactions live in `scenes/interactions.ts` with browser-safe rules in `interactionRules.ts`; rides suspend and restore actors' physics, and rewards are granted once per scene to prevent repeat farming.
- Secret chapter access is a separate save flag governed by browser-safe `secretUnlock.ts` rules; never change earned progress, memories or medals when unlocking access.
- Ambient effects live in `scenes/weather.ts` as bounded camera-local emitters using scene palette tokens; pause with dialogs, respect reduced motion, and never change rewards or physics.
- Personal album photos use browser IndexedDB blobs through `albumPhotos.ts`, separately from the game save, so offline photos do not consume localStorage quota or change earned progress; upload controls never send photos to a service.
