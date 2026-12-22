// Motor de áudio sintetizado via Web Audio API (sem dependências externas)
// Trilha sonora e efeitos sonoros gerados por síntese procedural.

type ThemeName = "romantic" | "rock" | "playful" | "sacred" | "celebration";

class AudioEngine {
  ctx: AudioContext | null = null;
  master!: GainNode;
  musicGain!: GainNode;
  sfxGain!: GainNode;
  timer: number | null = null;
  step = 0;
  vol = 0.7;
  musicVol = 0.7;
  sfxVol = 0.7;
  muted = false;
  currentTheme: ThemeName = "romantic";

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.connect(this.master);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.connect(this.master);
    this.apply();
  }

  setVolume(v: number, muted: boolean) {
    const clamped = Math.max(0, Math.min(1, v));
    this.setVolumes(clamped, clamped, muted);
  }

  setVolumes(musicVol: number, sfxVol: number, muted: boolean) {
    this.musicVol = Math.max(0, Math.min(1, musicVol));
    this.sfxVol = Math.max(0, Math.min(1, sfxVol));
    this.vol = this.musicVol;
    this.muted = muted;
    this.apply();
  }

  apply() {
    if (!this.ctx) return;
    this.master.gain.value = this.muted ? 0 : 1;
    this.musicGain.gain.value = this.musicVol * 0.34;
    this.sfxGain.gain.value = this.sfxVol;
  }

  tone(freq: number, dur: number, type: OscillatorType, gain: number, dest?: AudioNode, when = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.06, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest ?? this.sfxGain);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  noise(dur: number, gain: number, when = 0, dest?: AudioNode) {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * dur;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 800;

    const g = this.ctx.createGain();
    const t = this.ctx.currentTime + when;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    noise.connect(filter);
    filter.connect(g);
    g.connect(dest ?? this.sfxGain);
    noise.start(t);
  }

  startMusic(theme: ThemeName = "romantic") {
    this.init();
    if (this.timer !== null) {
      if (this.currentTheme === theme) return;
      this.stopMusic();
    }
    this.currentTheme = theme;
    this.step = 0;

    const tick = () => {
      if (!this.ctx) return;

      if (this.currentTheme === "rock") {
        // Homenagem instrumental de Rock Alternativo Emocional (Celebração de Casamento)
        // Acordes enérgicos inspirados no estilo rock alternativo (Ré - Dó - Sol - Si m)
        const chords = [
          [146.83, 220, 293.66, 370], // D
          [130.81, 196, 261.63, 329.63], // C
          [98.0, 146.83, 196, 246.94], // G
          [123.47, 185, 246.94, 293.66], // Bm
        ];
        const chordIdx = Math.floor(this.step / 8) % chords.length;
        const currentChord = chords[chordIdx]!;
        const beat = this.step % 8;

        // Bumbo e caixa sintetizados para energia de rock
        if (beat === 0 || beat === 4) {
          this.tone(60, 0.18, "sine", 0.28, this.musicGain);
        }
        if (beat === 2 || beat === 6) {
          this.noise(0.12, 0.18, 0, this.musicGain);
        }
        // Chimbal contínuo
        this.noise(0.04, 0.06, 0, this.musicGain);

        // Guitarra distorcida/harmônicos (sawtooth com filtro)
        const note = currentChord[beat % currentChord.length]!;
        this.tone(note, 0.24, "sawtooth", 0.08, this.musicGain);
        if (beat % 2 === 0) {
          this.tone(note * 2, 0.2, "square", 0.04, this.musicGain);
        }
        this.step++;
      } else if (this.currentTheme === "playful") {
        // Parque aquático / Disney / Crianças: Alegre, saltitante
        const melody = [523.25, 659.25, 783.99, 1046.5, 880, 783.99, 659.25, 587.33];
        const bass = [261.63, 261.63, 349.23, 392.0];
        const idx = this.step % melody.length;
        this.tone(melody[idx]!, 0.22, "triangle", 0.1, this.musicGain);
        if (this.step % 4 === 0) {
          const b = bass[Math.floor(this.step / 4) % bass.length]!;
          this.tone(b, 0.4, "sine", 0.16, this.musicGain);
        }
        this.step++;
      } else if (this.currentTheme === "sacred") {
        // João Pessoa / Igreja: Serenidade, paz, contemplação
        const sacredChords = [
          [261.63, 329.63, 392.0], // C
          [220.0, 261.63, 329.63], // Am
          [174.61, 220.0, 261.63], // F
          [196.0, 246.94, 293.66], // G
        ];
        const c = sacredChords[Math.floor(this.step / 8) % sacredChords.length]!;
        const i = this.step % 8;
        if (i === 0) {
          c.forEach((freq) => this.tone(freq, 3.2, "sine", 0.08, this.musicGain));
        }
        if (i === 4) {
          // Pequeno sino sagrado
          this.tone(1046.5, 0.8, "sine", 0.04, this.musicGain);
        }
        this.step++;
      } else if (this.currentTheme === "celebration") {
        // Família reunida / Chegada dos filhos / Esperança (F - G - Am - C)
        const chords = [
          [349.23, 440.0, 523.25], // F
          [392.0, 493.88, 587.33], // G
          [220.0, 261.63, 329.63], // Am
          [261.63, 329.63, 392.0], // C
        ];
        const c = chords[Math.floor(this.step / 8) % chords.length]!;
        const i = this.step % 8;
        if (i === 0) {
          c.forEach((f) => this.tone(f / 2, 2.8, "sine", 0.11, this.musicGain));
        }
        const melodyOrder = [0, 1, 2, 1, 2, 1, 0, 2];
        const note = c[melodyOrder[i]!]! * (i === 4 || i === 7 ? 2 : 1);
        this.tone(note, 0.65, "triangle", 0.08, this.musicGain);
        if (i === 6) this.tone(note * 2, 0.45, "sine", 0.04, this.musicGain);
        this.step++;
      } else {
        // Romântico / Celebrativo: Suave arpejo em Ré Maior (original refinado)
        const chords = [
          [293.7, 370.0, 440.0],
          [246.9, 293.7, 370.0],
          [196.0, 246.9, 293.7],
          [220.0, 277.2, 329.6],
        ];
        const c = chords[Math.floor(this.step / 8) % chords.length]!;
        const i = this.step % 8;
        if (i === 0) c.forEach((f) => this.tone(f / 2, 3.6, "sine", 0.12, this.musicGain));
        const pattern = [0, 1, 2, 1, 2, 0, 1, 2];
        const f = c[pattern[i]!]! * (i > 3 ? 2 : 1);
        this.tone(f, 0.85, "triangle", 0.07, this.musicGain);
        this.step++;
      }
    };

    const interval = theme === "rock" ? 240 : theme === "playful" ? 320 : 450;
    tick();
    this.timer = window.setInterval(tick, interval);
  }

  stopMusic() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  sfx(name: string) {
    this.init();
    if (name === "jump") {
      this.tone(520, 0.15, "square", 0.05);
    } else if (name === "land") {
      this.tone(140, 0.08, "sine", 0.08);
    } else if (name === "heart") {
      this.tone(880, 0.12, "sine", 0.1);
      this.tone(1320, 0.18, "sine", 0.08, undefined, 0.06);
    } else if (name === "collect") {
      [660, 830, 990, 1320].forEach((f, i) => this.tone(f, 0.28, "triangle", 0.1, undefined, i * 0.06));
    } else if (name === "snap") {
      this.noise(0.08, 0.2);
      this.tone(1200, 0.05, "sine", 0.08, undefined, 0.04);
    } else if (name === "firework") {
      this.noise(0.35, 0.25);
      [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.3, "sine", 0.09, undefined, 0.1 + i * 0.06));
    } else if (name === "rock") {
      [146.83, 220, 293.66, 440].forEach((f) => this.tone(f, 0.6, "sawtooth", 0.12));
    } else if (name === "chime") {
      [523, 659, 783, 1046].forEach((f, i) => this.tone(f, 1.2, "sine", 0.1, undefined, i * 0.1));
    } else if (name === "blip") {
      this.tone(740, 0.06, "sine", 0.05);
    } else if (name === "success") {
      [587, 740, 880, 1175, 1480].forEach((f, i) => this.tone(f, 0.8, "sine", 0.12, undefined, i * 0.12));
    }
  }
}

export const audio = new AudioEngine();
