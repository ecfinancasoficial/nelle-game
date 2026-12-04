import Phaser from "phaser";
import type { StoryScene } from "./StoryScene";
import { environmentInteractions, coasterText } from "../content";
import { canInteract, COASTER_BONUS, ENVIRONMENT_BONUS, rewardOnce } from "../interactionRules";

export class EnvironmentInteractions {
  private completed = new Set<string>();
  private prop?: Phaser.GameObjects.Container;
  private glow?: Phaser.GameObjects.Image;
  private track?: Phaser.Curves.Spline;
  private cart: Phaser.GameObjects.Container | undefined;
  private passengers: Phaser.GameObjects.Image[] = [];
  private actors: { sprite: Phaser.Physics.Arcade.Sprite; x: number; y: number; visible: boolean }[] = [];
  private elapsed = 0;
  private photoTaken = false;
  private cooldown = 0;
  private activeKind = "";
  private config;
  constructor(private scene: StoryScene) {
    this.config = environmentInteractions[scene.chapterNumber];
    this.build();
  }
  get busy() { return this.activeKind === "coaster" || this.activeKind === "swing"; }
  get pending() { return !!this.config && !this.completed.has(this.config.kind); }
  get near() { return !!this.config && canInteract(this.scene.player, { x: this.config.x, y: 600 }, this.busy) && !this.scene.done; }
  get label() { return this.config?.label ?? ""; }
  get x() { return this.config?.x ?? 0; }
  private build() {
    const s = this.scene, c = this.config, p = s.visualPalette;
    if (!c || !p) return;
    const g = s.add.graphics();
    this.prop = s.add.container(c.x, 640, [g]).setDepth(18);
    g.fillStyle(p.shadow, 0.35).fillEllipse(8, 3, 120, 15);
    g.fillStyle(p.near).fillRoundedRect(-44, -68, 88, 64, 5);
    g.fillStyle(p.shadow, 0.55).fillRect(32, -64, 12, 60);
    g.lineStyle(3, p.rim, 0.8).lineBetween(-44, -68, 44, -68);
    const glyphs: Record<string, string> = { music: "♫", lamp: "☀", bell: "🔔", stove: "♨", photo: "📷", build: "🧱", mobile: "☆", coconut: "🥥", swing: "", lantern: "✧", coaster: "🎢" };
    this.prop.add(s.add.text(0, -42, glyphs[c.kind] ?? "☆", { fontSize: "30px", color: `#${p.rim.toString(16).padStart(6, "0")}` }).setOrigin(0.5));
    if (["lamp", "mobile"].includes(c.kind)) {
      this.glow = s.add.image(c.x, 540, "orb").setScale(3).setAlpha(0).setDepth(17).setTint(p.rim).setBlendMode(Phaser.BlendModes.ADD);
      g.lineStyle(3, p.rim).lineBetween(0, -65, 0, -125);
      g.fillStyle(p.rim).fillTriangle(-32, -82, 0, -120, 32, -82);
    }
    if (c.kind === "music") {
      g.fillStyle(p.shadow).fillCircle(0, -38, 24);
      g.lineStyle(2, p.rim).strokeCircle(0, -38, 18).strokeCircle(0, -38, 12);
      g.fillStyle(p.rim).fillCircle(0, -38, 4);
    } else if (c.kind === "stove") {
      g.fillStyle(p.wall).fillRoundedRect(-28, -95, 56, 26, 6);
      g.lineStyle(3, p.rim).lineBetween(-34, -94, 34, -94);
      g.fillStyle(p.shadow).fillCircle(-22, -45, 5).fillCircle(0, -45, 5).fillCircle(22, -45, 5);
    } else if (c.kind === "photo") {
      g.lineStyle(4, p.near).lineBetween(0, -80, -30, 0).lineBetween(0, -80, 30, 0);
      g.fillStyle(p.shadow).fillRoundedRect(-28, -112, 56, 32, 4);
      g.lineStyle(4, p.rim).strokeCircle(0, -96, 10);
    } else if (c.kind === "coconut") {
      g.fillStyle(p.foliage).fillTriangle(-70, -90, 0, -130, 70, -90);
      g.lineStyle(4, p.near).lineBetween(-60, -90, -60, 0).lineBetween(60, -90, 60, 0);
    } else if (c.kind === "lantern") {
      g.fillStyle(p.wall).fillRoundedRect(-23, -120, 46, 54, 7);
      g.lineStyle(3, p.rim).lineBetween(-20, -70, 20, -70);
    }
    if (c.kind === "swing") {
      g.clear().lineStyle(7, p.near).lineBetween(-75, 0, -48, -180).lineBetween(75, 0, 48, -180).lineBetween(-48, -180, 48, -180);
      g.lineStyle(3, p.rim).lineBetween(-24, -180, -24, -55).lineBetween(24, -180, 24, -55);
      g.fillStyle(p.wall).fillRoundedRect(-40, -58, 80, 12, 3);
    }
    if (c.kind === "coaster") this.buildCoaster();
  }
  private buildCoaster() {
    const s = this.scene, p = s.visualPalette;
    if (!p) return;
    const points = [new Phaser.Math.Vector2(560, 602), new Phaser.Math.Vector2(760, 500), new Phaser.Math.Vector2(1020, 190), new Phaser.Math.Vector2(1230, 155), new Phaser.Math.Vector2(1500, 570), new Phaser.Math.Vector2(1810, 410), new Phaser.Math.Vector2(2040, 280), new Phaser.Math.Vector2(2250, 410), new Phaser.Math.Vector2(2040, 535), new Phaser.Math.Vector2(1850, 410), new Phaser.Math.Vector2(2060, 280), new Phaser.Math.Vector2(2450, 550), new Phaser.Math.Vector2(2820, 600)];
    this.track = new Phaser.Curves.Spline(points);
    const rail = s.add.graphics().setDepth(8);
    const samples = this.track.getPoints(220);
    rail.lineStyle(6, p.near, 0.8);
    for (let i = 0; i < samples.length; i += 12) {
      const a = samples[i];
      if (a) rail.lineBetween(a.x, a.y + 12, a.x + 10, 640);
    }
    rail.lineStyle(18, p.shadow).strokePoints(samples);
    rail.lineStyle(10, p.rim).strokePoints(samples);
    rail.lineStyle(3, p.wall).strokePoints(samples.map(a => new Phaser.Math.Vector2(a.x, a.y - 4)));
    const cartG = s.add.graphics();
    cartG.fillStyle(p.shadow).fillCircle(-54, 12, 12).fillCircle(54, 12, 12);
    cartG.fillStyle(p.window).fillRoundedRect(-80, -24, 160, 32, 7);
    cartG.fillStyle(p.near).fillRect(-80, 0, 160, 12);
    cartG.lineStyle(3, p.rim).lineBetween(-78, -22, 78, -22);
    this.cart = s.add.container(560, 596).setDepth(60);
    this.cart.add(cartG);
    s.add.text(560, 500, coasterText.station, { fontFamily: "Nunito", fontSize: "16px", color: `#${p.rim.toString(16).padStart(6, "0")}`, stroke: `#${p.shadow.toString(16).padStart(6, "0")}`, strokeThickness: 4 }).setOrigin(0.5).setDepth(19);
  }
  activate() {
    const c = this.config, s = this.scene, p = s.visualPalette;
    if (!c || !p || !this.near || this.cooldown > 0 || s.bridge.blocked()) return;
    this.cooldown = 2500;
    if (c.kind === "coaster" || c.kind === "swing") { this.startRide(c.kind); return; }
    s.bridge.emit({ type: "sfx", name: c.kind === "photo" ? "snap" : "chime" });
    if (c.kind === "lamp" || c.kind === "mobile") this.glow?.setAlpha(this.glow.alpha > 0 ? 0 : 0.65);
    if (c.kind === "photo") s.cameras.main.flash(220);
    if (c.kind === "build") {
      const wall = s.add.graphics().setDepth(19);
      wall.fillStyle(p.wall);
      for (let r = 0; r < 5; r++) for (let col = 0; col < 5; col++) wall.fillRect(c.x + col * 32, -r * 21, 29, 18);
      wall.y = 620; wall.scaleY = 0;
      s.tweens.add({ targets: wall, scaleY: 1, duration: 1600, ease: "Sine.easeOut" });
      s.time.delayedCall(7000, () => wall.destroy());
    }
    const symbols = c.kind === "music" || c.kind === "mobile" ? ["♪", "♫"] : c.kind === "bell" ? ["❀", "✿"] : c.kind === "stove" ? ["♨"] : c.kind === "coconut" ? ["💧"] : ["✧", "☆"];
    for (let i = 0; i < 12; i++) {
      const t = s.add.text(c.x - 65 + Math.random() * 130, 540, symbols[i % symbols.length] ?? "☆", { fontSize: "24px", color: `#${p.rim.toString(16).padStart(6, "0")}` }).setOrigin(0.5).setDepth(40);
      s.tweens.add({ targets: t, y: c.kind === "bell" ? 635 : 300 + Math.random() * 100, x: t.x + 60, alpha: 0, duration: 2200 + i * 90, delay: i * 80, onComplete: () => t.destroy() });
    }
    this.reward(ENVIRONMENT_BONUS);
  }
  private startRide(kind: string) {
    const s = this.scene;
    this.activeKind = kind; this.elapsed = 0; this.photoTaken = false;
    this.actors = [s.player, ...(s.danelle ? [s.danelle] : []), ...s.familyNPCs].map(sprite => ({ sprite, x: sprite.x, y: sprite.y, visible: sprite.visible }));
    for (const a of this.actors) { a.sprite.setVelocity(0); if (a.sprite.body) a.sprite.body.enable = false; a.sprite.setVisible(false); }
    if (kind === "coaster" && this.cart) {
      this.passengers = this.actors.map((a, i) => s.add.image(-58 + i * 38, -34, a.sprite.texture.key).setScale(0.6).setFlipX(false));
      this.cart.addAt(this.passengers, 0);
      s.cameras.main.startFollow(this.cart, true, 0.12, 0.12, 0, 80);
      s.floatingText(560, 450, coasterText.lift);
    } else {
      const seat = s.add.container(this.x, 585).setDepth(50);
      this.cart = seat;
      this.passengers = this.actors.map((a, i) => s.add.image((i - 2) * 26, -22, a.sprite.texture.key).setScale(0.45));
      seat.add(this.passengers);
    }
    s.prompt.setVisible(false);
  }
  update(delta: number, blocked: boolean) {
    if (blocked) return;
    this.cooldown = Math.max(0, this.cooldown - delta);
    if (!this.busy || !this.cart) return;
    this.elapsed += delta;
    const s = this.scene;
    if (this.activeKind === "swing") {
      this.cart.setPosition(this.x + Math.sin(this.elapsed / 420) * 80, 550 + Math.cos(this.elapsed / 420) * 35);
      this.cart.rotation = Math.sin(this.elapsed / 420) * 0.18;
      if (this.elapsed >= 4500) this.finishRide();
      return;
    }
    if (!this.track) return;
    const t = this.elapsed < 4200 ? (this.elapsed / 4200) * 0.25 : 0.25 + Math.min(1, (this.elapsed - 4200) / 6000) * 0.75;
    const point = this.track.getPoint(t), tangent = this.track.getTangent(t);
    this.cart.setPosition(point.x, point.y - 6).setRotation(Math.atan2(tangent.y, tangent.x));
    if (Math.floor(this.elapsed / 400) !== Math.floor((this.elapsed - delta) / 400)) s.bridge.emit({ type: "sfx", name: this.elapsed < 4200 ? "land" : "jump" });
    if (this.elapsed - delta < 4200 && this.elapsed >= 4200) { s.floatingText(point.x, point.y - 80, coasterText.drop); s.cameras.main.shake(250, 0.003); }
    if (this.elapsed > 6800 && !this.photoTaken) {
      this.photoTaken = true;
      s.game.renderer.snapshot(image => {
        if (!(image instanceof HTMLImageElement) || !s.scene.isActive()) return;
        const canvas = document.createElement("canvas");
        canvas.width = 960; canvas.height = 540;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(image, 0, 0, 960, 540);
          s.bridge.emit({ type: "ride_photo", image: canvas.toDataURL("image/jpeg", 0.8) });
        }
        s.cameras.main.flash(120);
      });
      s.bridge.emit({ type: "sfx", name: "snap" });
      s.floatingText(point.x, point.y - 70, coasterText.photo);
    }
    if (this.elapsed >= 10200) this.finishRide();
  }
  private finishRide() {
    const s = this.scene, coaster = this.activeKind === "coaster";
    for (const [i, a] of this.actors.entries()) {
      const x = coaster ? 2780 + i * 50 : a.x;
      a.sprite.setPosition(x, coaster ? 580 : a.y).setVisible(a.visible).setAngle(0);
      const body = a.sprite.body;
      if (body) { body.enable = true; body.reset(a.sprite.x, a.sprite.y); }
    }
    for (const image of this.passengers) image.destroy();
    this.passengers = [];
    if (coaster) this.cart?.setPosition(560, 596).setRotation(0); else { this.cart?.destroy(); this.cart = undefined; }
    this.activeKind = "";
    this.cooldown = 1800;
    s.actQ = s.jumpQ = false; s.actPrev = s.jumpPrev = true;
    s.cameras.main.startFollow(s.player, true, 0.08, 0.08, 0, 80);
    this.reward(coaster ? COASTER_BONUS : ENVIRONMENT_BONUS);
    if (coaster) s.bridge.emit({ type: "collect", item: { id: coasterText.memory.id, emoji: coasterText.memory.emoji, title: coasterText.memory.title, desc: coasterText.memory.text } });
  }
  private reward(bonus: number) {
    const s = this.scene, c = this.config;
    if (!c) return;
    const points = rewardOnce(this.completed, c.kind, bonus);
    s.score += points;
    s.floatingText(s.player.x, 510, `${c.result}${points ? ` +${points} pts` : ""}`);
    s.bridge.emit({ type: "sfx", name: "success" }); s.hud();
  }
}
