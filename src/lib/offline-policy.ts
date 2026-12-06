/** Shared, browser-safe policy; published custom domains remain eligible. */
export function shouldDisableOffline({ production, framed, hostname, search }: {
  production: boolean;
  framed: boolean;
  hostname: string;
  search: string;
}): boolean {
  const host = hostname.toLowerCase();
  const lovableDomain = /\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host);
  const label = host.split(".")[0] ?? "";
  return !production || framed || new URLSearchParams(search).get("sw") === "off" ||
    (lovableDomain && /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label)) ||
    (lovableDomain && /^project--.+-dev$/.test(label)) ||
    /(^|\.)(lovableproject\.com|lovableproject-dev\.com|beta\.lovable\.dev)$/.test(host);
}

export function isGameWorker(scriptURL: string, origin: string): boolean {
  const url = new URL(scriptURL);
  return url.origin === origin && url.pathname === "/sw.js";
}