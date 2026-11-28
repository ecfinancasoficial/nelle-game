// Trilha e efeitos sintetizados (sem arquivos externos).
class AudioEngine {
  ctx: AudioContext | null = null; master!: GainNode; musicGain!: GainNode;
  timer: number | null = null; step = 0; vol = 0.7; muted = false;
  init() {
    if (this.ctx) { void this.ctx.resume(); return; }
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = 0.35; this.musicGain.connect(this.master);
    this.apply();
  }
  setVolume(v: number, muted: boolean) { this.vol = v; this.muted = muted; this.apply(); }
  apply() { if (this.ctx) this.master.gain.value = this.muted ? 0 : this.vol; }
  tone(freq: number, dur: number, type: OscillatorType, gain: number, dest?: AudioNode, when = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when; const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.08, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest ?? this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  startMusic() {
    this.init(); if (this.timer !== null) return;
    // I - vi - IV - V em Ré maior, arpejos suaves
    const chords = [[293.7, 370, 440], [246.9, 293.7, 370], [196, 246.9, 293.7], [220, 277.2, 329.6]];
    const tick = () => {
      const c = chords[Math.floor(this.step / 8) % 4]!; const i = this.step % 8;
      if (i === 0) c.forEach((f) => this.tone(f / 2, 3.6, "sine", 0.12, this.musicGain));
      const f = c[[0, 1, 2, 1, 2, 0, 1, 2][i]!]! * (i > 3 ? 2 : 1);
      this.tone(f, 0.9, "triangle", 0.07, this.musicGain);
      this.step++;
    };
    tick(); this.timer = window.setInterval(tick, 450);
  }
  stopMusic() { if (this.timer !== null) { clearInterval(this.timer); this.timer = null; } }
  sfx(name: string) {
    this.init();
    if (name === "jump") this.tone(520, 0.15, "square", 0.05);
    if (name === "land") this.tone(140, 0.08, "sine", 0.08);
    if (name === "heart") { this.tone(880, 0.12, "sine", 0.1); this.tone(1320, 0.18, "sine", 0.08, undefined, 0.06); }
    if (name === "collect") [660, 830, 990, 1320].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.1, undefined, i * 0.07));
    if (name === "success") [587, 740, 880, 1175, 1480].forEach((f, i) => this.tone(f, 0.8, "sine", 0.12, undefined, i * 0.12));
  }
}
export const audio = new AudioEngine();
