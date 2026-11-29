import Phaser from "phaser";
import type { Bridge } from "../bridge";
import { chapters, chapterDialogsData, chapterCollectibles, type Chapter, type CollectibleItem } from "../content";
import { makeTextures } from "./textures";

const W = 3800;
const H = 720;
const SPEED = 260;
const RUN = 1.6;
const JUMP = 650;

export class StoryScene extends Phaser.Scene {
  bridge!: Bridge;
  chapterNumber = 1;
  chapterData!: Chapter;

  player!: Phaser.Physics.Arcade.Sprite;
  danelle?: Phaser.Physics.Arcade.Sprite;
  mariana?: Phaser.Physics.Arcade.Sprite;
  familyNPCs: Phaser.Physics.Arcade.Sprite[] = [];

  keys!: Record<"LEFT" | "RIGHT" | "UP" | "A" | "D" | "W" | "SPACE" | "E" | "ENTER" | "SHIFT", Phaser.Input.Keyboard.Key>;

  collectedItems = 0;
  totalItems = 4;
  hearts = 0;
  heartsTotal = 8;
  score = 0;

  prompt!: Phaser.GameObjects.Text;

  jumpPrev = false;
  actPrev = false;
  wasAir = false;
  done = false;
  actQ = false;
  jumpQ = false;

  // UX gamefeel: Coyote time & Jump buffering
  coyoteTimer = 0;
  jumpBufferTimer = 0;
  hudSyncTimer = 0;

  talkedMariana = false;
  currentDialogId = "";

  constructor() {
    super("StoryScene");
  }

  init(data?: { chapter?: number }) {
    this.chapterNumber = data?.chapter || (this.registry.get("activeChapter") as number) || 1;
    const found = chapters.find((c) => c.n === this.chapterNumber);
    this.chapterData = found || chapters[0]!;
    this.collectedItems = 0;
    this.hearts = 0;
    this.score = 0;
    this.done = false;
    this.talkedMariana = false;
    this.familyNPCs = [];
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.hudSyncTimer = 0;
  }

  create() {
    this.bridge = this.registry.get("bridge");
    makeTextures(this);

    this.physics.world.setBounds(0, 0, W, H + 250);
    this.drawChapterBackground();

    const solids = this.physics.add.staticGroup();
    this.buildLevelPlatforms(solids);

    this.spawnCharacters(solids);
    this.spawnCollectibles();

    // Prompt de interação com efeito de pulso
    this.prompt = this.add
      .text(0, 0, "E / ✋ Interagir", {
        fontFamily: "Nunito, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#fff6dc",
        backgroundColor: "#0b1f4dcc",
        padding: { x: 14, y: 8 },
      })
      .setOrigin(0.5)
      .setDepth(100)
      .setVisible(false);

    this.tweens.add({
      targets: this.prompt,
      scale: 1.05,
      yoyo: true,
      repeat: -1,
      duration: 600,
      ease: "Sine.easeInOut",
    });

    // Câmera com seguimento suave
    this.cameras.main.setBounds(0, 0, W, H).startFollow(this.player, true, 0.08, 0.08, 0, 80);
    this.cameras.main.fadeIn(1000, 10, 25, 60);

    // Teclado
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys("LEFT,RIGHT,UP,A,D,W,SPACE,E,ENTER,SHIFT") as typeof this.keys;
    kb.on("keydown", (ev: KeyboardEvent) => {
      if (this.bridge.blocked() || ev.repeat) return;
      if (["e", "E", "Enter"].includes(ev.key)) this.actQ = true;
      if ([" ", "ArrowUp", "w", "W"].includes(ev.key)) this.jumpQ = true;
    });

    this.hud();

    // Diálogo de abertura do capítulo
    const dialogs = chapterDialogsData[this.chapterNumber];
    if (dialogs?.intro) {
      this.time.delayedCall(800, () => {
        this.currentDialogId = "intro";
        this.bridge.emit({ type: "dialog", id: "intro", lines: dialogs.intro });
      });
    }

    this.game.events.on("dialogClosed", this.onDialogClosed, this);
    this.events.once("shutdown", () => this.game.events.off("dialogClosed", this.onDialogClosed, this));
  }

