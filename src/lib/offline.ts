import { isGameWorker, shouldDisableOffline } from "./offline-policy";

/** The only app-shell service-worker registrar. Invoke after hydration. */
export async function registerGameOffline(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  if (shouldDisableOffline({
    production: import.meta.env.PROD,
    framed: window.self !== window.top,
    hostname: window.location.hostname,
    search: window.location.search,
  })) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.filter((registration) => {
      const worker = registration.active ?? registration.waiting ?? registration.installing;
      return worker ? isGameWorker(worker.scriptURL, window.location.origin) : false;
    }).map((registration) => registration.unregister()));
    return;
  }

  await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  const registration = await navigator.serviceWorker.ready;
  // SSR has no index.html. Warm the NetworkFirst navigation cache on first use,
  // including the installed app's unchanged start_url, before going offline.
  try {
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    for (const path of new Set(["/", window.location.pathname])) {
      if (await cache.match(path)) continue;
      const response = await fetch(path, { credentials: "same-origin", cache: "reload" });
      if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
        await cache.put(path, response);
      }
    }
  } catch {
    // A failed warm-up must not interrupt gameplay; online navigations retry.
  }
}