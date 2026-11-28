import Phaser from "phaser";
import type { Bridge } from "../bridge";
import { phase1Items, phase1Dialogs } from "../content";
import { makeTextures } from "./textures";

const W = 4000, H = 720;
const SPEED = 260, RUN = 1.6, JUMP = 640;

export class Phase1Scene extends Phaser.Scene {
  bridge!: Bridge; player!: Phaser.Physics.Arcade.Sprite; danelle!: Phaser.Physics.Arcade.Sprite;
  keys!: Record<"LEFT" | "RIGHT" | "UP" | "A" | "D" | "W" | "SPACE" | "E" | "ENTER" | "SHIFT", Phaser.Input.Keyboard.Key>;
  collected = new Set<string>(); hearts = 0; heartsTotal = 0; score = 0;
  prompt!: Phaser.GameObjects.Text; jumpPrev = false; actPrev = false; wasAir = false; done = false;
  actQ = false; jumpQ = false;

  constructor() { super("phase1"); }

  create() {
    this.bridge = this.registry.get("bridge");
    this.collected = new Set(); this.hearts = 0; this.score = 0; this.done = false;
    makeTextures(this);
    this.physics.world.setBounds(0, 0, W, H + 200);
    this.drawBackground();

    const solids = this.physics.add.staticGroup();
    const block = (x: number, y: number, w: number, h = 64) => {
      const t = this.add.tileSprite(x, y, w, h, "ground").setOrigin(0);
      const b = solids.create(x + w / 2, y + h / 2, undefined) as Phaser.Physics.Arcade.Sprite;
      b.setVisible(false).setDisplaySize(w, h).refreshBody(); return t;
    };
    // chão com dois vãos
    block(0, 640, 1300, 80); block(1450, 640, 1100, 80); block(2700, 640, 1300, 80);
    // plataformas
    [[420, 520, 180], [700, 430, 160], [1000, 340, 200], [1320, 520, 160], [1700, 470, 200], [2000, 370, 160],
     [2250, 280, 180], [2560, 520, 140], [2900, 450, 200], [3200, 360, 160]].forEach(([x, y, w]) => block(x!, y!, w!, 28));

    // lampiões decorativos
    for (let x = 200; x < W; x += 420) this.lamp(x, 640);

    this.player = this.physics.add.sprite(120, 560, "eduardo").setCollideWorldBounds(true);
    this.player.setGravityY(1400).setSize(30, 80).setOffset(10, 6);
    this.danelle = this.physics.add.sprite(3700, 560, "danelle").setFlipX(true);
    this.danelle.setGravityY(1400).setSize(30, 80).setOffset(10, 6);
    this.physics.add.collider(this.player, solids); this.physics.add.collider(this.danelle, solids);
    this.tweens.add({ targets: this.danelle, scaleY: 1.03, yoyo: true, repeat: -1, duration: 900, ease: "Sine.easeInOut" });

    // lembranças
    const spots = [[1080, 280], [1760, 410], [2320, 220], [3260, 300]];
    phase1Items.forEach((it, i) => {
      const [x, y] = spots[i]!;
      const glow = this.add.image(x!, y!, "orb").setBlendMode(Phaser.BlendModes.ADD);
      const em = this.add.text(x!, y!, it.emoji, { fontSize: "34px" }).setOrigin(0.5);
      const z = this.physics.add.image(x!, y!, "spark").setVisible(false);
      (z.body as Phaser.Physics.Arcade.Body).setAllowGravity(false); z.setCircle(6).setScale(4);
      this.tweens.add({ targets: [glow, em], y: y! - 12, yoyo: true, repeat: -1, duration: 1200, ease: "Sine.easeInOut" });
      this.tweens.add({ targets: glow, scale: 1.3, alpha: 0.7, yoyo: true, repeat: -1, duration: 800 });
      this.physics.add.overlap(this.player, z, () => {
        z.destroy(); this.burst(x!, y!, 0xffd27a, 30);
        this.tweens.add({ targets: [glow, em], scale: 2.2, alpha: 0, duration: 500, onComplete: () => { glow.destroy(); em.destroy(); } });
        this.collected.add(it.id); this.score += 100;
        this.bridge.emit({ type: "sfx", name: "collect" }); this.bridge.emit({ type: "collect", id: it.id }); this.hud();
      });
    });

    // corações (missão secundária)
    const hs = [[480, 470], [760, 380], [900, 590], [1380, 470], [1520, 590], [2060, 320], [2600, 470], [2980, 400], [3100, 590], [3400, 590]];
    this.heartsTotal = hs.length;
    hs.forEach(([x, y]) => {
      const h = this.physics.add.image(x!, y!, "heart"); (h.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      this.tweens.add({ targets: h, y: y! - 8, yoyo: true, repeat: -1, duration: 700 + Math.random() * 300 });
      this.physics.add.overlap(this.player, h, () => {
        h.destroy(); this.hearts++; this.score += 25; this.burst(x!, y!, 0xffc94a, 10);
        this.bridge.emit({ type: "sfx", name: "heart" }); this.hud();
      });
    });

    this.prompt = this.add.text(0, 0, "E / ✋ Conversar", { fontFamily: "Nunito, sans-serif", fontSize: "18px", color: "#fff6dc", backgroundColor: "#0b1f4dcc", padding: { x: 10, y: 6 } }).setOrigin(0.5).setVisible(false);

    this.cameras.main.setBounds(0, 0, W, H).startFollow(this.player, true, 0.08, 0.08, 0, 80);
    this.cameras.main.fadeIn(1200, 11, 31, 77);
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys("LEFT,RIGHT,UP,A,D,W,SPACE,E,ENTER,SHIFT") as typeof this.keys;
    kb.on("keydown", (ev: KeyboardEvent) => {
      if (this.bridge.blocked() || ev.repeat) return;
      if (["e", "E", "Enter"].includes(ev.key)) this.actQ = true;
      if ([" ", "ArrowUp", "w", "W"].includes(ev.key)) this.jumpQ = true;
    });
    this.hud();
    this.time.delayedCall(900, () => this.bridge.emit({ type: "dialog", id: "intro", lines: phase1Dialogs.intro }));
    this.game.events.on("dialogClosed", this.onDialogClosed, this);
    this.events.once("shutdown", () => this.game.events.off("dialogClosed", this.onDialogClosed, this));
  }

  hud() { this.bridge.emit({ type: "hud", collected: this.collected.size, total: phase1Items.length, hearts: this.hearts, heartsTotal: this.heartsTotal, score: this.score }); }

  onDialogClosed(id: string) {
    if (id !== "final") return;
    this.done = true;
    this.player.setVelocity(0, 0);
    this.player.setFlipX(false); this.danelle.setFlipX(true);
    this.tweens.add({ targets: this.player, x: this.danelle.x - 46, duration: 900, ease: "Sine.easeOut" });
    this.time.delayedCall(1000, () => {
      this.bridge.emit({ type: "sfx", name: "success" });
      for (let i = 0; i < 8; i++) this.time.delayedCall(i * 180, () => this.burst(this.danelle.x - 23, this.danelle.y - 60, 0xff8fa3, 14));
      const heart = this.add.image(this.danelle.x - 23, this.danelle.y - 70, "heart").setScale(0);
      this.tweens.add({ targets: heart, scale: 3, y: heart.y - 60, duration: 1400, ease: "Back.easeOut" });
      this.cameras.main.zoomTo(1.5, 2000, "Sine.easeInOut");
    });
    this.time.delayedCall(3600, () => {
      this.cameras.main.fadeOut(1200, 11, 31, 77);
      this.time.delayedCall(1300, () => this.bridge.emit({ type: "complete", hearts: this.hearts, heartsTotal: this.heartsTotal, score: this.score + 500 }));
    });
  }

  override update() {
    const p = this.player; const body = p.body as Phaser.Physics.Arcade.Body;
    if (p.y > H + 60) { p.setPosition(Math.max(120, p.x - 260), 400); p.setVelocity(0, 0); this.cameras.main.flash(300, 255, 220, 150); }
    const near = Math.abs(p.x - this.danelle.x) < 110 && !this.done;
    this.prompt.setVisible(near).setPosition(this.danelle.x, this.danelle.y - 70);
    if (this.done || this.bridge.blocked()) { p.setVelocityX(0); this.jumpPrev = true; this.actPrev = true; this.actQ = this.jumpQ = false; return; }

    const i = this.bridge.input, k = this.keys;
    const left = i.left || k.LEFT.isDown || k.A.isDown, right = i.right || k.RIGHT.isDown || k.D.isDown;
    const jumpQ = this.jumpQ, actQ = this.actQ; this.jumpQ = this.actQ = false;
    const jump = i.jump || k.UP.isDown || k.W.isDown || k.SPACE.isDown;
    const act = i.act || k.E.isDown || k.ENTER.isDown;
    const sp = SPEED * (i.run || k.SHIFT.isDown ? RUN : 1);
    p.setVelocityX(left ? -sp : right ? sp : 0);
    if (left) p.setFlipX(true); else if (right) p.setFlipX(false);
    const ground = body.blocked.down;
    if (((jump && !this.jumpPrev) || jumpQ) && ground) { p.setVelocityY(-JUMP); this.bridge.emit({ type: "sfx", name: "jump" }); p.setScale(0.9, 1.1); }
    if (!jump && body.velocity.y < -200) p.setVelocityY(body.velocity.y * 0.85); // pulo variável
    if (ground && this.wasAir) { p.setScale(1.12, 0.88); this.bridge.emit({ type: "sfx", name: "land" }); }
    this.wasAir = !ground;
    // animação procedural: balanço ao andar, retorno de escala
    p.scaleX += ((p.flipX ? 1 : 1) - p.scaleX) * 0.2; p.scaleY += (1 - p.scaleY) * 0.2;
    p.setAngle(ground && (left || right) ? Math.sin(this.time.now / 70) * 5 : 0);

    if (((act && !this.actPrev) || actQ) && near) {
      const left2 = phase1Items.length - this.collected.size;
      this.danelle.setFlipX(p.x < this.danelle.x);
      this.bridge.emit(left2 > 0 ? { type: "dialog", id: "notYet", lines: phase1Dialogs.notYet(left2) } : { type: "dialog", id: "final", lines: phase1Dialogs.final });
    }
    this.jumpPrev = jump; this.actPrev = act;
  }

  burst(x: number, y: number, tint: number, n: number) {
    const e = this.add.particles(x, y, "spark", { speed: { min: 80, max: 260 }, lifespan: 800, scale: { start: 0.8, end: 0 }, tint, blendMode: "ADD", emitting: false });
    e.explode(n); this.time.delayedCall(1000, () => e.destroy());
  }

  lamp(x: number, y: number) {
    const g = this.add.graphics(); g.fillStyle(0x1a1f33); g.fillRect(x - 3, y - 130, 6, 130); g.fillRoundedRect(x - 10, y - 148, 20, 22, 4);
    const l = this.add.image(x, y - 137, "orb").setScale(1.6).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: l, alpha: 0.75, yoyo: true, repeat: -1, duration: 1400 + Math.random() * 800 });
  }

  drawBackground() {
    const sky = this.add.graphics().setScrollFactor(0);
    sky.fillGradientStyle(0x0b1f4d, 0x0b1f4d, 0xf08a4b, 0xf6c177, 1); sky.fillRect(0, 0, 1280, H);
    for (let i = 0; i < 60; i++) this.add.circle(Math.random() * 1280, Math.random() * 260, Math.random() * 1.6 + 0.4, 0xffffff, Math.random() * 0.7 + 0.2).setScrollFactor(0);
    const sun = this.add.image(880, 470, "orb").setScale(9).setScrollFactor(0.03).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: sun, scale: 9.6, yoyo: true, repeat: -1, duration: 4000 });
    this.add.circle(880, 470, 80, 0xffe2a0).setScrollFactor(0.03);
    const layer = (f: number, col: number, baseY: number, minH: number, maxH: number, win: boolean) => {
      const g = this.add.graphics().setScrollFactor(f);
      const span = 1280 + W * f + 200;
      for (let x = -100; x < span;) {
        const w = 60 + Math.random() * 90, h = minH + Math.random() * (maxH - minH);
        g.fillStyle(col); g.fillRect(x, baseY - h, w, h + 200);
        if (win) for (let wy = baseY - h + 14; wy < baseY - 10; wy += 22) for (let wx = x + 10; wx < x + w - 12; wx += 18)
          if (Math.random() < 0.45) { g.fillStyle(0xffd27a, 0.5 + Math.random() * 0.5); g.fillRect(wx, wy, 8, 11); }
        x += w + 6;
      }
    };
    layer(0.15, 0x6a4a7a, 600, 120, 260, false);
    layer(0.35, 0x3a2e5a, 640, 140, 320, true);
    layer(0.6, 0x221f3f, 680, 100, 240, true);
  }
}
