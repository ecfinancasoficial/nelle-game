import { openInstallPrompt } from "@/components/InstallPrompt";
import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useRef, useState } from "react";
import { audio } from "./audio";
import type { Bridge, GameEvent, Line, CollectItem, HudProgressItem } from "./bridge";
import { albumPhotoText, chapterCollectibles, characterProfiles, companionText, endingMessage, medals, names, secretUnlockText, uiExtrasText, type Memory } from "./content";
import {
  getEffectiveAlbumMemories,
  getEffectiveChapters,
  getEffectiveNames,
  loadCustomizations,
  resetCustomizations,
  saveCustomizations,
  type FamilyCustomizations,
} from "./customContent";
import { addUnique, defaultSave, exportBackupJson, loadSave, parseBackupJson, writeSave, type Save } from "./save";
import { PhaserStage } from "./PhaserStage";
import { canPlayChapter, registerSecretTap, SECRET_TAP_COUNT, unlockAllChapters } from "./secretUnlock";
import { MemoryPhoto } from "./MemoryPhoto";
import { ArrowLeftRight, Download, SlidersHorizontal, Upload } from "lucide-react";
import { isTogetherChapter, type PlayableCharacter } from "./companionRules";

type Screen = "title" | "chapters" | "gallery" | "settings" | "admin" | "play" | "complete";

type HudState = {
  character: PlayableCharacter;
  canSwitch: boolean;
  collected: number;
  total: number;
  hearts: number;
  heartsTotal: number;
  score: number;
  objective: string;
  targetX: number;
  playerX: number;
  endX: number;
  worldWidth: number;
  progressItems: HudProgressItem[];
  specialTarget: { x: number; emoji: string; label: string } | null;
  hint?: string | undefined;
};

