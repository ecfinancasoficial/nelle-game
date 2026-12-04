import { useEffect, useState } from "react";
import gameIcon from "../assets/nossa-historia-192.png.asset.json";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type Platform = "ios" | "android" | "desktop";

const DISMISS_KEY = "nh-install-dismissed";

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  const iPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  if (/iphone|ipad|ipod/i.test(ua) || iPadOS) return "ios";
  if (/android/i.test(ua)) return "android";
  return "desktop";
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function InstallPrompt() {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    setPlatform(detectPlatform());
    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("beforeinstallprompt", onBIP);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("nh-open-install", onOpen);
    let t: number | undefined;
    if (!localStorage.getItem(DISMISS_KEY)) t = window.setTimeout(() => setOpen(true), 800);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("nh-open-install", onOpen);
      if (t) window.clearTimeout(t);
    };
  }, []);

  const close = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setOpen(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    close();
  };

  if (!open || installed) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-background/70 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="nh-install-title">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl">
        <div className="flex items-center gap-3">
          <img src={gameIcon.url} alt="" className="h-14 w-14 rounded-xl" />
          <div>
            <h2 id="nh-install-title" className="font-serif text-xl font-bold">Instale “Nossa História”</h2>
            <p className="text-sm text-muted-foreground">Jogue em tela cheia, com ícone na tela inicial.</p>
          </div>
        </div>

        <div className="mt-5 text-sm">
          {platform === "ios" ? (
            <ol className="space-y-3">
              <li className="flex gap-3"><Step n={1} /><span>No <b>Safari</b>, toque em <b>Compartilhar</b> <ShareIcon /> na barra de baixo.</span></li>
              <li className="flex gap-3"><Step n={2} /><span>Role e toque em <b>“Adicionar à Tela de Início”</b> ➕.</span></li>
              <li className="flex gap-3"><Step n={3} /><span>Toque em <b>Adicionar</b>. Pronto! Abra pelo ícone ❤️.</span></li>
            </ol>
          ) : deferred ? (
            <p>Toque no botão abaixo e confirme. O jogo vai aparecer como um aplicativo no seu {platform === "android" ? "celular" : "computador"}.</p>
          ) : platform === "android" ? (
            <ol className="space-y-3">
              <li className="flex gap-3"><Step n={1} /><span>No <b>Chrome</b>, toque no menu <b>⋮</b> no canto de cima.</span></li>
              <li className="flex gap-3"><Step n={2} /><span>Toque em <b>“Instalar app”</b> ou <b>“Adicionar à tela inicial”</b>.</span></li>
              <li className="flex gap-3"><Step n={3} /><span>Confirme e abra pelo ícone ❤️.</span></li>
            </ol>
          ) : (
            <ol className="space-y-3">
              <li className="flex gap-3"><Step n={1} /><span>No <b>Chrome</b> ou <b>Edge</b>, clique no ícone de instalar ⤓ no fim da barra de endereço.</span></li>
              <li className="flex gap-3"><Step n={2} /><span>Ou abra o menu <b>⋮</b> → <b>“Instalar Nossa História”</b>.</span></li>
            </ol>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
          {deferred && platform !== "ios" && (
            <button onClick={install} className="flex-1 rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground hover:bg-primary/90">📲 Instalar agora</button>
          )}
          <button onClick={close} className="flex-1 rounded-lg border border-border px-4 py-3 font-semibold hover:bg-accent">
            {deferred || platform === "ios" ? "Jogar no navegador" : "Entendi"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Step({ n }: { n: number }) {
  return <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{n}</span>;
}

function ShareIcon() {
  return (
    <svg className="inline h-4 w-4 align-text-bottom" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-label="ícone compartilhar">
      <path d="M12 3v13M7 8l5-5 5 5M5 12v8h14v-8" />
    </svg>
  );
}

export function openInstallPrompt() {
  window.dispatchEvent(new Event("nh-open-install"));
}
