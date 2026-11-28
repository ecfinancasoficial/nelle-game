import { useEffect, useMemo, useRef, useState } from "react";
import { audio } from "./audio";
import type { Bridge, GameEvent, Line } from "./bridge";
import { chapters, endingMessage, firstMemory, medals, names, phase1Items } from "./content";
import { addUnique, defaultSave, loadSave, writeSave, type Save } from "./save";
import { PhaserStage } from "./PhaserStage";

type Screen = "title" | "chapters" | "gallery" | "settings" | "play" | "complete";
const allMemories = [...phase1Items, firstMemory];

export function GameApp() {
  const [save, setSave] = useState<Save>(defaultSave);
  const [screen, setScreen] = useState<Screen>("title");
  const [hud, setHud] = useState({ collected: 0, total: 4, hearts: 0, heartsTotal: 10, score: 0 });
  const [dialog, setDialog] = useState<{ id: string; lines: Line[]; i: number } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [result, setResult] = useState<{ score: number; newMedals: string[] } | null>(null);
  const [paused, setPaused] = useState(false);
  const gameRef = useRef<{ events: { emit: (n: string, ...a: unknown[]) => void } } | null>(null);
  const blockedRef = useRef(false);
  blockedRef.current = !!dialog || paused;

  useEffect(() => { const s = loadSave(); setSave(s); audio.setVolume(s.volume, s.muted); }, []);
  const update = (fn: (s: Save) => Save) => setSave((s) => { const n = fn(s); writeSave(n); return n; });

  const handler = useRef<(e: GameEvent) => void>(() => {});
  handler.current = (e) => {
    if (e.type === "hud") setHud(e);
    if (e.type === "sfx") audio.sfx(e.name);
    if (e.type === "dialog") setDialog({ id: e.id, lines: e.lines, i: 0 });
    if (e.type === "collect") {
      const m = phase1Items.find((x) => x.id === e.id);
      update((s) => ({ ...s, memories: addUnique(s.memories, e.id) }));
      if (m) { setToast(`${m.emoji} Lembrança: ${m.title}`); setTimeout(() => setToast(null), 2500); }
    }
    if (e.type === "complete") {
      const nm = ["c1-explorador", "c1-encontro", ...(e.hearts === e.heartsTotal ? ["c1-coracoes"] : [])];
      update((s) => ({ ...s, unlocked: Math.max(s.unlocked, 2), score: Math.max(s.score, e.score), memories: addUnique(s.memories, firstMemory.id),
        medals: nm.reduce((l, m) => addUnique(l, m), s.medals) }));
      setResult({ score: e.score, newMedals: nm }); setScreen("complete");
    }
  };
  const bridge = useMemo<Bridge>(() => ({
    input: { left: false, right: false, jump: false, act: false, run: false },
    emit: (e) => handler.current(e), blocked: () => blockedRef.current,
  }), []);

  const advance = () => {
    if (!dialog) return;
    if (dialog.i + 1 < dialog.lines.length) setDialog({ ...dialog, i: dialog.i + 1 });
    else { const id = dialog.id; setDialog(null); gameRef.current?.events.emit("dialogClosed", id); }
  };
  useEffect(() => {
    if (screen !== "play") return;
    const k = (e: KeyboardEvent) => {
      if (dialog && ["Enter", " ", "e", "E"].includes(e.key)) { e.preventDefault(); advance(); }
      if (e.key === "Escape" || e.key === "p") setPaused((p) => !p);
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  const play = (fresh: boolean) => {
    audio.startMusic();
    if (fresh) update(() => ({ ...defaultSave(), started: true, volume: save.volume, muted: save.muted }));
    setPaused(false); setDialog(null); setScreen("play");
  };
  const click = () => audio.sfx("heart");

  if (screen === "play") return (
    <div className="fixed inset-0 bg-night select-none overflow-hidden">
      <PhaserStage bridge={bridge} onGame={(g) => (gameRef.current = g)} />
      <div className="absolute top-0 inset-x-0 flex items-start justify-between p-3 md:p-5 pointer-events-none">
        <div className="glass rounded-2xl px-4 py-2 text-sm md:text-base">
          <div className="font-display text-gold">Fase 1 · O Encontro</div>
          <div>Lembranças {hud.collected}/{hud.total} · 💛 {hud.hearts}/{hud.heartsTotal}</div>
        </div>
        <div className="flex gap-2 pointer-events-auto">
          <div className="glass rounded-2xl px-4 py-2 font-display text-gold">{hud.score} pts</div>
          <button onClick={() => setPaused(true)} className="glass rounded-2xl px-4 py-2" aria-label="Pausar">❚❚</button>
        </div>
      </div>
      {toast && <div className="absolute top-24 left-1/2 -translate-x-1/2 glass rounded-full px-6 py-3 font-display text-gold animate-in fade-in zoom-in">{toast}</div>}
      <TouchControls bridge={bridge} />
      {dialog && (
        <button onClick={advance} className="absolute bottom-28 md:bottom-8 left-1/2 -translate-x-1/2 w-[92%] max-w-3xl glass rounded-3xl p-5 text-left animate-in slide-in-from-bottom-4">
          <div className="font-display text-gold text-lg">{dialog.lines[dialog.i]!.who}</div>
          <p className="mt-1 text-base md:text-lg leading-relaxed">{dialog.lines[dialog.i]!.text}</p>
          <div className="mt-2 text-right text-xs text-muted-foreground">Toque ou Enter ▸</div>
        </button>
      )}
      {paused && (
        <Overlay title="Pausa">
          <MenuBtn onClick={() => setPaused(false)}>Continuar</MenuBtn>
          <VolumeControl save={save} update={update} />
          <MenuBtn onClick={() => { setPaused(false); setScreen("title"); }}>Menu principal</MenuBtn>
        </Overlay>
      )}
    </div>
  );

  return (
    <div className="min-h-screen title-bg text-foreground flex items-center justify-center p-4 overflow-hidden relative">
      <Stars />
      <div className="relative w-full max-w-xl text-center">
        {screen === "title" && (
          <div className="animate-in fade-in duration-1000">
            <div className="text-gold tracking-[0.3em] text-xs md:text-sm uppercase">{names.hero} & {names.heroine}</div>
            <h1 className="font-display text-5xl md:text-7xl mt-3 leading-tight title-glow">Nossa História</h1>
            <div className="font-display text-xl md:text-2xl text-gold mt-2">Juntos em Todas as Fases</div>
            <p className="mt-4 text-muted-foreground">Uma história de amor, família, fé e coragem.</p>
            <div className="mt-10 flex flex-col gap-3 items-center">
              {save.started && <MenuBtn primary onClick={() => { click(); play(false); }}>Continuar</MenuBtn>}
              <MenuBtn primary={!save.started} onClick={() => { click(); play(true); }}>Novo Jogo</MenuBtn>
              <MenuBtn onClick={() => { click(); setScreen("chapters"); }}>Capítulos</MenuBtn>
              <MenuBtn onClick={() => { click(); setScreen("gallery"); }}>Galeria de Lembranças</MenuBtn>
              <MenuBtn onClick={() => { click(); setScreen("settings"); }}>Configurações</MenuBtn>
            </div>
            <Progress save={save} />
          </div>
        )}
        {screen === "chapters" && (
          <Panel title="Capítulos" back={() => setScreen("title")}>
            {chapters.map((c) => {
              const open = c.available && c.n <= save.unlocked;
              return (
                <button key={c.n} disabled={!open} onClick={() => play(false)}
                  className={`w-full glass rounded-2xl p-4 text-left flex gap-4 items-center transition ${open ? "hover:scale-[1.02]" : "opacity-50"}`}>
                  <div className="font-display text-3xl text-gold w-10">{c.n}</div>
                  <div className="flex-1"><div className="font-display text-lg">{c.title}</div><div className="text-sm text-muted-foreground">{c.subtitle}</div></div>
                  <div className="text-sm">{open ? "▶" : c.available ? "🔒" : "Em breve"}</div>
                </button>
              );
            })}
          </Panel>
        )}
        {screen === "gallery" && (
          <Panel title="Galeria de Lembranças" back={() => setScreen("title")}>
            <div className="grid grid-cols-2 gap-3">
              {allMemories.map((m) => {
                const got = save.memories.includes(m.id);
                return (
                  <div key={m.id} className={`glass rounded-2xl p-4 text-left ${got ? "" : "opacity-40"}`}>
                    <div className="text-3xl">{got ? m.emoji : "❔"}</div>
                    <div className="font-display mt-2">{got ? m.title : "Bloqueada"}</div>
                    {got && <p className="text-xs text-muted-foreground mt-1">{m.text}</p>}
                  </div>
                );
              })}
            </div>
            <h3 className="font-display text-gold mt-6 text-left">Medalhas</h3>
            <div className="grid gap-2">
              {Object.entries(medals).map(([id, m]) => (
                <div key={id} className={`glass rounded-xl p-3 text-left flex gap-3 ${save.medals.includes(id) ? "" : "opacity-40"}`}>
                  <span className="text-2xl">🏅</span><div><div className="font-display">{m.title}</div><div className="text-xs text-muted-foreground">{m.desc}</div></div>
                </div>
              ))}
            </div>
          </Panel>
        )}
        {screen === "settings" && (
          <Panel title="Configurações" back={() => setScreen("title")}>
            <VolumeControl save={save} update={update} />
            <div className="glass rounded-2xl p-4 text-left text-sm text-muted-foreground">
              <div className="font-display text-foreground mb-1">Controles</div>
              Setas / A D para andar · Espaço / W para pular · Shift para correr · E para conversar · Esc para pausar.
              No celular, use os botões na tela.
            </div>
            <MenuBtn onClick={() => { if (confirm("Apagar todo o progresso?")) { update(() => ({ ...defaultSave(), volume: save.volume, muted: save.muted })); } }}>Apagar progresso</MenuBtn>
          </Panel>
        )}
        {screen === "complete" && result && (
          <div className="animate-in fade-in zoom-in duration-700">
            <div className="text-6xl">💛</div>
            <h2 className="font-display text-4xl mt-3 title-glow">Fase 1 concluída</h2>
            <p className="mt-3 text-muted-foreground">{firstMemory.text}</p>
            <div className="font-display text-3xl text-gold mt-6">{result.score} pontos</div>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {result.newMedals.map((m) => <span key={m} className="glass rounded-full px-4 py-2 text-sm">🏅 {medals[m]?.title}</span>)}
            </div>
            <p className="mt-8 italic text-sm text-muted-foreground max-w-md mx-auto">{endingMessage.split(".").slice(-2).join(".").trim()}</p>
            <div className="mt-6 text-sm">Fase 2 – A Construção de uma Vida chega em breve.</div>
            <div className="mt-8 flex flex-col items-center gap-3">
              <MenuBtn primary onClick={() => setScreen("gallery")}>Ver lembranças</MenuBtn>
              <MenuBtn onClick={() => setScreen("title")}>Menu principal</MenuBtn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TouchControls({ bridge }: { bridge: Bridge }) {
  const hold = (k: keyof Bridge["input"]) => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); bridge.input[k] = true; },
    onPointerUp: () => (bridge.input[k] = false), onPointerLeave: () => (bridge.input[k] = false), onPointerCancel: () => (bridge.input[k] = false),
  });
  const b = "glass rounded-full w-16 h-16 md:w-14 md:h-14 text-2xl flex items-center justify-center active:scale-90 touch-none";
  return (
    <div className="absolute bottom-4 inset-x-4 flex justify-between items-end lg:hidden">
      <div className="flex gap-3"><button className={b} {...hold("left")} aria-label="Esquerda">◀</button><button className={b} {...hold("right")} aria-label="Direita">▶</button></div>
      <div className="flex gap-3"><button className={b} {...hold("act")} aria-label="Interagir">✋</button><button className={`${b} w-20 h-20`} {...hold("jump")} aria-label="Pular">⤒</button></div>
    </div>
  );
}

function VolumeControl({ save, update }: { save: Save; update: (f: (s: Save) => Save) => void }) {
  const set = (v: number, m: boolean) => { audio.setVolume(v, m); update((s) => ({ ...s, volume: v, muted: m })); };
  return (
    <div className="glass rounded-2xl p-4 flex items-center gap-3 w-full max-w-xs">
      <button onClick={() => set(save.volume, !save.muted)} aria-label="Silenciar" className="text-2xl">{save.muted ? "🔇" : "🔊"}</button>
      <input type="range" min={0} max={1} step={0.05} value={save.volume} onChange={(e) => set(Number(e.target.value), false)} className="flex-1 accent-[var(--gold)]" aria-label="Volume" />
    </div>
  );
}
function Progress({ save }: { save: Save }) {
  const done = Math.min(save.unlocked - 1, 6);
  return (
    <div className="mt-10 max-w-xs mx-auto">
      <div className="flex justify-between text-xs text-muted-foreground"><span>Progresso</span><span>{done}/6 fases</span></div>
      <div className="h-2 rounded-full bg-muted mt-1 overflow-hidden"><div className="h-full bg-gold transition-all" style={{ width: `${(done / 6) * 100}%` }} /></div>
    </div>
  );
}
function MenuBtn({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
  return <button onClick={onClick} className={`w-64 rounded-full px-6 py-3 font-display text-lg transition hover:scale-105 active:scale-95 ${primary ? "bg-gold text-night shadow-gold" : "glass"}`}>{children}</button>;
}
function Panel({ title, back, children }: { title: string; back: () => void; children: React.ReactNode }) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 text-left">
      <button onClick={back} className="text-gold mb-4">← Voltar</button>
      <h2 className="font-display text-3xl mb-5">{title}</h2>
      <div className="flex flex-col gap-3 items-center max-h-[70vh] overflow-y-auto pb-4">{children}</div>
    </div>
  );
}
function Overlay({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="absolute inset-0 bg-night/70 backdrop-blur flex flex-col items-center justify-center gap-4"><h2 className="font-display text-4xl text-gold">{title}</h2>{children}</div>;
}
function Stars() {
  const [s] = useState(() => Array.from({ length: 50 }, (_, i) => ({ i, x: (i * 37) % 100, y: (i * 53) % 60, d: (i % 5) * 0.6 })));
  return <div className="absolute inset-0 pointer-events-none">{s.map((p) => <span key={p.i} className="star" style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${p.d}s` }} />)}</div>;
}