export function GameApp() {
  const [save, setSave] = useState<Save>(defaultSave);
  const [screen, setScreen] = useState<Screen>("title");
  const [currentChapter, setCurrentChapter] = useState(1);
  const [hud, setHud] = useState<HudState>({
    character: "eduardo",
    canSwitch: false,
    collected: 0,
    total: 4,
    hearts: 0,
    heartsTotal: 8,
    score: 0,
    objective: "",
    targetX: 0,
    playerX: 0,
    endX: 3300,
    worldWidth: 3800,
    progressItems: [],
    specialTarget: null,
    hint: undefined,
  });
  const [dialog, setDialog] = useState<{ id: string; lines: Line[]; i: number } | null>(null);
  const [toastQueue, setToastQueue] = useState<CollectItem[]>([]);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [showPhoneMinigame, setShowPhoneMinigame] = useState(false);
  const [incompletePrompt, setIncompletePrompt] = useState<{ missingItems: number; needMariana: boolean } | null>(null);
  const [confirmModal, setConfirmModal] = useState<"newGame" | "resetSave" | null>(null);
  const [dismissedHint, setDismissedHint] = useState<string | null>(null);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [portraitNoticeDismissed, setPortraitNoticeDismissed] = useState(false);
  const [result, setResult] = useState<{
    chapter: number;
    score: number;
    newMedals: string[];
    memoryTitle?: string;
    collected?: number;
    total?: number;
    hearts?: number;
    heartsTotal?: number;
    breakdown?: { collectibles: number; hearts: number; interactions: number; completion: number };
  } | null>(null);
  const [paused, setPaused] = useState(false);
  const [secretRevealed, setSecretRevealed] = useState(false);
  const [custom, setCustom] = useState<FamilyCustomizations>({});
  const [backupMessage, setBackupMessage] = useState("");
  const [offlineReady, setOfflineReady] = useState(false);
  const secretTaps = useRef({ count: 0, lastTap: 0 });
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    secretTaps.current = { count: 0, lastTap: 0 };
  }, [screen]);

  const gameRef = useRef<{
    events: { emit: (n: string, ...a: unknown[]) => void };
    scene: { start: (key: string, data?: unknown) => void; stop: (key: string) => void; getScene: (key: string) => unknown };
    registry: { set: (k: string, v: unknown) => void };
  } | null>(null);

  const blockedRef = useRef(false);
  blockedRef.current = !!dialog || paused || showPhoneMinigame || !!incompletePrompt;

  useEffect(() => {
    const s = loadSave();
    setSave(s);
    setCustom(loadCustomizations());
    audio.setVolumes(s.musicVolume, s.sfxVolume, s.muted);
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      setOfflineReady(Boolean(navigator.serviceWorker.controller));
    }
  }, []);

  useEffect(() => {
    const checkOrientation = () => {
      setIsPortraitMobile(window.innerWidth < 768 && window.innerHeight > window.innerWidth);
    };
    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    return () => window.removeEventListener("resize", checkOrientation);
  }, []);

  const toast = toastQueue[0] || null;
  useEffect(() => {
    if (toastQueue.length === 0) return;
    const t = setTimeout(() => {
      setToastQueue((q) => q.slice(1));
    }, 3400);
    return () => clearTimeout(t);
  }, [toastQueue]);

  const update = (fn: (s: Save) => Save) =>
    setSave((s) => {
      const n = fn(s);
      writeSave(n);
      return n;
    });

  const effectiveNames = useMemo(() => getEffectiveNames(custom), [custom]);
  const effectiveChapters = useMemo(() => getEffectiveChapters(custom), [custom]);
  const effectiveMemories = useMemo(() => getEffectiveAlbumMemories(custom), [custom]);

  const resolveProfile = (who: string) => {
    if (characterProfiles[who]) return characterProfiles[who]!;
    if (who === effectiveNames.hero) return characterProfiles["Eduardo"]!;
    if (who === effectiveNames.heroine) return characterProfiles["Danelle"]!;
    if (who === effectiveNames.cousin) return characterProfiles["Mariana"]!;
    if (who === effectiveNames.twin1) return characterProfiles["Davi"]!;
    if (who === effectiveNames.twin2) return characterProfiles["Miguel"]!;
    if (who === effectiveNames.youngest) return characterProfiles["Daniel"]!;
    return characterProfiles["Narrador"]!;
  };

  const activeChapData = useMemo(
    () => effectiveChapters.find((c) => c.n === currentChapter) || effectiveChapters[0]!,
    [effectiveChapters, currentChapter]
  );

  const handler = useRef<(e: GameEvent) => void>(() => {});
  handler.current = (e) => {
    if (e.type === "hud") {
      setHud({
        character: e.character ?? "eduardo",
        canSwitch: e.canSwitch ?? false,
        collected: e.collected,
        total: e.total,
        hearts: e.hearts,
        heartsTotal: e.heartsTotal,
        score: e.score,
        objective: e.objective || "",
        targetX: e.targetX || 0,
        playerX: e.playerX || 0,
        endX: e.endX || 3300,
        worldWidth: e.worldWidth || 3800,
        progressItems: e.progressItems || [],
        specialTarget: e.specialTarget ?? null,
        hint: e.hint,
      });
    }

    if (e.type === "sfx") audio.sfx(e.name);
    if (e.type === "dialog") setDialog({ id: e.id, lines: e.lines, i: 0 });

    if (e.type === "phone_minigame") {
      setShowPhoneMinigame(true);
    }
    if (e.type === "ride_photo") {
      update((s) => ({ ...s, ridePhoto: e.image, memories: addUnique(s.memories, "ride-disney") }));
    }

    if (e.type === "incomplete_prompt") {
      setIncompletePrompt({ missingItems: e.missingItems, needMariana: e.needMariana });
    }

    if (e.type === "collect") {
      const item: CollectItem = e.item;
      update((s) => ({ ...s, memories: addUnique(s.memories, item.id) }));
      setToastQueue((q) => (q.some((x) => x.id === item.id) ? q : [...q, item]));
    }

    if (e.type === "complete") {
      const chNum = e.chapter || currentChapter;
      const chapterMems = effectiveMemories.filter((m) => m.chapter === chNum && m.id !== "ride-disney");
      const primaryMem = chapterMems[0] || effectiveMemories[0]!;
      const medalKey = `c${chNum}-${chNum === 1 ? "festa" : chNum === 2 ? "beijo" : chNum === 3 ? "parque" : chNum === 4 ? "noivado" : chNum === 5 ? "casamento" : chNum === 6 ? "bahia" : chNum === 7 ? "viagens" : chNum === 8 ? "recife" : chNum === 9 ? "gemeos" : chNum === 10 ? "disney" : chNum === 11 ? "daniel" : chNum === 12 ? "joaopessoa" : chNum === 13 ? "rotina" : "continua"}`;

      const newMeds = [medalKey, ...(e.hearts >= e.heartsTotal ? ["c-coracoes"] : [])];
      const collectedCount = e.collected ?? hud.collected;
      const totalCount = e.total ?? hud.total;

      update((s) => {
        const prevStat = s.chapterStats[chNum];
        const nextMemories = chapterMems.reduce((l, m) => addUnique(l, m.id), s.memories);
        return {
          ...s,
          unlocked: Math.max(s.unlocked, Math.min(14, chNum + 1)),
          score: Math.max(s.score, e.score),
          memories: nextMemories,
          medals: newMeds.reduce((l, m) => addUnique(l, m), s.medals),
          chapterStats: {
            ...s.chapterStats,
            [chNum]: {
              collected: Math.max(prevStat?.collected ?? 0, collectedCount),
              total: totalCount,
              hearts: Math.max(prevStat?.hearts ?? 0, e.hearts),
              heartsTotal: e.heartsTotal,
              bestScore: Math.max(prevStat?.bestScore ?? 0, e.score),
            },
          },
        };
      });

      setResult({
        chapter: chNum,
        score: e.score,
        newMedals: newMeds,
        memoryTitle: chapterMems.length > 1 ? `${primaryMem.title} & ${chapterMems[1]!.title}` : primaryMem.title,
        collected: collectedCount,
        total: totalCount,
        hearts: e.hearts,
        heartsTotal: e.heartsTotal,
        ...(e.breakdown ? { breakdown: e.breakdown } : {}),
      });
      setScreen("complete");
    }
  };

  const bridge = useMemo<Bridge>(
    () => ({
      input: { left: false, right: false, jump: false, act: false, run: false },
      emit: (e) => handler.current(e),
      blocked: () => blockedRef.current,
      activeChapter: currentChapter,
    }),
    [currentChapter]
  );

  // Zerar inputs virtuais quando pausar ou abrir diálogos/modais
  useEffect(() => {
    if (blockedRef.current || screen !== "play") {
      bridge.input.left = false;
      bridge.input.right = false;
      bridge.input.jump = false;
      bridge.input.act = false;
      bridge.input.run = false;
    }
  }, [bridge, screen, dialog, paused, showPhoneMinigame, incompletePrompt]);

  const advance = () => {
    if (!dialog) return;
    audio.sfx("blip");
    if (dialog.i + 1 < dialog.lines.length) {
      setDialog({ ...dialog, i: dialog.i + 1 });
    } else {
      const id = dialog.id;
      setDialog(null);
      gameRef.current?.events.emit("dialogClosed", id);
    }
  };

  const skipDialog = () => {
    if (!dialog) return;
    const id = dialog.id;
    audio.sfx("blip");
    setDialog(null);
    gameRef.current?.events.emit("dialogClosed", id);
  };

  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  useEffect(() => {
    if (screen !== "play") return;
    const k = (e: KeyboardEvent) => {
      if (dialog && ["Enter", " ", "e", "E"].includes(e.key)) {
        e.preventDefault();
        advanceRef.current();
        return;
      }
      if ((e.key === "Escape" || e.key === "p") && !showPhoneMinigame && !incompletePrompt) {
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [screen, dialog, showPhoneMinigame, incompletePrompt]);

  const startChapterMusic = (chapNum: number) => {
    if (chapNum === 5) {
      audio.startMusic("rock");
    } else if (chapNum === 3 || chapNum === 10 || chapNum === 13) {
      audio.startMusic("playful");
    } else if (chapNum === 12) {
      audio.startMusic("sacred");
    } else if (chapNum === 9 || chapNum === 11 || chapNum === 14) {
      audio.startMusic("celebration");
    } else {
      audio.startMusic("romantic");
    }
  };

  const playChapter = (chapNum: number, fresh = false) => {
    setCurrentChapter(chapNum);
    setHud((previous) => ({ ...previous, character: "eduardo", canSwitch: false }));
    startChapterMusic(chapNum);
    if (fresh) {
      update(() => ({
        ...defaultSave(),
        started: true,
        volume: save.volume,
        musicVolume: save.musicVolume,
        sfxVolume: save.sfxVolume,
        muted: save.muted,
        allChaptersUnlocked: save.allChaptersUnlocked,
      }));
    } else {
      update((s) => ({ ...s, started: true }));
    }
    setPaused(false);
    setDialog(null);
    setToastQueue([]);
    setShowPhoneMinigame(false);
    setIncompletePrompt(null);
    setDismissedHint(null);
    setScreen("play");
  };

  const toggleMute = () => {
    const nextMuted = !save.muted;
    audio.setVolumes(save.musicVolume, save.sfxVolume, nextMuted);
    update((s) => ({ ...s, muted: nextMuted }));
  };

  const click = () => audio.sfx("heart");

  const tapTitleHeart = () => {
    secretTaps.current = registerSecretTap(secretTaps.current, Date.now());
    if (secretTaps.current.count < SECRET_TAP_COUNT) return;
    secretTaps.current = { count: 0, lastTap: 0 };
    update(unlockAllChapters);
    audio.sfx("success");
    setSecretRevealed(true);
  };

  if (screen === "play") {
    const worldW = hud.worldWidth || 3800;
    const playerPct = Math.max(1, Math.min(99, (hud.playerX / worldW) * 100));
    const endPct = Math.max(2, Math.min(98, (hud.endX / worldW) * 100));
    const activeLine = dialog?.lines[dialog.i];
    const speakerProfile = activeLine ? resolveProfile(activeLine.who) : null;

    return (
      <div className="fixed inset-0 bg-night select-none overflow-hidden">
        <PhaserStage chapter={currentChapter} bridge={bridge} onGame={(g) => (gameRef.current = g)} />

        {/* HUD superior com indicador de fase, barra de progresso e waypoint */}
        <div className="absolute top-0 inset-x-0 flex items-start justify-between p-2.5 md:p-5 pointer-events-none z-30 gap-2">
          <div className="glass rounded-2xl px-3.5 py-2 md:px-4 md:py-2.5 text-xs md:text-base max-w-md min-w-0 flex-1 sm:flex-none sm:w-auto shadow-xl border border-gold/30">
            <div className="flex items-center justify-between gap-3">
              <span className="font-display text-gold font-bold truncate">
                Fase {activeChapData.n} · {activeChapData.title}
              </span>
              <span className="text-[11px] text-muted-foreground hidden sm:inline shrink-0">{activeChapData.place}</span>
            </div>

            <div className="mt-1 flex items-center justify-between text-xs text-foreground/90">
              <span className="truncate">{hud.character === "eduardo" ? effectiveNames.hero : effectiveNames.heroine} · Lembranças: {hud.collected}/{hud.total}</span>
              <span className="text-gold">💛 {hud.hearts}/{hud.heartsTotal}</span>
            </div>

            {/* Mini-mapa / Barra de Progresso 1D da fase */}
            <div className="mt-2 relative h-2.5 bg-slate-900/80 rounded-full border border-white/15 overflow-visible">
              <div
                className="absolute inset-y-0 left-0 bg-gold/25 rounded-full transition-all duration-300"
                style={{ width: `${playerPct}%` }}
              />
              {hud.progressItems.map((item, idx) => (
                <span
                  key={idx}
                  title={item.emoji}
                  className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border transition ${
                    item.collected
                      ? "bg-emerald-400 border-emerald-200 scale-90"
                      : "bg-amber-300 border-white animate-pulse"
                  }`}
                  style={{ left: `${Math.max(2, Math.min(98, (item.x / worldW) * 100))}%` }}
                />
              ))}
              {hud.specialTarget && (
                <span
                  title={hud.specialTarget.label}
                  className="absolute -top-2 -translate-x-1/2 text-[11px] leading-none drop-shadow"
                  style={{ left: `${Math.max(2, Math.min(98, (hud.specialTarget.x / worldW) * 100))}%` }}
                >
                  {hud.specialTarget.emoji}
                </span>
              )}
              <span
                title="Destino"
                className="absolute -top-2 -translate-x-1/2 text-[11px] leading-none drop-shadow"
                style={{ left: `${endPct}%` }}
              >
                💛
              </span>
              <span
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-sky-400 border-2 border-white shadow-md transition-all duration-200"
                style={{ left: `${playerPct}%` }}
              />
            </div>

            {/* Waypoint / Guia de Objetivo em tempo real */}
            {hud.objective && (
              <div className="mt-1.5 pt-1 border-t border-white/10 flex items-center justify-between gap-2 text-xs text-gold font-semibold">
                <span className="truncate">🎯 {hud.objective}</span>
                {hud.targetX > 0 && hud.playerX > 0 && Math.abs(hud.targetX - hud.playerX) > 180 && (
                  <span className="bg-gold/20 px-2 py-0.5 rounded-full text-amber-200 animate-pulse text-[11px] shrink-0">
                    {hud.targetX > hud.playerX
                      ? `→ ${Math.round((hud.targetX - hud.playerX) / 10)}m`
                      : `← ${Math.round((hud.playerX - hud.targetX) / 10)}m`}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-1.5 md:gap-2 pointer-events-auto shrink-0 w-24 sm:w-auto">
            {isTogetherChapter(currentChapter) && (
              <Button
                variant="ghost"
                size="icon"
                className="glass border border-gold/30 text-gold shrink-0"
                aria-label={companionText.switch}
                title={`${companionText.switch} · T · ${hud.character === "eduardo" ? effectiveNames.hero : effectiveNames.heroine}`}
                disabled={!hud.canSwitch || blockedRef.current}
                onClick={() => gameRef.current?.events.emit("switchCharacter")}
              >
                <ArrowLeftRight />
              </Button>
            )}
            <div className="glass rounded-2xl px-3 md:px-4 py-2 font-display text-gold text-xs md:text-base font-bold shadow-lg border border-gold/30 flex items-center">
              {hud.score} pts
            </div>
            <button
              onClick={toggleMute}
              className="glass rounded-2xl px-3 py-2 hover:scale-105 active:scale-95 transition shadow-lg border border-gold/30 text-sm md:text-base"
              aria-label={save.muted ? "Ativar som" : "Silenciar"}
              title={save.muted ? "Ativar som" : "Silenciar"}
            >
              {save.muted ? "🔇" : "🔊"}
            </button>
            <button
              onClick={() => setPaused(true)}
              className="glass rounded-2xl px-3.5 md:px-4 py-2 hover:scale-105 active:scale-95 transition shadow-lg border border-gold/30"
              aria-label="Pausar"
            >
              ❚❚
            </button>
          </div>
        </div>

        {/* Micro-dica contextual de jogabilidade */}
        {hud.hint && hud.hint !== dismissedHint && !dialog && !paused && !showPhoneMinigame && !incompletePrompt && !toast && (
          <div className="absolute top-36 md:top-32 left-1/2 -translate-x-1/2 glass rounded-full px-4 py-1.5 text-[11px] md:text-xs text-amber-100 border border-gold/30 shadow-lg z-30 flex items-center gap-2 max-w-[92%] animate-in fade-in">
            <span className="truncate">💡 {hud.hint}</span>
            <button
              onClick={() => setDismissedHint(hud.hint || null)}
              className="text-gold/80 hover:text-white font-bold px-1"
              aria-label="Fechar dica"
            >
              ✕
            </button>
          </div>
        )}

        {/* Aviso amigável para girar o celular no modo retrato */}
        {isPortraitMobile && !portraitNoticeDismissed && !dialog && !paused && !showPhoneMinigame && (
          <div className="absolute bottom-28 left-1/2 -translate-x-1/2 glass rounded-2xl px-3.5 py-2 text-[11px] text-amber-200 border border-gold/40 shadow-lg z-30 flex items-center gap-2 max-w-[90%]">
            <span>📱 Gire o celular na horizontal para uma visão mais ampla!</span>
            <button
              onClick={() => setPortraitNoticeDismissed(true)}
              className="text-white/80 hover:text-white font-bold px-1"
              aria-label="Fechar aviso"
            >
              ✕
            </button>
          </div>
        )}

        {/* Notificação Toast em fila ao coletar item (toque para fechar) */}
        {toast && (
          <button
            onClick={() => setToastQueue((q) => q.slice(1))}
            className="absolute top-44 md:top-24 left-1/2 -translate-x-1/2 glass rounded-2xl px-5 py-3 font-display animate-in fade-in zoom-in slide-in-from-top-3 z-40 max-w-sm w-[90%] text-center border-2 border-gold/60 shadow-2xl backdrop-blur-md cursor-pointer"
          >
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">{toast.emoji}</span>
              <span className="font-bold text-base text-gold">{toast.title}</span>
              {toastQueue.length > 1 && (
                <span className="text-[10px] bg-gold/20 text-gold px-1.5 py-0.5 rounded-full">
                  +{toastQueue.length - 1}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-foreground/90 leading-relaxed font-sans">{toast.desc}</p>
          </button>
        )}

        {/* Minigame Interativo do Celular no Carro (Fase 4 - O Pedido de Noivado) */}
        {showPhoneMinigame && (
          <PhoneMinigame
            onComplete={() => {
              setShowPhoneMinigame(false);
              gameRef.current?.events.emit("phoneComplete");
            }}
            onClose={() => {
              setShowPhoneMinigame(false);
              setToastQueue((q) => [
                ...q,
                {
                  id: "phone-reminder",
                  emoji: "💍",
                  title: "Pedido aguardando!",
                  desc: "Quando estiver pronto, volte ao carro e aperte E / ✋ para enviar a mensagem.",
                },
              ]);
            }}
          />
        )}

        {/* Modal de confirmação caso falte objetivo na fase */}
        {incompletePrompt && (
          <div className="fixed inset-0 bg-night/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in">
            <div className="glass max-w-md w-full rounded-3xl p-6 text-center border-2 border-gold/60 shadow-2xl animate-in zoom-in-95">
              <div className="text-4xl mb-2">✨</div>
              <h3 className="font-display text-xl md:text-2xl font-bold text-gold">Ainda há lembranças por aqui!</h3>
              <div className="mt-3 text-sm text-foreground/90 space-y-1">
                {incompletePrompt.needMariana && <p>• Você ainda não conversou com a prima Mariana.</p>}
                {incompletePrompt.missingItems > 0 && (
                  <p>
                    • Falta{incompletePrompt.missingItems > 1 ? "m" : ""} {incompletePrompt.missingItems} lembrança
                    {incompletePrompt.missingItems > 1 ? "s" : ""} especial
                    {incompletePrompt.missingItems > 1 ? "is" : ""} pelas plataformas.
                  </p>
                )}
              </div>
              <div className="mt-6 flex flex-col gap-2.5 items-center">
                <MenuBtn
                  primary
                  onClick={() => {
                    click();
                    setIncompletePrompt(null);
                  }}
                >
                  Voltar e Explorar
                </MenuBtn>
                <MenuBtn
                  onClick={() => {
                    click();
                    setIncompletePrompt(null);
                    gameRef.current?.events.emit("forceFinishChapter");
                  }}
                >
                  Concluir Fase Mesmo Assim
                </MenuBtn>
              </div>
            </div>
          </div>
        )}

        {/* Controles para Celular / Tablet (ocultos durante diálogos e modais) */}
        {!paused && !showPhoneMinigame && !dialog && !incompletePrompt && (
          <TouchControls
            bridge={bridge}
            showSwitch={isTogetherChapter(currentChapter)}
            canSwitch={hud.canSwitch}
            onSwitch={() => gameRef.current?.events.emit("switchCharacter")}
          />
        )}

        {/* Caixa de Diálogo com avatar por personagem e botão Pular */}
        {dialog && activeLine && speakerProfile && (
          <div
            onClick={advance}
            role="button"
            tabIndex={0}
            className="absolute bottom-5 md:bottom-8 left-1/2 -translate-x-1/2 w-[94%] max-w-3xl glass rounded-3xl p-4 md:p-6 text-left animate-in slide-in-from-bottom-4 shadow-2xl z-40 border border-gold/40 hover:border-gold/70 transition cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-9 h-9 rounded-full border flex items-center justify-center text-lg ${speakerProfile.badgeClass}`}
                >
                  {speakerProfile.avatar}
                </span>
                <span className="font-display text-gold text-lg md:text-xl font-bold">{activeLine.who}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  {dialog.i + 1}/{dialog.lines.length}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    skipDialog();
                  }}
                  className="text-xs px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-foreground/80 transition"
                >
                  Pular ⏭
                </button>
              </div>
            </div>
            <p className="mt-2.5 text-base md:text-lg leading-relaxed text-foreground">{activeLine.text}</p>
            <div className="mt-3 text-right text-xs text-gold/90 flex items-center justify-end gap-1 font-semibold">
              <span>Toque ou pressione Enter para continuar</span> ▸
            </div>
          </div>
        )}

        {/* Tela de Pausa */}
        {paused && (
          <Overlay title="Pausa">
            <MenuBtn onClick={() => setPaused(false)}>Continuar</MenuBtn>
            <VolumeControl save={save} update={update} />
            <MenuBtn
              onClick={() => {
                setPaused(false);
                setScreen("chapters");
              }}
            >
              Escolher Fase
            </MenuBtn>
            <MenuBtn
              onClick={() => {
                setPaused(false);
                setScreen("title");
              }}
            >
              Menu Principal
            </MenuBtn>
          </Overlay>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen title-bg text-foreground flex items-center justify-center p-4 overflow-hidden relative">
      <Stars />
      <div className="relative w-full max-w-2xl text-center z-10 py-6">
        {screen === "title" && (
          <div className="animate-in fade-in duration-1000">
            <MenuBtn icon ariaLabel="Coração da Nossa História" onClick={tapTitleHeart}>💛</MenuBtn>
            <div className="text-gold tracking-[0.35em] text-xs md:text-sm uppercase font-semibold">
              {effectiveNames.hero} & {effectiveNames.heroine}
            </div>
            <h1 className="font-display text-5xl md:text-7xl mt-2 leading-tight title-glow font-bold">NOSSA HISTÓRIA</h1>
            <div className="font-display text-lg md:text-2xl text-gold mt-2">Do primeiro beijo à construção de uma família</div>
            <p className="mt-4 text-muted-foreground text-sm md:text-base max-w-md mx-auto">
              Uma aventura de amor, companheirismo, família e fé. Viva cada capítulo real dessa linda história.
            </p>

            <div className="mt-8 flex flex-col gap-3 items-center">
              {save.started && (
                <MenuBtn
                  primary
                  onClick={() => {
                    click();
                    playChapter(save.unlocked);
                  }}
                >
                  Continuar (Fase {save.unlocked})
                </MenuBtn>
              )}
              <MenuBtn
                primary={!save.started}
                onClick={() => {
                  click();
                  if (save.started) {
                    setConfirmModal("newGame");
                  } else {
                    playChapter(1, true);
                  }
                }}
              >
                Novo Jogo
              </MenuBtn>
              <MenuBtn
                onClick={() => {
                  click();
                  setScreen("chapters");
                }}
              >
                Capítulos (1 a 14)
              </MenuBtn>
              <MenuBtn
                onClick={() => {
                  click();
                  setScreen("gallery");
                }}
              >
                Nosso Álbum de Memórias
              </MenuBtn>
              <MenuBtn
                onClick={() => {
                  click();
                  setScreen("settings");
                }}
              >
                Configurações
              </MenuBtn>
              <MenuBtn
                onClick={() => {
                  click();
                  openInstallPrompt();
                }}
              >
                📲 Instalar o jogo
              </MenuBtn>
            </div>

            <Progress save={save} />
          </div>
        )}

        {screen === "chapters" && (
          <Panel title="Capítulos da Nossa Vida" back={() => setScreen("title")}>
            <div className="grid gap-3 w-full">
              {effectiveChapters.map((c) => {
                const open = canPlayChapter(save, c.n);
                const stat = save.chapterStats[c.n];
                return (
                  <button
                    key={c.n}
                    disabled={!open}
                    onClick={() => {
                      click();
                      playChapter(c.n);
                    }}
                    className={`w-full glass rounded-2xl p-4 text-left flex gap-4 items-center transition border ${
                      open ? "hover:scale-[1.01] hover:border-gold/50 cursor-pointer" : "opacity-45 cursor-not-allowed border-transparent"
                    }`}
                  >
                    <div className="font-display text-2xl md:text-3xl text-gold w-10 text-center font-bold">{c.n}</div>
                    <div className="flex-1">
                      <div className="font-display text-base md:text-lg text-foreground font-semibold">{c.title}</div>
                      <div className="text-xs text-gold/90">{c.place}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{c.subtitle}</div>
                      {stat && (
                        <div className="mt-1.5 flex flex-wrap gap-2 text-[11px] font-semibold">
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-gold/25">
                            ✨ {stat.collected}/{stat.total} lembranças
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-gold/25">
                            💛 {stat.hearts}/{stat.heartsTotal}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-200 border border-emerald-400/25">
                            🏆 {stat.bestScore} pts
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="text-sm font-semibold shrink-0">{open ? (stat ? "↺ Jogar" : "▶ Jogar") : "🔒"}</div>
                  </button>
                );
              })}
            </div>
          </Panel>
        )}

        {screen === "gallery" && (() => {
          const allCollectibles = Object.values(chapterCollectibles).flat();
          const unlockedCollectibles = allCollectibles.filter((c) => save.memories.includes(c.id)).length;
          const isMemUnlocked = (m: Memory) =>
            save.memories.includes(m.id) ||
            (m.id !== "ride-disney" && (m.chapter === 14 ? save.chapterStats[14] !== undefined : m.chapter < save.unlocked));
          const unlockedMemoriesCount = effectiveMemories.filter(isMemUnlocked).length;

          return (
            <Panel title="Nosso Álbum de Memórias" back={() => setScreen("title")}>
              <p className="w-full text-left text-xs text-muted-foreground mb-4">{albumPhotoText.privacy}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 w-full mb-2 text-xs text-muted-foreground">
                <span>Toque em qualquer capítulo desbloqueado para ver os detalhes, colecionáveis e adicionar fotos reais.</span>
                <span className="text-gold font-semibold">
                  📖 {unlockedMemoriesCount}/{effectiveMemories.length} capítulos · ✨ {unlockedCollectibles}/{allCollectibles.length} itens
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                {effectiveMemories.map((m) => {
                  const got = isMemUnlocked(m);
                  const itemsForChap = chapterCollectibles[m.chapter] || [];
                  const gotItemsCount = itemsForChap.filter((c) => save.memories.includes(c.id)).length;
                  return (
                    <div key={m.id} className="glass rounded-lg p-4 border border-gold/30">
                    <MemoryPhoto compact id={m.id} title={m.title} fallback={m.id === "ride-disney" ? save.ridePhoto : undefined} />
                    <Button
                      variant="ghost"
                      disabled={!got}
                      onClick={() => got && setSelectedMemory(m)}
                      className="block w-full h-auto whitespace-normal p-0 text-left hover:bg-transparent"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-3xl">{got ? m.emoji : "❔"}</span>
                        <div className="flex items-center gap-1.5">
                          {got && m.id !== "ride-disney" && itemsForChap.length > 0 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-foreground/80">
                              ✨ {gotItemsCount}/{itemsForChap.length}
                            </span>
                          )}
                          {m.year && <span className="text-xs px-2 py-0.5 rounded-full bg-gold/20 text-gold font-bold">{m.year}</span>}
                        </div>
                      </div>
                      <div className="font-display font-bold mt-2 text-foreground">{got ? m.title : "Lembrança Bloqueada"}</div>
                      <div className="text-xs text-gold">{got ? m.subtitle : "Conclua a fase"}</div>
                      {got && <p className="text-xs text-muted-foreground mt-2 leading-relaxed line-clamp-2">{m.text}</p>}
                    </Button>
                    </div>
                  );
                })}
              </div>

              <h3 className="font-display text-gold mt-6 text-left w-full text-xl font-bold">Medalhas de Conquista</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full mt-2">
                {Object.entries(medals).map(([id, m]) => {
                  const hasMedal = save.medals.includes(id);
                  return (
                    <div
                      key={id}
                      className={`glass rounded-xl p-3 text-left flex gap-3 items-center border ${
                        hasMedal ? "border-gold/40" : "opacity-40 border-transparent"
                      }`}
                    >
                      <span className="text-2xl">{hasMedal ? "🏅" : "🔒"}</span>
                      <div>
                        <div className="font-display text-sm font-semibold">{m.title}</div>
                        <div className="text-xs text-muted-foreground">{m.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Panel>
          );
        })()}

        {secretRevealed && (
          <div role="dialog" aria-modal="true" aria-labelledby="secret-title" className="fixed inset-0 bg-night/85 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <div className="glass max-w-md w-full rounded-lg p-6 text-center border border-gold shadow-2xl motion-safe:animate-in motion-safe:zoom-in-95">
              <div className="text-5xl mb-3" aria-hidden="true">💛</div>
              <h2 id="secret-title" className="font-display text-2xl font-bold text-gold">{secretUnlockText.title}</h2>
              <p className="mt-3 text-foreground">{secretUnlockText.message}</p>
              <div className="mt-6 flex flex-col items-center gap-3">
                <MenuBtn primary onClick={() => { setSecretRevealed(false); setScreen("chapters"); }}>{secretUnlockText.action}</MenuBtn>
                <MenuBtn onClick={() => setSecretRevealed(false)}>{secretUnlockText.close}</MenuBtn>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Leitura Detalhada da Lembrança e seus Colecionáveis */}
        {selectedMemory && (
          <div className="fixed inset-0 bg-night/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in">
            <div className="glass max-w-lg w-full rounded-3xl p-6 text-center border-2 border-gold shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="text-5xl mb-2">{selectedMemory.emoji}</div>
              <MemoryPhoto key={selectedMemory.id} id={selectedMemory.id} title={selectedMemory.title} fallback={selectedMemory.id === "ride-disney" ? save.ridePhoto : undefined} />
              {selectedMemory.year && (
                <span className="text-xs px-3 py-1 rounded-full bg-gold/20 text-gold font-bold uppercase tracking-wider">
                  {selectedMemory.year}
                </span>
              )}
              <h3 className="font-display text-2xl font-bold text-foreground mt-3">{selectedMemory.title}</h3>
              <p className="text-xs text-gold font-semibold">{selectedMemory.subtitle}</p>
              <p className="mt-4 text-sm md:text-base leading-relaxed text-foreground/90 font-sans">
                {selectedMemory.text}
              </p>

              {(chapterCollectibles[selectedMemory.chapter] || []).length > 0 && (
                <div className="mt-5 pt-4 border-t border-white/10 text-left">
                  <div className="text-xs font-display font-bold text-gold mb-2 uppercase tracking-wide">
                    Lembranças coletadas nesta fase
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(chapterCollectibles[selectedMemory.chapter] || []).map((item) => {
                      const found = save.memories.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl p-2.5 border text-xs ${
                            found ? "bg-gold/10 border-gold/40" : "bg-white/5 border-white/10 opacity-50"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-semibold text-foreground">
                            <span className="text-base">{found ? item.emoji : "❔"}</span>
                            <span>{found ? item.title : "Não coletada ainda"}</span>
                          </div>
                          {found && <p className="mt-1 text-[11px] text-muted-foreground leading-snug">{item.desc}</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-6">
                <MenuBtn primary onClick={() => setSelectedMemory(null)}>
                  Fechar Lembrança
                </MenuBtn>
              </div>
            </div>
          </div>
        )}

        {screen === "settings" && (
          <Panel title="Configurações" back={() => setScreen("title")}>
            <VolumeControl save={save} update={update} />
            <div className="glass rounded-2xl p-4 text-left text-sm text-muted-foreground w-full max-w-md">
              <div className="font-display text-foreground font-semibold mb-1">Controles do Jogo:</div>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li><strong className="text-gold">Andar:</strong> Setas Direita/Esquerda ou teclas A / D</li>
                <li><strong className="text-gold">Pular & Salto Duplo:</strong> Espaço, Seta Cima ou tecla W (pressione no ar para salto duplo)</li>
                <li><strong className="text-gold">Correr:</strong> Tecla Shift</li>
                <li><strong className="text-gold">Interagir:</strong> Tecla E ou Enter</li>
                <li><strong className="text-gold">Trocar Personagem (Fases em dupla):</strong> Tecla T, C ou botão ⇄</li>
                <li><strong className="text-gold">Pausar:</strong> Tecla Esc ou P</li>
                <li><strong className="text-gold">Disney (Fase 10):</strong> Clique no céu para estourar fogos de artifício mágicos</li>
                <li><strong className="text-gold">Celular / Toque:</strong> Botões direcionais, ⚡ (correr), ⇄ (trocar), ✋ (interagir) e ⤒ (pular)</li>
              </ul>
            </div>

            {/* Backup & Modo Off-line */}
            <div className="glass rounded-2xl p-4 text-left text-xs text-muted-foreground w-full max-w-md space-y-3 border border-gold/25">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm text-foreground font-semibold">{uiExtrasText.backupTitle}</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${offlineReady ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/15 text-amber-200"}`}>
                  {offlineReady ? "✅ Off-line pronto" : "🌐 Off-line pós-publicação"}
                </span>
              </div>
              <p className="leading-relaxed">
                {uiExtrasText.backupHint} ({offlineReady ? uiExtrasText.offlineReady : uiExtrasText.offlinePending}).
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    click();
                    const blob = new Blob([exportBackupJson(save, custom)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "nossa-historia-backup.json";
                    a.click();
                    URL.revokeObjectURL(url);
                    setBackupMessage("Backup exportado com sucesso!");
                  }}
                >
                  <Download className="w-4 h-4 mr-1.5" />
                  {uiExtrasText.exportBtn}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => importInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4 mr-1.5" />
                  {uiExtrasText.importBtn}
                </Button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={async (ev) => {
                    const file = ev.currentTarget.files?.[0];
                    ev.currentTarget.value = "";
                    if (!file) return;
                    try {
                      const raw = await file.text();
                      const imported = parseBackupJson(raw);
                      update(() => imported.save);
                      audio.setVolumes(imported.save.musicVolume, imported.save.sfxVolume, imported.save.muted);
                      if (imported.customizations && typeof imported.customizations === "object") {
                        const nextCustom = imported.customizations as FamilyCustomizations;
                        saveCustomizations(nextCustom);
                        setCustom(nextCustom);
                      }
                      setBackupMessage("Backup restaurado com sucesso!");
                    } catch (err) {
                      setBackupMessage(err instanceof Error ? err.message : "Não foi possível importar o arquivo.");
                    }
                  }}
                />
              </div>
              {backupMessage && <p role="status" className="text-gold font-semibold">{backupMessage}</p>}
            </div>

            <MenuBtn
              onClick={() => {
                click();
                setScreen("admin");
              }}
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" />
                {uiExtrasText.adminTitle}
              </span>
            </MenuBtn>

            <MenuBtn
              onClick={() => {
                click();
                setConfirmModal("resetSave");
              }}
            >
              Apagar Progresso
            </MenuBtn>
          </Panel>
        )}

        {screen === "admin" && (
          <AdminPanel
            custom={custom}
            chapters={effectiveChapters}
            memories={effectiveMemories}
            onChange={(next) => {
              saveCustomizations(next);
              setCustom(next);
            }}
            onReset={() => {
              resetCustomizations();
              setCustom({});
            }}
            back={() => setScreen("settings")}
          />
        )}

        {screen === "complete" && result && (
          <div className="animate-in fade-in zoom-in duration-700 max-w-lg mx-auto">
            <div className="text-6xl">💛</div>
            <h2 className="font-display text-3xl md:text-4xl mt-3 title-glow font-bold">Fase {result.chapter} Concluída!</h2>
            {result.memoryTitle && <p className="mt-2 text-gold font-display text-lg">Nova memória: {result.memoryTitle}</p>}
            <div className="font-display text-3xl text-gold mt-4 font-bold">{result.score} pontos</div>

            {result.breakdown && (
              <div className="mt-4 glass rounded-2xl p-4 border border-gold/30 text-left text-xs space-y-1.5 max-w-sm mx-auto">
                <div className="font-display text-gold font-bold text-sm mb-1">{uiExtrasText.completeSummaryTitle}</div>
                <div className="flex justify-between">
                  <span>✨ Lembranças ({result.collected ?? 0}/{result.total ?? 4})</span>
                  <span className="font-semibold text-amber-200">+{result.breakdown.collectibles} pts</span>
                </div>
                <div className="flex justify-between">
                  <span>💛 Corações ({result.hearts ?? 0}/{result.heartsTotal ?? 8})</span>
                  <span className="font-semibold text-amber-200">+{result.breakdown.hearts} pts</span>
                </div>
                {result.breakdown.interactions > 0 && (
                  <div className="flex justify-between">
                    <span>🎢 Aventuras & Interações</span>
                    <span className="font-semibold text-amber-200">+{result.breakdown.interactions} pts</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t border-white/10">
                  <span>🏁 Conclusão da Fase</span>
                  <span className="font-semibold text-gold">+{result.breakdown.completion} pts</span>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {result.newMedals.map((m) => (
                <span key={m} className="glass rounded-full px-4 py-1.5 text-xs border border-gold/40">
                  🏅 {medals[m]?.title || "Conquista"}
                </span>
              ))}
            </div>

            {result.chapter === 14 && (
              <div className="mt-6 p-4 glass rounded-2xl border border-gold/50 text-left">
                <p className="text-xs md:text-sm text-foreground/90 italic leading-relaxed">{endingMessage}</p>
                <div className="mt-3 text-right font-display text-gold text-xs">
                  {effectiveNames.hero}, {effectiveNames.heroine}, {effectiveNames.twin1}, {effectiveNames.twin2} e {effectiveNames.youngest}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col items-center gap-3">
              {result.chapter < 14 ? (
                <MenuBtn
                  primary
                  onClick={() => {
                    click();
                    playChapter(result.chapter + 1);
                  }}
                >
                  Próxima Fase ({result.chapter + 1}) ▶
                </MenuBtn>
              ) : (
                <MenuBtn
                  primary
                  onClick={() => {
                    click();
                    setScreen("gallery");
                  }}
                >
                  Ver Álbum de Memórias Completo
                </MenuBtn>
              )}
              <MenuBtn
                onClick={() => {
                  click();
                  playChapter(result.chapter);
                }}
              >
                Jogar Fase Novamente ↺
              </MenuBtn>
              <MenuBtn
                onClick={() => {
                  click();
                  setScreen("chapters");
                }}
              >
                Escolher Outra Fase
              </MenuBtn>
              <MenuBtn
                onClick={() => {
                  click();
                  setScreen("title");
                }}
              >
                Menu Principal
              </MenuBtn>
            </div>
          </div>
        )}

        {/* Modal de confirmação para Novo Jogo / Apagar Progresso */}
        {confirmModal && (
          <div className="fixed inset-0 bg-night/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in">
            <div className="glass max-w-sm w-full rounded-3xl p-6 text-center border-2 border-gold/60 shadow-2xl animate-in zoom-in-95">
              <div className="text-4xl mb-2">{confirmModal === "newGame" ? "📖" : "⚠️"}</div>
              <h3 className="font-display text-xl font-bold text-gold">
                {confirmModal === "newGame" ? "Iniciar Novo Jogo?" : "Apagar Progresso?"}
              </h3>
              <p className="mt-2 text-xs md:text-sm text-foreground/90 leading-relaxed">
                {confirmModal === "newGame"
                  ? `Você já desbloqueou até a Fase ${save.unlocked}. Começar do zero apagará seu progresso, memórias e medalhas atuais.`
                  : "Todas as fases desbloqueadas, lembranças, medalhas e pontuações serão apagadas."}
              </p>
              <div className="mt-5 flex flex-col gap-2.5 items-center">
                <MenuBtn
                  primary
                  onClick={() => {
                    const mode = confirmModal;
                    setConfirmModal(null);
                    click();
                    if (mode === "newGame") {
                      playChapter(1, true);
                    } else {
                      update(() => ({
                        ...defaultSave(),
                        volume: save.volume,
                        musicVolume: save.musicVolume,
                        sfxVolume: save.sfxVolume,
                        muted: save.muted,
                      }));
                    }
                  }}
                >
                  {confirmModal === "newGame" ? "Confirmar Novo Jogo" : "Sim, Apagar Tudo"}
                </MenuBtn>
                <MenuBtn
                  onClick={() => {
                    click();
                    setConfirmModal(null);
                  }}
                >
                  Cancelar
                </MenuBtn>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Minigame Interativo do Celular no Carro (Fase 4 - O Pedido de Noivado)
function PhoneMinigame({
  onComplete,
  onClose,
}: {
  onComplete: () => void;
  onClose: () => void;
}) {
  const [part1, setPart1] = useState<string | null>(null);
  const [part2, setPart2] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [typing, setTyping] = useState(false);
  const [replied, setReplied] = useState(false);

  const fullMessage = `${part1 || ""} ${part2 || ""} 💍 Quer casar comigo e construir uma vida inteira juntos?`.trim();

  const handleSend = () => {
    setSent(true);
    setTyping(true);
    audio.sfx("snap");
    setTimeout(() => {
      setTyping(false);
      setReplied(true);
      audio.sfx("success");
    }, 1800);
  };

  return (
    <div className="fixed inset-0 bg-night/85 backdrop-blur-md flex items-center justify-center p-3 z-50 animate-in fade-in">
      <div className="w-full max-w-sm rounded-[38px] bg-slate-900 border-4 border-slate-700 shadow-2xl overflow-hidden flex flex-col h-[580px] max-h-[92vh] relative">
        {/* Barra Superior do Smartphone */}
        <div className="bg-slate-950 px-5 py-2 flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800">
          <span>20:15</span>
          <div className="w-20 h-3.5 bg-slate-900 rounded-full mx-auto" />
          <div className="flex items-center gap-1">
            <span>4G</span>
            <span>📶</span>
            <span>🔋</span>
          </div>
        </div>

        {/* Cabeçalho do Chat com Danelle */}
        <div className="bg-slate-800/90 px-4 py-2.5 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gold/20 flex items-center justify-center text-lg border border-gold/40">
              💛
            </div>
            <div>
              <div className="font-bold text-sm text-foreground flex items-center gap-1.5">
                Danelle <span className="text-[10px] text-amber-300">💍 Amor</span>
              </div>
              <div className="text-[11px] text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
                online
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded">
            ✕
          </button>
        </div>

        {/* Área de Mensagens / Conversa */}
        <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-gradient-to-b from-slate-900 to-slate-950 text-xs">
          <div className="text-center my-1 text-[10px] text-slate-500">
            Dentro do carro ao entardecer
          </div>

          {!sent ? (
            <div className="space-y-3 animate-in fade-in">
              <div className="bg-slate-800/80 p-2.5 rounded-2xl border border-slate-700 text-slate-200">
                <p className="font-semibold text-gold mb-1">Passo 1: Como começar a declaração?</p>
                <div className="space-y-1.5 mt-2">
                  <button
                    onClick={() => setPart1("Danelle, meu amor... desde que te conheci, tudo ganhou um novo sentido.")}
                    className={`w-full text-left p-2 rounded-xl transition border text-[11px] ${
                      part1?.includes("novo sentido") ? "bg-gold/20 border-gold text-gold font-medium" : "bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    "Danelle, meu amor... desde que te conheci, tudo ganhou um novo sentido."
                  </button>
                  <button
                    onClick={() => setPart1("Danelle... cada momento ao seu lado é a certeza do que Deus preparou para nós.")}
                    className={`w-full text-left p-2 rounded-xl transition border text-[11px] ${
                      part1?.includes("Deus preparou") ? "bg-gold/20 border-gold text-gold font-medium" : "bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    "Danelle... cada momento ao seu lado é a certeza do que Deus preparou para nós."
                  </button>
                </div>
              </div>

              {part1 && (
                <div className="bg-slate-800/80 p-2.5 rounded-2xl border border-slate-700 text-slate-200 animate-in fade-in">
                  <p className="font-semibold text-gold mb-1">Passo 2: Qual promessa fazer?</p>
                  <div className="space-y-1.5 mt-2">
                    <button
                      onClick={() => setPart2("Quero construir uma família e caminhar de mãos dadas com você para sempre.")}
                      className={`w-full text-left p-2 rounded-xl transition border text-[11px] ${
                        part2?.includes("família") ? "bg-gold/20 border-gold text-gold font-medium" : "bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      "Quero construir uma família e caminhar de mãos dadas com você para sempre."
                    </button>
                    <button
                      onClick={() => setPart2("Você é minha melhor companheira e a pessoa com quem quero viver todos os meus dias.")}
                      className={`w-full text-left p-2 rounded-xl transition border text-[11px] ${
                        part2?.includes("companheira") ? "bg-gold/20 border-gold text-gold font-medium" : "bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      "Você é minha melhor companheira e a pessoa com quem quero viver todos os meus dias."
                    </button>
                  </div>
                </div>
              )}

              {part1 && part2 && (
                <div className="bg-emerald-950/40 p-2.5 rounded-2xl border border-emerald-500/40 text-emerald-200 animate-in fade-in">
                  <span className="font-bold text-amber-300 block mb-1">Passo 3: A pergunta mais importante da vida:</span>
                  <p className="italic text-[11px]">"💍 Quer casar comigo e construir uma vida inteira juntos?"</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3 animate-in fade-in">
              {/* Mensagem enviada por Eduardo */}
              <div className="flex justify-end">
                <div className="max-w-[85%] bg-emerald-600 text-white p-3 rounded-2xl rounded-tr-none shadow-md text-[11px] leading-relaxed">
                  <p>{fullMessage}</p>
                  <span className="text-[9px] text-emerald-200 block text-right mt-1">20:16 ✓✓</span>
                </div>
              </div>

              {/* Indicador de digitando */}
              {typing && (
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] italic bg-slate-800/60 px-3 py-1.5 rounded-full w-fit animate-pulse">
                  <span>Danelle está digitando</span>
                  <span className="flex gap-0.5">
                    <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce" />
                    <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce delay-100" />
                    <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce delay-200" />
                  </span>
                </div>
              )}

              {/* Resposta emocionante de Danelle */}
              {replied && (
                <div className="flex justify-start animate-in zoom-in-95">
                  <div className="max-w-[90%] bg-amber-500/20 border-2 border-gold text-foreground p-3.5 rounded-2xl rounded-tl-none shadow-lg text-[11px] leading-relaxed">
                    <span className="font-bold text-gold block mb-1">Danelle respondeu:</span>
                    <p className="font-medium text-white text-xs">
                      "SIM! Mil vezes SIM, meu amor! Eu aceito de todo o meu coração construir a nossa vida juntos! 💍💛✨"
                    </p>
                    <span className="text-[9px] text-gold/70 block text-right mt-1">20:17</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Barra Inferior com Botão de Ação */}
        <div className="bg-slate-950 p-3 border-t border-slate-800">
          {!sent ? (
            <button
              disabled={!part1 || !part2}
              onClick={handleSend}
              className={`w-full py-2.5 rounded-full font-display font-bold text-sm transition flex items-center justify-center gap-2 ${
                part1 && part2
                  ? "bg-gold text-night shadow-gold hover:scale-[1.02] active:scale-95 cursor-pointer"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed"
              }`}
            >
              <span>Enviar Pedido de Noivado</span> ✈️
            </button>
          ) : replied ? (
            <button
              onClick={onComplete}
              className="w-full py-2.5 rounded-full bg-gold text-night font-display font-bold text-sm shadow-gold hover:scale-[1.02] active:scale-95 transition flex items-center justify-center gap-2 animate-bounce"
            >
              <span>Celebrar o Noivado! 💍</span>
            </button>
          ) : (
            <div className="text-center text-xs text-slate-400 py-1 font-sans">
              Aguardando a resposta de Danelle... 💛
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TouchControls({
  bridge,
  showSwitch,
  canSwitch,
  onSwitch,
}: {
  bridge: Bridge;
  showSwitch?: boolean;
  canSwitch?: boolean;
  onSwitch?: () => void;
}) {
  const [sprint, setSprint] = useState(false);

  const toggleSprint = () => {
    const next = !sprint;
    setSprint(next);
    bridge.input.run = next;
  };

  const hold = (k: keyof Bridge["input"]) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      bridge.input[k] = true;
    },
    onPointerUp: () => (bridge.input[k] = false),
    onPointerLeave: () => (bridge.input[k] = false),
    onPointerCancel: () => (bridge.input[k] = false),
  });
  const b =
    "glass rounded-full w-16 h-16 md:w-14 md:h-14 text-2xl flex items-center justify-center active:scale-90 touch-none shadow-lg border border-gold/30";
  return (
    <div className="absolute bottom-4 inset-x-4 flex justify-between items-end lg:hidden z-30 pointer-events-auto">
      <div className="flex gap-2.5 items-end">
        <button className={b} {...hold("left")} aria-label="Esquerda">
          ◀
        </button>
        <button className={b} {...hold("right")} aria-label="Direita">
          ▶
        </button>
        <button
          onClick={toggleSprint}
          aria-label="Correr"
          className={`rounded-full w-12 h-12 text-lg flex items-center justify-center active:scale-90 touch-none shadow-lg border transition ${
            sprint ? "bg-gold text-night border-gold font-bold" : "glass border-gold/30 text-foreground"
          }`}
        >
          ⚡
        </button>
      </div>
      <div className="flex gap-2.5 items-end">
        {showSwitch && (
          <button
            onClick={onSwitch}
            disabled={!canSwitch}
            aria-label={companionText.switch}
            className="glass rounded-full w-12 h-12 text-lg flex items-center justify-center active:scale-90 touch-none shadow-lg border border-gold/30 text-gold disabled:opacity-40"
          >
            ⇄
          </button>
        )}
        <button className={b} {...hold("act")} aria-label="Interagir">
          ✋
        </button>
        <button className={`${b} w-20 h-20 text-3xl`} {...hold("jump")} aria-label="Pular">
          ⤒
        </button>
      </div>
    </div>
  );
}

function VolumeControl({ save, update }: { save: Save; update: (f: (s: Save) => Save) => void }) {
  const setAudio = (musicVol: number, sfxVol: number, muted: boolean) => {
    audio.setVolumes(musicVol, sfxVol, muted);
    update((s) => ({ ...s, volume: musicVol, musicVolume: musicVol, sfxVolume: sfxVol, muted }));
  };
  return (
    <div className="glass rounded-2xl p-4 w-full max-w-xs border border-gold/20 space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-display text-sm text-foreground font-semibold">Áudio</span>
        <button
          onClick={() => setAudio(save.musicVolume, save.sfxVolume, !save.muted)}
          aria-label={save.muted ? "Ativar som" : "Silenciar"}
          className="text-xl px-2 py-0.5 rounded-lg hover:bg-white/10"
        >
          {save.muted ? "🔇 Mudo" : "🔊 Som"}
        </button>
      </div>
      <label className="flex items-center gap-2.5">
        <span className="w-16 text-gold font-semibold">🎵 Música</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={save.musicVolume}
          onChange={(e) => setAudio(Number(e.target.value), save.sfxVolume, false)}
          className="flex-1 accent-[var(--gold)] cursor-pointer"
          aria-label="Volume da música"
        />
      </label>
      <label className="flex items-center gap-2.5">
        <span className="w-16 text-gold font-semibold">✨ Efeitos</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={save.sfxVolume}
          onChange={(e) => setAudio(save.musicVolume, Number(e.target.value), false)}
          className="flex-1 accent-[var(--gold)] cursor-pointer"
          aria-label="Volume dos efeitos"
        />
      </label>
    </div>
  );
}

function AdminPanel({
  custom,
  chapters,
  memories,
  onChange,
  onReset,
  back,
}: {
  custom: FamilyCustomizations;
  chapters: { n: number; title: string; subtitle: string; objective: string }[];
  memories: Memory[];
  onChange: (next: FamilyCustomizations) => void;
  onReset: () => void;
  back: () => void;
}) {
  const effectiveNames = getEffectiveNames(custom);
  const [status, setStatus] = useState("");
  const nameEntries: [keyof typeof names, string][] = [
    ["hero", "Protagonista (Eduardo)"],
    ["heroine", "Protagonista (Danelle)"],
    ["cousin", "Prima (Mariana)"],
    ["twin1", "Gêmeo 1 (Davi)"],
    ["twin2", "Gêmeo 2 (Miguel)"],
    ["youngest", "Caçula (Daniel)"],
  ];

  return (
    <Panel title={uiExtrasText.adminTitle} back={back}>
      <p className="text-xs text-muted-foreground w-full max-w-lg mb-2">{uiExtrasText.adminSubtitle}</p>
      {status && <p role="status" className="text-xs text-gold font-semibold w-full max-w-lg">{status}</p>}

      <div className="glass rounded-2xl p-4 w-full max-w-lg border border-gold/25 space-y-2.5">
        <div className="font-display text-sm font-bold text-gold">Nomes da Família</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {nameEntries.map(([key, label]) => (
            <label key={key} className="text-left text-[11px] text-muted-foreground space-y-1">
              <span>{label}</span>
              <input
                type="text"
                value={effectiveNames[key]}
                onChange={(e) => {
                  onChange({ ...custom, names: { ...(custom.names || {}), [key]: e.target.value } });
                  setStatus("Alterações salvas automaticamente neste aparelho.");
                }}
                className="w-full rounded-lg bg-slate-900/80 border border-white/15 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-gold"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="glass rounded-2xl p-4 w-full max-w-lg border border-gold/25 space-y-3">
        <div className="font-display text-sm font-bold text-gold">Capítulos (1 a 14)</div>
        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
          {chapters.map((c) => (
            <div key={c.n} className="border-b border-white/10 pb-2.5 space-y-1.5 text-left">
              <div className="text-xs font-bold text-gold">Fase {c.n}</div>
              <input
                type="text"
                value={c.title}
                aria-label={`Título da fase ${c.n}`}
                onChange={(e) => {
                  onChange({
                    ...custom,
                    chapters: {
                      ...(custom.chapters || {}),
                      [c.n]: { ...(custom.chapters?.[c.n] || {}), title: e.target.value },
                    },
                  });
                  setStatus("Alterações salvas automaticamente neste aparelho.");
                }}
                className="w-full rounded-lg bg-slate-900/80 border border-white/15 px-2.5 py-1 text-xs text-foreground"
              />
              <input
                type="text"
                value={c.objective}
                aria-label={`Objetivo da fase ${c.n}`}
                onChange={(e) => {
                  onChange({
                    ...custom,
                    chapters: {
                      ...(custom.chapters || {}),
                      [c.n]: { ...(custom.chapters?.[c.n] || {}), objective: e.target.value },
                    },
                  });
                  setStatus("Alterações salvas automaticamente neste aparelho.");
                }}
                className="w-full rounded-lg bg-slate-900/80 border border-white/15 px-2.5 py-1 text-[11px] text-muted-foreground"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="glass rounded-2xl p-4 w-full max-w-lg border border-gold/25 space-y-3">
        <div className="font-display text-sm font-bold text-gold">Textos do Álbum de Memórias</div>
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {memories.map((m) => (
            <div key={m.id} className="border-b border-white/10 pb-2.5 space-y-1.5 text-left">
              <div className="text-xs font-bold text-gold">{m.emoji} {m.title}</div>
              <input
                type="text"
                value={m.title}
                aria-label={`Título da memória ${m.id}`}
                onChange={(e) => {
                  onChange({
                    ...custom,
                    memories: {
                      ...(custom.memories || {}),
                      [m.id]: { ...(custom.memories?.[m.id] || {}), title: e.target.value },
                    },
                  });
                  setStatus("Alterações salvas automaticamente neste aparelho.");
                }}
                className="w-full rounded-lg bg-slate-900/80 border border-white/15 px-2.5 py-1 text-xs text-foreground"
              />
              <textarea
                rows={2}
                value={m.text}
                aria-label={`Texto da memória ${m.id}`}
                onChange={(e) => {
                  onChange({
                    ...custom,
                    memories: {
                      ...(custom.memories || {}),
                      [m.id]: { ...(custom.memories?.[m.id] || {}), text: e.target.value },
                    },
                  });
                  setStatus("Alterações salvas automaticamente neste aparelho.");
                }}
                className="w-full rounded-lg bg-slate-900/80 border border-white/15 px-2.5 py-1 text-[11px] text-foreground"
              />
            </div>
          ))}
        </div>
      </div>

      <MenuBtn
        onClick={() => {
          onReset();
          setStatus("Textos e nomes restaurados para o padrão original.");
        }}
      >
        Restaurar Padrão Original
      </MenuBtn>
    </Panel>
  );
}

function Progress({ save }: { save: Save }) {
  const statsCount = Object.keys(save.chapterStats || {}).length;
  const done = Math.min(14, Math.max(statsCount, save.medals.includes("c14-continua") ? 14 : save.unlocked - 1));
  return (
    <div className="mt-8 max-w-xs mx-auto">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Progresso da Família</span>
        <span className="text-gold font-semibold">{done}/14 fases</span>
      </div>
      <div className="h-2 rounded-full bg-muted mt-1.5 overflow-hidden border border-gold/20">
        <div className="h-full bg-gold transition-all duration-500" style={{ width: `${(done / 14) * 100}%` }} />
      </div>
    </div>
  );
}

function MenuBtn({ children, onClick, primary, icon, ariaLabel }: { children: React.ReactNode; onClick: () => void; primary?: boolean; icon?: boolean; ariaLabel?: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      className={icon ? "inline-flex items-center justify-center w-12 h-12 text-3xl text-gold rounded-full touch-manipulation select-none transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-gold" : `w-72 max-w-full rounded-full px-6 py-3 font-display text-base md:text-lg transition-transform hover:scale-105 active:scale-95 shadow-md border ${
        primary ? "bg-gold text-night font-bold shadow-gold border-gold" : "glass border-gold/30 hover:border-gold/60 text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Panel({ title, back, children }: { title: string; back: () => void; children: React.ReactNode }) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 text-left w-full">
      <button onClick={back} className="text-gold hover:text-gold/80 mb-4 inline-flex items-center gap-1 font-semibold text-sm">
        ← Voltar
      </button>
      <h2 className="font-display text-2xl md:text-3xl mb-4 font-bold text-foreground">{title}</h2>
      <div className="flex flex-col gap-3 items-center max-h-[70vh] overflow-y-auto pr-1 pb-4">{children}</div>
    </div>
  );
}

function Overlay({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 bg-night/80 backdrop-blur-md flex flex-col items-center justify-center gap-4 z-50">
      <h2 className="font-display text-4xl text-gold font-bold">{title}</h2>
      {children}
    </div>
  );
}

function Stars() {
  const [s] = useState(() => Array.from({ length: 60 }, (_, i) => ({ i, x: (i * 37) % 100, y: (i * 53) % 70, d: (i % 6) * 0.5 })));
  return (
    <div className="absolute inset-0 pointer-events-none">
      {s.map((p) => (
        <span key={p.i} className="star" style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${p.d}s` }} />
      ))}
    </div>
  );
}
