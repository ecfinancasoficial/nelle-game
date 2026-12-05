import Phaser from "phaser";
import type { StoryScene } from "./StoryScene";

/** Camera-local, pooled decoration: never grants points or touches physics. */
export class ChapterWeather {
  private emitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private fireworks?: Phaser.GameObjects.Particles.ParticleEmitter;
  private stars?: Phaser.GameObjects.Particles.ParticleEmitter;
  private clock = 0;
  private reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  private compact = matchMedia("(pointer: coarse)").matches;
  private burstIndex = 0;
  private wasRiding = false;

  constructor(private scene: StoryScene) {
    const p = scene.visualPalette;
    if (!p) return;
    if (!scene.textures.exists("weather_petal")) {
      const g = scene.add.graphics();
      // White silhouette takes the shared semantic palette's tint.
      g.fillStyle(0xffffff).fillEllipse(8, 7, 13, 9);
      g.fillTriangle(3, 4, 10, 3, 5, 13);
      g.generateTexture("weather_petal", 16, 16);
      g.destroy();
    }
    const n = scene.chapterNumber;
    if ([1, 5, 7, 13, 14].includes(n)) {
      const petals = n === 5;
      const leaves = n === 7 || n === 13;
      const lights = n === 14;
      const e = scene.add.particles(0, 0, petals || leaves ? "weather_petal" : lights ? "spark" : "confetti", {
        x: { min: -40, max: 1320 },
        y: lights ? { min: 400, max: 690 } : -20,
        lifespan: lights ? 3400 : 10000,
        speedX: { min: 14, max: 42 },
        speedY: lights ? { min: -65, max: -35 } : { min: 38, max: 70 },
        accelerationX: -3,
        rotate: { min: 0, max: 360 },
        scale: { start: lights ? 0.45 : 0.8, end: lights ? 0 : 0.45 },
        alpha: { start: 0.75, end: 0 },
        tint: petals ? [p.petal, p.rim] : leaves ? [p.leaf, p.rim, p.foliage] : lights ? p.rim : [p.rose, p.aqua, p.rim],
        frequency: this.compact ? 650 : 380,
        maxParticles: this.compact ? 22 : 36,
        blendMode: lights ? "ADD" : "NORMAL",
      }).setScrollFactor(0).setDepth(11).setName("chapter-weather-drift");
      this.emitters.push(e);
    }
    if ([7, 12, 14].includes(n)) {
      this.stars = scene.add.particles(0, 0, "spark", {
        emitting: false, lifespan: 1400,
        speed: 540, angle: 24,
        scaleX: { start: 3.5, end: 0 },
        scaleY: { start: 0.22, end: 0 },
        alpha: { start: 0.7, end: 0 },
        tint: p.rim, blendMode: "ADD", maxParticles: 2,
      }).setScrollFactor(0).setDepth(4).setName("chapter-weather-stars");
      this.emitters.push(this.stars);
    }
    if (n === 10) {
      this.fireworks = scene.add.particles(0, 0, "spark", {
        emitting: false, lifespan: { min: 1000, max: 1800 },
        speed: { min: 60, max: 155 }, angle: { min: 0, max: 360 },
        gravityY: 55, scale: { start: 0.55, end: 0 },
        alpha: { start: 0.9, end: 0 },
        blendMode: "ADD", maxParticles: this.compact ? 60 : 100,
      }).setScrollFactor(0).setDepth(5).setName("chapter-weather-fireworks");
      this.emitters.push(this.fireworks);
    }
    this.applyMotionPreference();
    this.reducedMotion.addEventListener("change", this.applyMotionPreference);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.reducedMotion.removeEventListener("change", this.applyMotionPreference);
    });
  }

  private applyMotionPreference = () => {
    for (const e of this.emitters) {
      e.setVisible(!this.reducedMotion.matches);
      e.active = !this.reducedMotion.matches;
    }
  };

  update(delta: number, blocked: boolean, riding: boolean) {
    const active = !blocked && !this.reducedMotion.matches;
    for (const e of this.emitters) {
      e.active = active;
      e.setVisible(!this.reducedMotion.matches);
    }
    if (!active) return;
    this.clock += Math.min(delta, 100);
    // The descent gets a celebratory burst; normal sky bursts remain gentle.
    if (riding && !this.wasRiding) this.clock = 2200;
    this.wasRiding = riding;
    if (this.fireworks && this.clock >= (riding ? 1600 : 3200)) {
      this.clock = 0;
      const p = this.scene.visualPalette;
      if (!p) return;
      const colors = [p.rim, p.rose, p.aqua];
      this.fireworks.setParticleTint(colors[this.burstIndex % colors.length] ?? p.rim);
      const x = [350, 850, 600][this.burstIndex % 3] ?? 600;
      this.fireworks.explode(this.compact ? 24 : 40, x, 130 + (this.burstIndex % 2) * 70);
      this.burstIndex++;
    } else if (this.stars && this.clock >= 6500) {
      this.clock = 0;
      this.stars.explode(1, 120 + Math.random() * 600, 40 + Math.random() * 80);
    }
  }
}