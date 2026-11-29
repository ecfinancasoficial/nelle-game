import { useEffect, useMemo, useRef, useState } from "react";
import { audio } from "./audio";
import type { Bridge, GameEvent, Line, CollectItem } from "./bridge";
import { albumMemories, chapters, endingMessage, medals, names, type Memory } from "./content";
import { addUnique, defaultSave, loadSave, writeSave, type Save } from "./save";
import { PhaserStage } from "./PhaserStage";

type Screen = "title" | "chapters" | "gallery" | "settings" | "play" | "complete";

export function GameApp() {
  const [save, setSave] = useState<Save>(defaultSave);
  const [screen, setScreen] = useState<Screen>("title");
  const [currentChapter, setCurrentChapter] = useState(1);
  const [hud, setHud] = useState({
    collected: 0,
    total: 4,
    hearts: 0,
    heartsTotal: 8,
    score: 0,
    objective: "",
    targetX: 0,
    playerX: 0,
  });
  const [dialog, setDialog] = useState<{ id: string; lines: Line[]; i: number } | null>(null);
  const [toast, setToast] = useState<{ emoji: string; title: string; desc: string } | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [result, setResult] = useState<{ chapter: number; score: number; newMedals: string[]; memoryTitle?: string } | null>(null);
  const [paused, setPaused] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const gameRef = useRef<{
    events: { emit: (n: string, ...a: unknown[]) => void };
    scene: { start: (key: string, data?: unknown) => void; stop: (key: string) => void; getScene: (key: string) => unknown };
    registry: { set: (k: string, v: unknown) => void };
  } | null>(null);

  const blockedRef = useRef(false);
  blockedRef.current = !!dialog || paused;

  useEffect(() => {
    const s = loadSave();
    setSave(s);
    audio.setVolume(s.volume, s.muted);
  }, []);

  const update = (fn: (s: Save) => Save) =>
    setSave((s) => {
      const n = fn(s);
      writeSave(n);
      return n;
    });

  const activeChapData = useMemo(() => chapters.find((c) => c.n === currentChapter) || chapters[0]!, [currentChapter]);

  const handler = useRef<(e: GameEvent) => void>(() => {});
  handler.current = (e) => {
    if (e.type === "hud") {
      setHud({
        collected: e.collected,
        total: e.total,
        hearts: e.hearts,
        heartsTotal: e.heartsTotal,
        score: e.score,
        objective: e.objective || "",
        targetX: e.targetX || 0,
        playerX: e.playerX || 0,
      });
    }

    if (e.type === "sfx") audio.sfx(e.name);
    if (e.type === "dialog") setDialog({ id: e.id, lines: e.lines, i: 0 });

    // UX: Notificação clara ao coletar cada item
    if (e.type === "collect") {
      const item: CollectItem = e.item;
      update((s) => ({ ...s, memories: addUnique(s.memories, item.id) }));
      setToast({ emoji: item.emoji, title: item.title, desc: item.desc });

      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setToast(null), 3600);
    }

    if (e.type === "complete") {
      const chNum = e.chapter || currentChapter;
      const mem = albumMemories.find((m) => m.chapter === chNum) || albumMemories[0]!;
      const medalKey = `c${chNum}-${chNum === 1 ? "festa" : chNum === 2 ? "beijo" : chNum === 3 ? "parque" : chNum === 4 ? "noivado" : chNum === 5 ? "casamento" : chNum === 6 ? "bahia" : chNum === 7 ? "viagens" : chNum === 8 ? "recife" : chNum === 9 ? "gemeos" : chNum === 10 ? "disney" : chNum === 11 ? "daniel" : chNum === 12 ? "joaopessoa" : chNum === 13 ? "rotina" : "continua"}`;

      const newMeds = [medalKey, ...(e.hearts >= e.heartsTotal ? ["c-coracoes"] : [])];

      update((s) => ({
        ...s,
        unlocked: Math.max(s.unlocked, Math.min(14, chNum + 1)),
        score: Math.max(s.score, e.score),
        memories: addUnique(s.memories, mem.id),
        medals: newMeds.reduce((l, m) => addUnique(l, m), s.medals),
      }));

      setResult({
        chapter: chNum,
        score: e.score,
        newMedals: newMeds,
        memoryTitle: mem.title,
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

  const advance = () => {
    if (!dialog) return;
    if (dialog.i + 1 < dialog.lines.length) {
      setDialog({ ...dialog, i: dialog.i + 1 });
    } else {
      const id = dialog.id;
      setDialog(null);
      gameRef.current?.events.emit("dialogClosed", id);
    }
  };

  useEffect(() => {
    if (screen !== "play") return;
    const k = (e: KeyboardEvent) => {
      if (dialog && ["Enter", " ", "e", "E"].includes(e.key)) {
        e.preventDefault();
        advance();
      }
      if (e.key === "Escape" || e.key === "p") setPaused((p) => !p);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const startChapterMusic = (chapNum: number) => {
    if (chapNum === 5) {
      audio.startMusic("rock");
    } else if (chapNum === 3 || chapNum === 10 || chapNum === 13) {
      audio.startMusic("playful");
    } else if (chapNum === 12) {
      audio.startMusic("sacred");
    } else {
      audio.startMusic("romantic");
    }
  };

  const playChapter = (chapNum: number, fresh = false) => {
    setCurrentChapter(chapNum);
    startChapterMusic(chapNum);
    if (fresh) {
      update(() => ({ ...defaultSave(), started: true, volume: save.volume, muted: save.muted }));
    } else {
      update((s) => ({ ...s, started: true }));
    }
    setPaused(false);
    setDialog(null);
    setToast(null);
    setScreen("play");
  };

  const click = () => audio.sfx("heart");

  if (screen === "play")
    return (
      <div className="fixed inset-0 bg-night select-none overflow-hidden">
        <PhaserStage chapter={currentChapter} bridge={bridge} onGame={(g) => (gameRef.current = g)} />

        {/* HUD superior com indicador de fase e waypoint de objetivo */}
        <div className="absolute top-0 inset-x-0 flex items-start justify-between p-3 md:p-5 pointer-events-none z-30">
          <div className="glass rounded-2xl px-4 py-2.5 text-sm md:text-base max-w-md shadow-xl border border-gold/30">
            <div className="flex items-center justify-between gap-3">
              <span className="font-display text-gold font-bold">
                Fase {activeChapData.n} · {activeChapData.title}
              </span>
              <span className="text-xs text-muted-foreground">{activeChapData.place}</span>
            </div>

            <div className="mt-1 flex items-center justify-between text-xs text-foreground/90">
              <span>Lembranças: {hud.collected}/{hud.total}</span>
              <span className="text-gold">💛 {hud.hearts}/{hud.heartsTotal}</span>
            </div>

            {/* Waypoint / Guia de Objetivo em tempo real */}
            {hud.objective && (
              <div className="mt-1.5 pt-1 border-t border-white/10 flex items-center justify-between text-xs text-gold font-semibold">
                <span>🎯 {hud.objective}</span>
                {hud.targetX > 0 && hud.playerX > 0 && Math.abs(hud.targetX - hud.playerX) > 180 && (
                  <span className="bg-gold/20 px-2 py-0.5 rounded-full text-amber-200 animate-pulse text-[11px]">
                    {hud.targetX > hud.playerX
                      ? `→ ${Math.round((hud.targetX - hud.playerX) / 10)}m`
                      : `← ${Math.round((hud.playerX - hud.targetX) / 10)}m`}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2 pointer-events-auto">
            <div className="glass rounded-2xl px-4 py-2 font-display text-gold font-bold shadow-lg border border-gold/30">
              {hud.score} pts
            </div>
            <button
              onClick={() => setPaused(true)}
              className="glass rounded-2xl px-4 py-2 hover:scale-105 active:scale-95 transition shadow-lg border border-gold/30"
              aria-label="Pausar"
            >
              ❚❚
            </button>
          </div>
        </div>

        {/* Notificação Toast animada ao coletar item */}
        {toast && (
          <div className="absolute top-24 left-1/2 -translate-x-1/2 glass rounded-2xl px-5 py-3 font-display animate-in fade-in zoom-in slide-in-from-top-3 z-40 max-w-sm w-[90%] text-center border-2 border-gold/60 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">{toast.emoji}</span>
              <span className="font-bold text-base text-gold">{toast.title}</span>
            </div>
            <p className="mt-1 text-xs text-foreground/90 leading-relaxed font-sans">{toast.desc}</p>
          </div>
        )}

        {/* Controles para Celular / Tablet */}
        <TouchControls bridge={bridge} />

        {/* Caixa de Diálogo */}
        {dialog && (
          <button
            onClick={advance}
            className="absolute bottom-28 md:bottom-8 left-1/2 -translate-x-1/2 w-[94%] max-w-3xl glass rounded-3xl p-5 md:p-6 text-left animate-in slide-in-from-bottom-4 shadow-2xl z-40 border border-gold/40 hover:border-gold/70 transition"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-gold text-lg md:text-xl font-bold">{dialog.lines[dialog.i]!.who}</span>
              <span className="text-xs text-muted-foreground">
                {dialog.i + 1}/{dialog.lines.length}
              </span>
            </div>
            <p className="mt-2 text-base md:text-lg leading-relaxed text-foreground">{dialog.lines[dialog.i]!.text}</p>
            <div className="mt-3 text-right text-xs text-gold/90 flex items-center justify-end gap-1 font-semibold">
              <span>Toque ou pressione Enter para continuar</span> ▸
            </div>
          </button>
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

  return (
    <div className="min-h-screen title-bg text-foreground flex items-center justify-center p-4 overflow-hidden relative">
      <Stars />
      <div className="relative w-full max-w-2xl text-center z-10 py-6">
        {screen === "title" && (
          <div className="animate-in fade-in duration-1000">
            <div className="text-gold tracking-[0.35em] text-xs md:text-sm uppercase font-semibold">
              {names.hero} & {names.heroine}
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
                  playChapter(1, true);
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
            </div>

            <Progress save={save} />
          </div>
        )}

        {screen === "chapters" && (
          <Panel title="Capítulos da Nossa Vida" back={() => setScreen("title")}>
            <div className="grid gap-3 w-full">
              {chapters.map((c) => {
                const open = c.n <= save.unlocked;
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
                    </div>
                    <div className="text-sm font-semibold">{open ? "▶ Jogar" : "🔒"}</div>
                  </button>
                );
              })}
            </div>
          </Panel>
        )}

        {screen === "gallery" && (
          <Panel title="Nosso Álbum de Memórias" back={() => setScreen("title")}>
            <p className="text-xs md:text-sm text-muted-foreground mb-4">
              Clique em qualquer lembrança desbloqueada para ler todos os detalhes com carinho.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {albumMemories.map((m) => {
                const got = save.memories.includes(m.id) || m.chapter < save.unlocked;
                return (
                  <button
                    key={m.id}
                    disabled={!got}
                    onClick={() => got && setSelectedMemory(m)}
                    className={`glass rounded-2xl p-4 text-left border transition ${
                      got ? "border-gold/40 hover:border-gold hover:scale-[1.02] cursor-pointer" : "opacity-40 border-transparent cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{got ? m.emoji : "❔"}</span>
                      {m.year && <span className="text-xs px-2 py-0.5 rounded-full bg-gold/20 text-gold font-bold">{m.year}</span>}
                    </div>
                    <div className="font-display font-bold mt-2 text-foreground">{got ? m.title : "Lembrança Bloqueada"}</div>
                    <div className="text-xs text-gold">{got ? m.subtitle : "Conclua a fase"}</div>
                    {got && <p className="text-xs text-muted-foreground mt-2 leading-relaxed line-clamp-2">{m.text}</p>}
                  </button>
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
        )}

        {/* Modal de Leitura Detalhada da Lembrança */}
        {selectedMemory && (
          <div className="fixed inset-0 bg-night/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in">
            <div className="glass max-w-md w-full rounded-3xl p-6 text-center border-2 border-gold shadow-2xl animate-in zoom-in-95">
              <div className="text-5xl mb-2">{selectedMemory.emoji}</div>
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
                <li><strong className="text-gold">Pular:</strong> Espaço, Seta Cima ou tecla W</li>
                <li><strong className="text-gold">Correr:</strong> Tecla Shift</li>
                <li><strong className="text-gold">Interagir:</strong> Tecla E ou Enter</li>
                <li><strong className="text-gold">Pausar:</strong> Tecla Esc ou P</li>
                <li><strong className="text-gold">Celular / Toque:</strong> Botões direcionais e de ação na tela</li>
              </ul>
            </div>
            <MenuBtn
              onClick={() => {
                if (confirm("Deseja realmente apagar todo o progresso do jogo?")) {
                  update(() => ({ ...defaultSave(), volume: save.volume, muted: save.muted }));
                }
              }}
            >
              Apagar Progresso
            </MenuBtn>
          </Panel>
        )}

        {screen === "complete" && result && (
          <div className="animate-in fade-in zoom-in duration-700 max-w-lg mx-auto">
            <div className="text-6xl">💛</div>
            <h2 className="font-display text-3xl md:text-4xl mt-3 title-glow font-bold">Fase {result.chapter} Concluída!</h2>
            {result.memoryTitle && <p className="mt-2 text-gold font-display text-lg">Nova memória: {result.memoryTitle}</p>}
            <div className="font-display text-3xl text-gold mt-4 font-bold">{result.score} pontos</div>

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
                  Eduardo, Danelle, Davi, Miguel e Daniel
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
      </div>
    </div>
  );
}

function TouchControls({ bridge }: { bridge: Bridge }) {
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
      <div className="flex gap-3">
        <button className={b} {...hold("left")} aria-label="Esquerda">
          ◀
        </button>
        <button className={b} {...hold("right")} aria-label="Direita">
          ▶
        </button>
      </div>
      <div className="flex gap-3">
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
  const set = (v: number, m: boolean) => {
    audio.setVolume(v, m);
    update((s) => ({ ...s, volume: v, muted: m }));
  };
  return (
    <div className="glass rounded-2xl p-4 flex items-center gap-3 w-full max-w-xs border border-gold/20">
      <button onClick={() => set(save.volume, !save.muted)} aria-label="Silenciar" className="text-2xl">
        {save.muted ? "🔇" : "🔊"}
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={save.volume}
        onChange={(e) => set(Number(e.target.value), false)}
        className="flex-1 accent-[var(--gold)] cursor-pointer"
        aria-label="Volume"
      />
    </div>
  );
}

function Progress({ save }: { save: Save }) {
  const done = Math.min(save.unlocked - 1, 14);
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

function MenuBtn({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`w-72 max-w-full rounded-full px-6 py-3 font-display text-base md:text-lg transition-transform hover:scale-105 active:scale-95 shadow-md border ${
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