  getCurrentObjective(): { objective: string; targetX: number } {
    const n = this.chapterNumber;
    let targetX = this.danelle ? this.danelle.x : 3200;
    let objective = this.chapterData.objective;

    if ((n === 1 || n === 2) && !this.talkedMariana && this.mariana) {
      objective = "Encontre a prima Mariana";
      targetX = this.mariana.x;
    } else if (this.collectedItems < this.totalItems) {
      objective = `Colete as lembranças da fase (${this.collectedItems}/${this.totalItems})`;
    } else if (this.danelle) {
      objective = "Vá ao encontro de Danelle!";
      targetX = this.danelle.x;
    }
    return { objective, targetX };
  }

  hud() {
    const { objective, targetX } = this.getCurrentObjective();
    this.bridge.emit({
      type: "hud",
      collected: this.collectedItems,
      total: this.totalItems,
      hearts: this.hearts,
      heartsTotal: this.heartsTotal,
      score: this.score,
      objective,
      targetX,
      playerX: this.player ? this.player.x : 0,
    });
  }

  floatingText(x: number, y: number, text: string, color = "#ffdf79") {
    const t = this.add
      .text(x, y, text, {
        fontFamily: "Nunito, sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color,
        stroke: "#0b1f4d",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(150);

    this.tweens.add({
      targets: t,
      y: y - 55,
      alpha: 0,
      duration: 1300,
      ease: "Cubic.easeOut",
      onComplete: () => t.destroy(),
    });
  }

  spawnCharacters(solids: Phaser.Physics.Arcade.StaticGroup) {
    const n = this.chapterNumber;
    const playerTexture = n === 5 ? "eduardo_suit" : "eduardo";
    const danelleTexture = n === 5 ? "danelle_bride" : "danelle";

    // Jogador Eduardo
    this.player = this.physics.add.sprite(140, 560, playerTexture).setCollideWorldBounds(true);
    this.player.setGravityY(1400).setSize(30, 80).setOffset(10, 6).setDepth(20);
    this.physics.add.collider(this.player, solids);

    // Danelle (presente na maioria das fases como objetivo ou parceira)
    if (n !== 4) {
      const danelleX = n === 1 ? 3400 : n === 2 ? 2600 : n === 5 ? 3200 : 3300;
      this.danelle = this.physics.add.sprite(danelleX, 560, danelleTexture).setFlipX(true).setDepth(20);
      this.danelle.setGravityY(1400).setSize(30, 80).setOffset(10, 6);
      this.physics.add.collider(this.danelle, solids);
      this.tweens.add({ targets: this.danelle, scaleY: 1.03, yoyo: true, repeat: -1, duration: 900, ease: "Sine.easeInOut" });
    }

    // Mariana (Fases 1 e 2)
    if (n === 1 || n === 2) {
      const mx = n === 1 ? 1600 : 1100;
      this.mariana = this.physics.add.sprite(mx, 560, "mariana").setDepth(20);
      this.mariana.setGravityY(1400).setSize(30, 80).setOffset(10, 6);
      this.physics.add.collider(this.mariana, solids);
      this.tweens.add({ targets: this.mariana, scaleY: 1.04, yoyo: true, repeat: -1, duration: 800, ease: "Sine.easeInOut" });
    }

    // Filhos de acordo com a fase
    if (n === 9) {
      const davi = this.physics.add.sprite(3100, 570, "davi_baby").setDepth(21);
      const miguel = this.physics.add.sprite(3160, 570, "miguel_baby").setDepth(21);
      this.physics.add.collider(davi, solids);
      this.physics.add.collider(miguel, solids);
      this.familyNPCs.push(davi, miguel);
    } else if (n === 10) {
      const davi = this.physics.add.sprite(3000, 560, "davi_6").setDepth(20);
      const miguel = this.physics.add.sprite(3120, 560, "miguel_6").setDepth(20);
      this.physics.add.collider(davi, solids);
      this.physics.add.collider(miguel, solids);
      this.familyNPCs.push(davi, miguel);
    } else if (n === 11) {
      const davi = this.physics.add.sprite(2900, 560, "davi_6").setDepth(20);
      const miguel = this.physics.add.sprite(3000, 560, "miguel_6").setDepth(20);
      const daniel = this.physics.add.sprite(3150, 570, "daniel_baby").setDepth(21);
      this.physics.add.collider(davi, solids);
      this.physics.add.collider(miguel, solids);
      this.physics.add.collider(daniel, solids);
      this.familyNPCs.push(davi, miguel, daniel);
    } else if (n >= 12) {
      const davi = this.physics.add.sprite(2850, 560, "davi_13").setDepth(20);
      const miguel = this.physics.add.sprite(2960, 560, "miguel_13").setDepth(20);
      const daniel = this.physics.add.sprite(3080, 560, "daniel_6").setDepth(20);
      this.physics.add.collider(davi, solids);
      this.physics.add.collider(miguel, solids);
      this.physics.add.collider(daniel, solids);
      this.familyNPCs.push(davi, miguel, daniel);
    }
  }

  buildLevelPlatforms(solids: Phaser.Physics.Arcade.StaticGroup) {
    const n = this.chapterNumber;
    const groundTex = n === 2 || n === 6 || n === 9 || n === 11 ? "ground_wood" : n === 3 ? "ground_water" : n === 7 || n === 12 ? "ground_sand" : "ground";

    const block = (x: number, y: number, w: number, h = 64) => {
      this.add.tileSprite(x, y, w, h, groundTex).setOrigin(0).setDepth(5);
      const b = solids.create(x + w / 2, y + h / 2, undefined) as Phaser.Physics.Arcade.Sprite;
      b.setVisible(false).setDisplaySize(w, h).refreshBody();
    };

    block(0, 640, 1200, 80);
    block(1350, 640, 1100, 80);
    block(2600, 640, 1200, 80);

    const plats = [
      [380, 530, 180],
      [680, 440, 160],
      [980, 350, 200],
      [1300, 520, 160],
      [1650, 460, 200],
      [1950, 380, 160],
      [2200, 290, 180],
      [2500, 520, 160],
      [2850, 440, 200],
      [3150, 360, 160],
    ];
    plats.forEach(([x, y, w]) => block(x!, y!, w!, 26));

    if (n === 3) {
      this.buildWaterSlide();
    } else if (n === 4) {
      this.buildCarScene();
    } else if (n === 5) {
      this.buildChurchAltar();
    } else if (n === 8) {
      this.buildHouseBuilding();
    } else if (n === 10) {
      this.buildMagicCastle();
    }
  }

  buildWaterSlide() {
    const g = this.add.graphics().setDepth(4);
    g.lineStyle(16, 0x0284c7);
    g.beginPath();
    g.moveTo(700, 250);
    g.lineTo(850, 320);
    g.lineTo(1050, 460);
    g.lineTo(1300, 600);
    g.strokePath();

    g.lineStyle(8, 0xfacc15);
    g.beginPath();
    g.moveTo(700, 250);
    g.lineTo(850, 320);
    g.lineTo(1050, 460);
    g.lineTo(1300, 600);
    g.strokePath();
  }

  buildCarScene() {
    const g = this.add.graphics().setDepth(6);
    g.fillStyle(0x1e293b);
    g.fillRoundedRect(1400, 560, 260, 80, 12);
    g.fillStyle(0x334155);
    g.fillRoundedRect(1440, 510, 180, 60, 8);
    g.fillStyle(0x38bdf8, 0.7);
    g.fillRect(1460, 520, 60, 40);
    g.fillRect(1540, 520, 60, 40);
    g.fillStyle(0x0f172a);
    g.fillCircle(1460, 640, 24);
    g.fillCircle(1620, 640, 24);
    g.fillStyle(0x94a3b8);
    g.fillCircle(1460, 640, 10);
    g.fillCircle(1620, 640, 10);
  }

  buildChurchAltar() {
    const g = this.add.graphics().setDepth(6);
    g.fillStyle(0xffffff);
    g.fillRoundedRect(3100, 560, 220, 80, 6);
    g.fillStyle(0xfde047);
    g.fillRect(3110, 570, 200, 6);
    this.add.image(3210, 510, "cross").setScale(1.4).setDepth(7);
  }

  buildHouseBuilding() {
    const g = this.add.graphics().setDepth(4);
    g.fillStyle(0xb45309);
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 8; c++) {
        g.fillRect(2800 + c * 38, 480 + r * 22, 34, 18);
      }
    }
    g.fillStyle(0x78350f);
    g.fillTriangle(2780, 480, 2950, 400, 3120, 480);
  }

  buildMagicCastle() {
    const g = this.add.graphics().setDepth(3);
    g.fillStyle(0x3b82f6, 0.7);
    g.fillRect(2900, 280, 240, 360);
    g.fillTriangle(2880, 280, 2940, 180, 3000, 280);
    g.fillTriangle(3040, 280, 3100, 180, 3160, 280);
    g.fillTriangle(2960, 220, 3020, 120, 3080, 220);
    g.fillStyle(0xfde047, 0.85);
    g.fillRoundedRect(2980, 330, 80, 120, 40);
  }

  spawnCollectibles() {
    const n = this.chapterNumber;
    const items: CollectibleItem[] = chapterCollectibles[n] || [
      { id: `c${n}-1`, emoji: "✨", title: "Lembrança Especial", desc: "Um momento marcante desta fase" },
      { id: `c${n}-2`, emoji: "💛", title: "Gesto de Amor", desc: "O companheirismo vivido a dois" },
      { id: `c${n}-3`, emoji: "🕊️", title: "Esperança", desc: "A certeza de um futuro abençoado" },
      { id: `c${n}-4`, emoji: "🌟", title: "Conquista", desc: "Mais uma vitória construída juntos" },
    ];

    const spots = [
      [980, 290],
      [1650, 400],
      [2200, 230],
      [2850, 380],
    ];

    spots.forEach(([x, y], i) => {
      const item = items[i] || items[0]!;
      const glow = this.add.image(x!, y!, "orb").setBlendMode(Phaser.BlendModes.ADD).setDepth(15);
      const em = this.add.text(x!, y!, item.emoji, { fontSize: "32px" }).setOrigin(0.5).setDepth(16);
      const z = this.physics.add.image(x!, y!, "spark").setVisible(false);
      (z.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      z.setCircle(8).setScale(4);

      this.tweens.add({ targets: [glow, em], y: y! - 12, yoyo: true, repeat: -1, duration: 1200, ease: "Sine.easeInOut" });
      this.tweens.add({ targets: glow, scale: 1.3, alpha: 0.7, yoyo: true, repeat: -1, duration: 800 });

      this.physics.add.overlap(this.player, z, () => {
        z.destroy();
        this.burst(x!, y!, 0xffd27a, 24);
        this.tweens.add({
          targets: [glow, em],
          scale: 2.2,
          alpha: 0,
          duration: 450,
          onComplete: () => {
            glow.destroy();
            em.destroy();
          },
        });

        this.collectedItems++;
        this.score += 100;

        // Feedback sonoro e visual imediato no jogo
        this.floatingText(x!, y! - 20, `+100  ${item.emoji} ${item.title}`, "#ffdf79");
        this.bridge.emit({ type: "sfx", name: "collect" });
        this.bridge.emit({ type: "collect", item });
        this.hud();
      });
    });

    // Corações dourados colecionáveis
    const heartSpots = [
      [480, 480],
      [760, 390],
      [1360, 460],
      [1720, 580],
      [2040, 330],
      [2560, 460],
      [2940, 390],
      [3350, 580],
    ];
    this.heartsTotal = heartSpots.length;

    heartSpots.forEach(([x, y]) => {
      const h = this.physics.add.image(x!, y!, "heart").setDepth(14);
      (h.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      this.tweens.add({ targets: h, y: y! - 8, yoyo: true, repeat: -1, duration: 700 + Math.random() * 300 });

      this.physics.add.overlap(this.player, h, () => {
        h.destroy();
        this.hearts++;
        this.score += 25;
        this.burst(x!, y!, 0xffc94a, 10);
        this.floatingText(x!, y! - 15, "+25 💛", "#ffea79");
        this.bridge.emit({ type: "sfx", name: "heart" });
        this.hud();
      });
    });
  }

  onDialogClosed(id: string) {
    if (id === "mid") {
      this.talkedMariana = true;
      this.hud();
      return;
    }
    if (id !== "final") return;

    this.done = true;
    this.player.setVelocity(0, 0);

    const targetX = this.danelle ? this.danelle.x - 48 : 2800;
    this.tweens.add({ targets: this.player, x: targetX, duration: 900, ease: "Sine.easeOut" });

    this.time.delayedCall(1000, () => {
      const sfxName = this.chapterNumber === 5 ? "rock" : this.chapterNumber === 10 ? "firework" : "success";
      this.bridge.emit({ type: "sfx", name: sfxName });

      const px = this.danelle ? this.danelle.x - 24 : this.player.x;
      const py = this.danelle ? this.danelle.y - 60 : this.player.y - 60;

      for (let i = 0; i < 10; i++) {
        this.time.delayedCall(i * 150, () => this.burst(px + (Math.random() * 80 - 40), py - Math.random() * 60, 0xff8fa3, 16));
      }

      const heart = this.add.image(px, py, "heart").setScale(0).setDepth(50);
      this.tweens.add({ targets: heart, scale: 3.5, y: py - 70, duration: 1500, ease: "Back.easeOut" });
      this.cameras.main.zoomTo(1.4, 2000, "Sine.easeInOut");
    });

    this.time.delayedCall(3600, () => {
      this.cameras.main.fadeOut(1000, 11, 28, 65);
      this.time.delayedCall(1100, () => {
        this.bridge.emit({
          type: "complete",
          chapter: this.chapterNumber,
          hearts: this.hearts,
          heartsTotal: this.heartsTotal,
          score: this.score + 500,
        });
      });
    });
  }

  override update(_time: number, delta: number) {
    const p = this.player;
    const body = p.body as Phaser.Physics.Arcade.Body;

    if (p.y > H + 60) {
      p.setPosition(Math.max(120, p.x - 280), 400);
      p.setVelocity(0, 0);
      this.cameras.main.flash(300, 255, 220, 150);
    }

    const nearMariana = this.mariana && Math.abs(p.x - this.mariana.x) < 110 && !this.talkedMariana;
    const targetNPC = this.danelle || this.player;
    const nearTarget = (this.danelle ? Math.abs(p.x - this.danelle.x) < 120 : p.x > 2600) && !this.done;

    if (nearMariana) {
      this.prompt.setVisible(true).setPosition(this.mariana!.x, this.mariana!.y - 75).setText("E / ✋ Falar com Mariana");
    } else if (nearTarget) {
      this.prompt.setVisible(true).setPosition(targetNPC.x, targetNPC.y - 75).setText("E / ✋ Conversar");
    } else {
      this.prompt.setVisible(false);
    }

    // Sincronizar HUD a cada 400ms para rastreamento de waypoint
    this.hudSyncTimer += delta;
    if (this.hudSyncTimer > 400) {
      this.hudSyncTimer = 0;
      this.hud();
    }

    if (this.done || this.bridge.blocked()) {
      p.setVelocityX(0);
      this.jumpPrev = true;
      this.actPrev = true;
      this.actQ = this.jumpQ = false;
      return;
    }

    const i = this.bridge.input;
    const k = this.keys;
    const left = i.left || k.LEFT.isDown || k.A.isDown;
    const right = i.right || k.RIGHT.isDown || k.D.isDown;
    const jumpQ = this.jumpQ;
    const actQ = this.actQ;
    this.jumpQ = this.actQ = false;

    const jump = i.jump || k.UP.isDown || k.W.isDown || k.SPACE.isDown;
    const act = i.act || k.E.isDown || k.ENTER.isDown;
    const sp = SPEED * (i.run || k.SHIFT.isDown ? RUN : 1);

    p.setVelocityX(left ? -sp : right ? sp : 0);
    if (left) p.setFlipX(true);
    else if (right) p.setFlipX(false);

    const ground = body.blocked.down;

    // Coyote time & Jump buffer
    if (ground) {
      this.coyoteTimer = 130;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer -= delta;
    }

    if ((jump && !this.jumpPrev) || jumpQ) {
      this.jumpBufferTimer = 150;
    } else if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= delta;
    }

    const canJump = ground || this.coyoteTimer > 0;
    const wantsJump = this.jumpBufferTimer > 0;

    if (wantsJump && canJump) {
      p.setVelocityY(-JUMP);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.bridge.emit({ type: "sfx", name: "jump" });
      p.setScale(0.9, 1.1);
    }

    if (!jump && body.velocity.y < -200) {
      p.setVelocityY(body.velocity.y * 0.85);
    }
    if (ground && this.wasAir) {
      p.setScale(1.12, 0.88);
      this.bridge.emit({ type: "sfx", name: "land" });
    }
    this.wasAir = !ground;

    p.scaleX += ((p.flipX ? 1 : 1) - p.scaleX) * 0.2;
    p.scaleY += (1 - p.scaleY) * 0.2;
    p.setAngle(ground && (left || right) ? Math.sin(this.time.now / 70) * 5 : 0);

    if ((act && !this.actPrev) || actQ) {
      const dialogs = chapterDialogsData[this.chapterNumber];
      if (nearMariana && dialogs?.mid) {
        this.mariana!.setFlipX(p.x < this.mariana!.x);
        this.currentDialogId = "mid";
        this.bridge.emit({ type: "dialog", id: "mid", lines: dialogs.mid });
      } else if (nearTarget && dialogs?.final) {
        if (this.danelle) this.danelle.setFlipX(p.x < this.danelle.x);
        this.currentDialogId = "final";
        this.bridge.emit({ type: "dialog", id: "final", lines: dialogs.final });
      }
    }

    this.jumpPrev = jump;
    this.actPrev = act;
  }

  burst(x: number, y: number, tint: number, n: number) {
    const e = this.add.particles(x, y, "spark", {
      speed: { min: 80, max: 260 },
      lifespan: 800,
      scale: { start: 0.8, end: 0 },
      tint,
      blendMode: "ADD",
      emitting: false,
    });
    e.explode(n);
    this.time.delayedCall(1000, () => e.destroy());
  }

  drawChapterBackground() {
    const bgType = this.chapterData.bgType;
    const sky = this.add.graphics().setScrollFactor(0);

    if (bgType === "church") {
      sky.fillGradientStyle(0x1e1b4b, 0x1e1b4b, 0xd97706, 0xfde68a, 1);
      sky.fillRect(0, 0, 1280, H);
      for (let i = 100; i < 1280; i += 280) {
        const win = this.add.graphics().setScrollFactor(0.04);
        win.fillStyle(0xd97706, 0.4);
        win.fillRoundedRect(i, 80, 100, 180, 50);
        win.fillStyle(0x38bdf8, 0.35);
        win.fillRoundedRect(i + 15, 95, 70, 150, 35);
      }
    } else if (bgType === "waterpark") {
      sky.fillGradientStyle(0x0284c7, 0x38bdf8, 0x7dd3fc, 0xbae6fd, 1);
      sky.fillRect(0, 0, 1280, H);
      this.add.circle(1050, 120, 60, 0xfef08a).setScrollFactor(0.02);
    } else if (bgType === "disney") {
      sky.fillGradientStyle(0x0f172a, 0x1e1b4b, 0x312e81, 0x4338ca, 1);
      sky.fillRect(0, 0, 1280, H);
      for (let i = 0; i < 80; i++) {
        this.add.circle(Math.random() * 1280, Math.random() * 320, Math.random() * 2 + 0.5, 0xffffff, Math.random() * 0.8 + 0.3).setScrollFactor(0);
      }
    } else if (bgType === "jp" || bgType === "trips") {
      sky.fillGradientStyle(0x0369a1, 0x0ea5e9, 0xf59e0b, 0xfde68a, 1);
      sky.fillRect(0, 0, 1280, H);
      this.add.circle(850, 420, 70, 0xfef08a).setScrollFactor(0.03);
    } else {
      sky.fillGradientStyle(0x0b1f4d, 0x1e1b4b, 0xf08a4b, 0xf6c177, 1);
      sky.fillRect(0, 0, 1280, H);
      for (let i = 0; i < 50; i++) {
        this.add.circle(Math.random() * 1280, Math.random() * 240, Math.random() * 1.5 + 0.4, 0xffffff, Math.random() * 0.7 + 0.2).setScrollFactor(0);
      }
    }

    const layer = (f: number, col: number, baseY: number, minH: number, maxH: number) => {
      const g = this.add.graphics().setScrollFactor(f);
      const span = 1280 + W * f + 200;
      for (let x = -100; x < span; ) {
        const w = 70 + Math.random() * 100;
        const h = minH + Math.random() * (maxH - minH);
        g.fillStyle(col);
        g.fillRect(x, baseY - h, w, h + 200);
        x += w + 8;
      }
    };

    layer(0.15, 0x4c1d95, 600, 100, 240);
    layer(0.35, 0x312e81, 640, 120, 280);
    layer(0.6, 0x1e1b4b, 680, 80, 220);
  }
}
