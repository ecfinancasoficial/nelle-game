import Phaser from "phaser";
import type { Bridge } from "../bridge";
import { chapterCollectibles, chapterHints, companionText, uiExtrasText, type Chapter, type CollectibleItem } from "../content";
import { getEffectiveChapters, getEffectiveDialogs } from "../customContent";
import { makeTextures } from "./textures";
import { bevelPlatform, buildDepthLandscape, characterShadowRig, scenePalette, type ScenePalette } from "./depth";
import { EnvironmentInteractions } from "./interactions";
import { ChapterWeather } from "./weather";
import { atTogetherDestination, canSwitchCharacter, isTogetherChapter, otherCharacter, type PlayableCharacter } from "../companionRules";

const W = 3800;
const H = 720;
const SPEED = 260;
const RUN = 1.6;
const JUMP = 650;

type LevelLayout = {
  plats: [number, number, number][];
  collectibles: [number, number][];
  hearts: [number, number][];
};

function getLevelLayout(n: number): LevelLayout {
  if (n === 3) {
    // Layout do Parque Aquático: deixa espaço limpo para a torre do toboágua (x=520..830)
    return {
      plats: [
        [320, 535, 170],
        [860, 350, 200],
        [1140, 440, 180],
        [1420, 520, 180],
        [1680, 430, 190],
        [1940, 340, 190],
        [2200, 260, 200],
        [2480, 350, 180],
        [2740, 440, 180],
        [3000, 350, 200],
        [3280, 460, 180],
      ],
      collectibles: [
        [960, 290],
        [1775, 370],
        [2300, 200],
        [3100, 290],
      ],
      hearts: [
        [410, 480],
        [760, 195],
        [1230, 380],
        [1510, 460],
        [1775, 580],
        [2035, 280],
        [2570, 290],
        [3370, 400],
      ],
    };
  }

  if (n === 7 || n === 12) {
    // Layout Ondas / Praias
    return {
      plats: [
        [320, 535, 190],
        [580, 445, 200],
        [850, 360, 200],
        [1120, 460, 180],
        [1420, 535, 200],
        [1690, 445, 190],
        [1950, 360, 190],
        [2210, 280, 210],
        [2490, 380, 180],
        [2750, 480, 190],
        [3010, 390, 200],
        [3290, 500, 170],
      ],
      collectibles: [
        [950, 300],
        [1785, 385],
        [2315, 220],
        [3110, 330],
      ],
      hearts: [
        [415, 475],
        [680, 385],
        [1210, 400],
        [1520, 475],
        [1785, 580],
        [2045, 300],
        [2580, 320],
        [3375, 440],
      ],
    };
  }

  if (n === 4 || n === 5 || n === 8 || n === 9) {
    // Layout Arco Triplo Equilibrado
    return {
      plats: [
        [400, 535, 190],
        [650, 450, 190],
        [910, 535, 180],
        [1260, 530, 180],
        [1520, 440, 200],
        [1790, 350, 200],
        [2060, 445, 180],
        [2350, 525, 180],
        [2600, 435, 190],
        [2860, 345, 210],
        [3140, 450, 180],
      ],
      collectibles: [
        [745, 390],
        [1620, 380],
        [2695, 375],
        [2965, 285],
      ],
      hearts: [
        [495, 475],
        [1000, 475],
        [1350, 470],
        [1890, 290],
        [2150, 385],
        [2440, 465],
        [2965, 580],
        [3230, 390],
      ],
    };
  }

  if (n === 10 || n === 13 || n === 14) {
    // Layout Grande Escalada Mágica
    return {
      plats: [
        [350, 535, 180],
        [600, 445, 190],
        [860, 355, 200],
        [1130, 270, 190],
        [1410, 365, 190],
        [1670, 455, 190],
        [1940, 535, 180],
        [2220, 445, 190],
        [2480, 350, 200],
        [2750, 260, 200],
        [3020, 355, 200],
        [3290, 465, 180],
      ],
      collectibles: [
        [960, 295],
        [1765, 395],
        [2580, 290],
        [3120, 295],
      ],
      hearts: [
        [440, 475],
        [695, 385],
        [1225, 210],
        [1505, 305],
        [2030, 475],
        [2315, 385],
        [2850, 200],
        [3380, 405],
      ],
    };
  }

  // Layout Padrão Clássico (Fases 1, 2, 6, 11)
  return {
    plats: [
      [360, 530, 180],
      [600, 440, 180],
      [860, 350, 200],
      [1140, 440, 180],
      [1400, 520, 180],
      [1660, 430, 180],
      [1920, 340, 180],
      [2180, 260, 200],
      [2460, 350, 180],
      [2720, 440, 180],
      [2980, 350, 200],
      [3260, 460, 180],
    ],
    collectibles: [
      [960, 290],
      [1750, 370],
      [2280, 200],
      [3080, 290],
    ],
    hearts: [
      [450, 470],
      [690, 380],
      [1230, 380],
      [1490, 460],
      [1750, 580],
      [2010, 280],
      [2550, 290],
      [3350, 400],
    ],
  };
}

export class StoryScene extends Phaser.Scene {
  bridge!: Bridge;
  chapterNumber = 1;
  chapterData!: Chapter;

  player!: Phaser.Physics.Arcade.Sprite;
  danelle: Phaser.Physics.Arcade.Sprite | undefined;
  eduardo: Phaser.Physics.Arcade.Sprite | undefined;
  controlledCharacter: PlayableCharacter = "eduardo";
  switchQueued = false;
  switchCooldown = 0;
  destinationX = 3300;
  companionTrail: { x: number; y: number; time: number; grounded: boolean }[] = [];
  trailTimer = 0;
  mariana: Phaser.Physics.Arcade.Sprite | undefined;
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

  // Interatividade especial: Toboágua
  isSliding = false;
  slideCooldown = false;

  // Gamefeel: Coyote time, Jump buffering & Double Jump
  coyoteTimer = 0;
  jumpBufferTimer = 0;
  jumpsLeft = 2;
  hudSyncTimer = 0;

  talkedMariana = false;
  currentDialogId = "";
  hasRiddenSlide = false;
  collectibleStates: { x: number; y: number; collected: boolean; item: CollectibleItem }[] = [];
  houseStageG?: Phaser.GameObjects.Graphics | undefined;
  houseStageLabel?: Phaser.GameObjects.Text | undefined;
  lastTripZone = "";
  visualPalette?: ScenePalette;
  updateDepth: (() => void) | undefined;
  interactions?: EnvironmentInteractions;
  weather: ChapterWeather | undefined;

  constructor() {
    super("StoryScene");
  }

  init(data?: { chapter?: number }) {
    this.chapterNumber = data?.chapter || (this.registry.get("activeChapter") as number) || 1;
    const effectiveChapters = getEffectiveChapters();
    const found = effectiveChapters.find((c) => c.n === this.chapterNumber);
    const chapter = found || effectiveChapters[0];
    if (!chapter) throw new Error("Nenhum capítulo disponível");
    this.chapterData = chapter;
    this.controlledCharacter = "eduardo";
    this.switchQueued = false;
    this.switchCooldown = 0;
    this.destinationX = this.chapterNumber === 2 ? 2600 : 3300;
    this.companionTrail = [];
    this.trailTimer = 0;
    this.danelle = undefined;
    this.eduardo = undefined;
    this.mariana = undefined;
    this.collectedItems = 0;
    this.hearts = 0;
    this.score = 0;
    this.done = false;
    this.talkedMariana = false;
    this.currentDialogId = "";
    this.hasRiddenSlide = false;
    this.isSliding = false;
    this.slideCooldown = false;
    this.familyNPCs = [];
    this.collectibleStates = [];
    this.houseStageG = undefined;
    this.houseStageLabel = undefined;
    this.lastTripZone = "";
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.jumpsLeft = 2;
    this.hudSyncTimer = 0;
    this.updateDepth = undefined;
    this.weather = undefined;
  }

  create() {
    this.bridge = this.registry.get("bridge");
    this.visualPalette = scenePalette();
    makeTextures(this);

    this.physics.world.setBounds(0, 0, W, H + 250);
    this.drawChapterBackground();

    const solids = this.physics.add.staticGroup();
    this.buildLevelPlatforms(solids);

    this.spawnCharacters(solids);
    this.updateDepth = characterShadowRig(this, this.visualPalette, [this.player, ...this.familyNPCs, ...(this.danelle ? [this.danelle] : []), ...(this.mariana ? [this.mariana] : [])], solids);
    this.spawnCollectibles();
    this.createWeatherEffects();
    this.interactions = new EnvironmentInteractions(this);

    // Fogos interativos clicáveis na fase da Disney
    if (this.chapterNumber === 10) {
      this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
        if (pointer.worldY < 480 && !this.done && !this.bridge.blocked() && !this.interactions?.busy) {
          this.launchFirework(pointer.worldX, pointer.worldY);
        }
      });
    }

    // Ouvinte para conclusão do minigame do celular no carro (Fase 4)
    this.game.events.on("phoneComplete", this.onPhoneComplete, this);
    this.events.once("shutdown", () => this.game.events.off("phoneComplete", this.onPhoneComplete, this));

    // Ouvinte para confirmar conclusão mesmo com itens pendentes
    this.game.events.on("forceFinishChapter", this.onForceFinishChapter, this);
    this.events.once("shutdown", () => this.game.events.off("forceFinishChapter", this.onForceFinishChapter, this));

    // Prompt de interação com destaque visual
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

    // Câmera suave
    this.cameras.main.setBounds(0, 0, W, H).startFollow(this.player, true, 0.08, 0.08, 0, 80);
    this.cameras.main.fadeIn(1000, 10, 25, 60);

    this.game.events.on("switchCharacter", this.queueCharacterSwitch, this);
    this.events.once("shutdown", () => this.game.events.off("switchCharacter", this.queueCharacterSwitch, this));

    // Teclado
    const kb = this.input.keyboard;
    if (!kb) return;
    this.keys = kb.addKeys("LEFT,RIGHT,UP,A,D,W,SPACE,E,ENTER,SHIFT") as typeof this.keys;
    kb.on("keydown", (ev: KeyboardEvent) => {
      if (this.bridge.blocked() || ev.repeat) return;
      if (["t", "T", "c", "C"].includes(ev.key)) this.queueCharacterSwitch();
      if (["e", "E", "Enter"].includes(ev.key)) this.actQ = true;
      if ([" ", "ArrowUp", "w", "W"].includes(ev.key)) this.jumpQ = true;
    });

    this.hud();

    // Diálogo de abertura do capítulo
    const dialogs = getEffectiveDialogs(this.chapterNumber);
    if (dialogs?.intro) {
      this.time.delayedCall(800, () => {
        this.currentDialogId = "intro";
        this.bridge.emit({ type: "dialog", id: "intro", lines: dialogs.intro });
      });
    }

    this.game.events.on("dialogClosed", this.onDialogClosed, this);
    this.events.once("shutdown", () => this.game.events.off("dialogClosed", this.onDialogClosed, this));
  }

  getCurrentHint(): string | undefined {
    const n = this.chapterNumber;
    const px = this.player ? this.player.x : 0;
    if (n === 1) {
      if (px < 950 && !this.done) return chapterHints[1];
      return undefined;
    }
    if (n === 3) {
      if (!this.hasRiddenSlide && px < 1400) return chapterHints[3];
      return companionText.waterparkHint;
    }
    return chapterHints[n];
  }

  getCurrentObjective(): {
    objective: string;
    targetX: number;
    specialTarget: { x: number; emoji: string; label: string } | null;
    endX: number;
  } {
    const n = this.chapterNumber;
    const px = this.player ? this.player.x : 140;
    const endX = isTogetherChapter(n) ? this.destinationX : n === 4 ? 1530 : this.danelle ? this.danelle.x : 3300;
    let targetX = endX;
    let objective = this.chapterData.objective;
    let specialTarget: { x: number; emoji: string; label: string } | null = null;

    if ((n === 1 || n === 2) && !this.talkedMariana && this.mariana) {
      specialTarget = { x: this.mariana.x, emoji: "💖", label: "Mariana" };
    } else if (n === 3 && !this.hasRiddenSlide) {
      specialTarget = { x: 760, emoji: "🏊", label: "Toboágua" };
    } else if (n === 4) {
      specialTarget = { x: 1530, emoji: "🚗", label: "Carro" };
    } else if (this.interactions?.pending) {
      specialTarget = { x: this.interactions.x, emoji: n === 10 ? "🎢" : "✨", label: this.interactions.label };
    }

    if ((n === 1 || n === 2) && !this.talkedMariana && this.mariana) {
      objective = "Encontre a prima Mariana";
      targetX = this.mariana.x;
    } else if (this.collectedItems < this.totalItems) {
      const remaining = this.collectibleStates.filter((c) => !c.collected);
      if (remaining.length > 0) {
        const nearest = remaining.reduce((best, cur) =>
          Math.abs(cur.x - px) < Math.abs(best.x - px) ? cur : best
        );
        targetX = nearest.x;
        objective = `Colete as lembranças (${this.collectedItems}/${this.totalItems}) · próx: ${nearest.item.emoji}`;
      } else {
        objective = `Colete as lembranças da fase (${this.collectedItems}/${this.totalItems})`;
      }
    } else if (n === 4) {
      objective = "Vá até o carro e envie o pedido pelo celular 💍";
      targetX = 1530;
    } else if (isTogetherChapter(n)) {
      objective = companionText.destination;
      targetX = this.destinationX;
    } else if (this.danelle) {
      objective = "Vá ao encontro de Danelle!";
      targetX = this.danelle.x;
    }
    return { objective, targetX, specialTarget, endX };
  }

  hud() {
    const { objective, targetX, specialTarget, endX } = this.getCurrentObjective();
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
      endX,
      worldWidth: W,
      progressItems: this.collectibleStates.map((c) => ({ x: c.x, collected: c.collected, emoji: c.item.emoji })),
      specialTarget,
      hint: this.getCurrentHint(),
      character: this.controlledCharacter,
      canSwitch: this.switchAllowed,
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

  get companion(): Phaser.Physics.Arcade.Sprite | undefined {
    if (!isTogetherChapter(this.chapterNumber)) return undefined;
    return this.controlledCharacter === "eduardo" ? this.danelle : this.eduardo;
  }

  get switchAllowed(): boolean {
    return !!this.companion && canSwitchCharacter(this.chapterNumber, this.bridge.blocked(), this.isSliding || !!this.interactions?.busy, this.done || this.currentDialogId === "final");
  }

  getCoupleActors(): Phaser.Physics.Arcade.Sprite[] {
    return [this.eduardo, this.danelle].filter((actor): actor is Phaser.Physics.Arcade.Sprite => !!actor);
  }

  queueCharacterSwitch() {
    if (this.switchAllowed) this.switchQueued = true;
  }

  switchCharacter() {
    const next = this.companion;
    if (!next || !this.switchAllowed || this.switchCooldown > 0) return;
    this.player.setVelocityX(0).setAngle(0).setScale(1);
    this.player = next;
    this.controlledCharacter = otherCharacter(this.controlledCharacter);
    this.switchCooldown = 450;
    this.jumpBufferTimer = this.coyoteTimer = 0;
    this.jumpQ = this.actQ = false;
    this.jumpPrev = this.actPrev = true;
    this.companionTrail = [];
    this.cameras.main.startFollow(next, true, 0.08, 0.08, 0, 80);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && this.visualPalette) this.burst(next.x, next.y - 30, this.visualPalette.rim, 8);
    this.bridge.emit({ type: "sfx", name: "heart" });
    this.hud();
  }

  followCompanion(delta: number) {
    const partner = this.companion;
    const leaderBody = this.player.body as Phaser.Physics.Arcade.Body;
    if (!partner || !partner.body || !partner.body.enable) return;
    const body = partner.body as Phaser.Physics.Arcade.Body;
    this.trailTimer += delta;
    if (this.trailTimer >= 65) {
      this.trailTimer = 0;
      this.companionTrail.push({ x: this.player.x, y: this.player.y, time: this.time.now, grounded: leaderBody.blocked.down });
    }
    while (this.companionTrail.length > 1 && (this.companionTrail[1]?.time ?? this.time.now) < this.time.now - 260) this.companionTrail.shift();
    const target = this.companionTrail[0];
    if (!target) return;
    const distance = target.x - partner.x;
    // A safe catch-up avoids stranded companions without moving the leader or granting items.
    if ((Math.abs(distance) > 520 || partner.y > H + 60) && target.grounded) {
      body.reset(target.x - (this.player.flipX ? -55 : 55), target.y);
      partner.setVelocity(0, 0);
      return;
    }
    const moving = Math.abs(distance) > 38;
    partner.setVelocityX(moving ? Math.sign(distance) * Math.min(SPEED * RUN, Math.max(SPEED, Math.abs(distance) * 3)) : 0);
    if (moving) partner.setFlipX(distance < 0);
    if (body.blocked.down && (target.y < partner.y - 45 || (moving && (body.blocked.left || body.blocked.right)))) partner.setVelocityY(-JUMP);
    partner.setAngle(body.blocked.down && moving ? Math.sin(this.time.now / 75) * 4 : 0);
    partner.scaleX += (1 - partner.scaleX) * 0.2;
    partner.scaleY += (1 - partner.scaleY) * 0.2;
  }

  prepareFinale() {
    const partner = this.companion;
    if (partner) {
      const leaderBody = this.player.body as Phaser.Physics.Arcade.Body;
      const partnerBody = partner.body as Phaser.Physics.Arcade.Body;
      leaderBody.reset(this.destinationX - 24, 590);
      partnerBody.reset(this.destinationX + 24, 590);
      this.player.setVelocity(0).setFlipX(false).setAngle(0);
      partner.setVelocity(0).setFlipX(true).setAngle(0);
      this.companionTrail = [];
    } else if (this.danelle) this.danelle.setFlipX(this.player.x < this.danelle.x);

    // Reunir os filhos junto ao casal nas fases em família (Fases 9 a 14)
    if (this.familyNPCs.length > 0) {
      const centerX = isTogetherChapter(this.chapterNumber) ? this.destinationX : this.danelle ? this.danelle.x - 24 : this.player.x;
      const kidOffsets = [-76, 76, 120];
      this.familyNPCs.forEach((kid, idx) => {
        const offset = kidOffsets[idx] ?? 150;
        const body = kid.body as Phaser.Physics.Arcade.Body | undefined;
        if (body) body.reset(centerX + offset, 595);
        else kid.setPosition(centerX + offset, 595);
        kid.setVelocity(0).setFlipX(offset > 0).setAngle(0);
      });
    }
  }

  spawnCharacters(solids: Phaser.Physics.Arcade.StaticGroup) {
    const n = this.chapterNumber;
    const playerTexture = n === 5 ? "eduardo_suit" : "eduardo";
    const danelleTexture = n === 5 ? "danelle_bride" : "danelle";

    // Jogador Eduardo
    this.player = this.physics.add.sprite(140, 560, playerTexture).setCollideWorldBounds(true);
    this.player.setGravityY(1400).setSize(30, 80).setOffset(10, 6).setDepth(20);
    this.physics.add.collider(this.player, solids);
    this.eduardo = this.player;

    // Danelle
    if (n !== 4) {
      const danelleX = isTogetherChapter(n) ? 205 : n === 1 ? 3400 : n === 5 ? 3200 : 3300;
      this.danelle = this.physics.add.sprite(danelleX, 560, danelleTexture).setFlipX(true).setDepth(20);
      this.danelle.setGravityY(1400).setSize(30, 80).setOffset(10, 6).setCollideWorldBounds(true);
      this.physics.add.collider(this.danelle, solids);
      if (!isTogetherChapter(n)) this.tweens.add({ targets: this.danelle, scaleY: 1.03, yoyo: true, repeat: -1, duration: 900, ease: "Sine.easeInOut" });
    }

    // Mariana (Fases 1 e 2)
    if (n === 1 || n === 2) {
      const mx = n === 1 ? 1600 : 1100;
      this.mariana = this.physics.add.sprite(mx, 560, "mariana").setDepth(20);
      this.mariana.setGravityY(1400).setSize(30, 80).setOffset(10, 6);
      this.physics.add.collider(this.mariana, solids);
      this.tweens.add({ targets: this.mariana, scaleY: 1.04, yoyo: true, repeat: -1, duration: 800, ease: "Sine.easeInOut" });
    }

    // Filhos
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
      if (this.visualPalette) bevelPlatform(this, this.visualPalette, x, y, w, h);
      const b = solids.create(x + w / 2, y + h / 2, undefined) as Phaser.Physics.Arcade.Sprite;
      b.setVisible(false).setDisplaySize(w, h).refreshBody();
    };

    // Chão com pequenas pontes sobre os vãos para garantir 100% de acessibilidade
    block(0, 640, 1200, 80);
    block(1200, 640, 150, 40); // Ponte suave sobre vão 1
    block(1350, 640, 1100, 80);
    block(2450, 640, 150, 40); // Ponte suave sobre vão 2
    block(2600, 640, 1200, 80);

    // Escadaria suave e variada por capítulo (todos os saltos têm altura <= 95px e vão curto)
    const layout = getLevelLayout(n);
    layout.plats.forEach(([x, y, w]) => block(x, y, w, 26));

    // Elementos cenográficos detalhados por fase
    if (n === 1) {
      this.buildPartyScene();
    } else if (n === 2) {
      this.buildRoomScene();
    } else if (n === 3) {
      this.buildWaterParkScene(solids);
    } else if (n === 4) {
      this.buildCarScene();
    } else if (n === 5) {
      this.buildChurchAltar();
    } else if (n === 6) {
      this.buildBahiaScene();
    } else if (n === 7) {
      this.buildTripsScene();
    } else if (n === 8) {
      this.buildHouseBuilding();
    } else if (n === 9) {
      this.buildTwinsNurseryScene();
    } else if (n === 10) {
      this.buildMagicCastle();
    } else if (n === 11) {
      this.buildDanielNurseryScene();
    } else if (n === 12) {
      this.buildJoaoPessoaScene();
    } else if (n === 13) {
      this.buildRoutineScene();
    } else if (n === 14) {
      this.buildFutureHorizonScene();
    }

    if (isTogetherChapter(n)) {
      this.buildDestinationLandmark();
    }
  }

  // Marco visual iluminado de chegada nas fases em dupla
  buildDestinationLandmark() {
    const x = this.destinationX;
    const g = this.add.graphics().setDepth(6);
    g.fillStyle(0x78350f);
    g.fillRect(x - 52, 515, 8, 125);
    g.fillRect(x + 44, 515, 8, 125);
    g.lineStyle(6, 0xfde047, 0.9);
    g.beginPath();
    g.arc(x, 515, 48, Math.PI, 0);
    g.strokePath();

    const orb = this.add.image(x, 510, "orb").setScale(1.8).setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: orb, alpha: 0.45, scale: 2.2, yoyo: true, repeat: -1, duration: 1200, ease: "Sine.easeInOut" });

    this.add
      .text(x, 452, uiExtrasText.landmarkLabel, {
        fontFamily: "Nunito, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fef08a",
        backgroundColor: "#0b1f4dcc",
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(8);
  }

  // Cenario Fase 1: Festa de Família Brasileira
  buildPartyScene() {
    const g = this.add.graphics().setDepth(4);
    // Postes com varais de luzinhas piscando
    for (let x = 300; x < W; x += 400) {
      g.fillStyle(0x334155);
      g.fillRect(x, 480, 8, 160);
      // Fio curvado de luzes
      g.lineStyle(2, 0xfde68a, 0.7);
      g.beginPath();
      g.moveTo(x + 4, 485);
      g.lineTo(x + 200, 510);
      g.lineTo(x + 400, 485);
      g.strokePath();

      // Luzinhas coloridas suspensas
      for (let lx = x + 30; lx < x + 380; lx += 45) {
        const light = this.add.image(lx, 500 + Math.sin(lx) * 8, "orb").setScale(0.35).setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
          targets: light,
          alpha: 0.3,
          yoyo: true,
          repeat: -1,
          duration: 600 + Math.random() * 400,
        });
      }
    }

    // Mesas de festa de madeira com toalhas xadrez
    [600, 1400, 2200, 3000].forEach((tx) => {
      g.fillStyle(0x78350f);
      g.fillRect(tx, 590, 70, 50);
      g.fillStyle(0xef4444);
      g.fillRoundedRect(tx - 10, 580, 90, 14, 3);
    });
  }

  // Cenario Fase 2: Casa da Madrinha / Quarto Aconchegante
  buildRoomScene() {
    const g = this.add.graphics().setDepth(4);
    // Janela com luz suave da tarde
    g.fillStyle(0x38bdf8, 0.4);
    g.fillRoundedRect(2500, 360, 90, 130, 8);
    g.lineStyle(4, 0xffffff);
    g.strokeRoundedRect(2500, 360, 90, 130, 8);
    g.lineBetween(2545, 360, 2545, 490);
    g.lineBetween(2500, 425, 2590, 425);

    // Abajur com iluminação quente
    const lampGlow = this.add.image(2680, 530, "orb").setScale(1.8).setDepth(6).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: lampGlow, alpha: 0.65, yoyo: true, repeat: -1, duration: 1500 });

    // Tapete no chão do quarto
    g.fillStyle(0xb91c1c, 0.8);
    g.fillRoundedRect(2520, 630, 180, 10, 4);
  }

  // Cenario Fase 3: Parque Aquático Grandioso e Toboágua Jogável
  buildWaterParkScene(solids: Phaser.Physics.Arcade.StaticGroup) {
    const g = this.add.graphics().setDepth(4);

    // 1. Torre de acesso do toboágua com degraus em escada
    const block = (x: number, y: number, w: number, h: number) => {
      this.add.tileSprite(x, y, w, h, "ground_water").setOrigin(0).setDepth(5);
      if (this.visualPalette) bevelPlatform(this, this.visualPalette, x, y, w, h);
      const b = solids.create(x + w / 2, y + h / 2, undefined) as Phaser.Physics.Arcade.Sprite;
      b.setVisible(false).setDisplaySize(w, h).refreshBody();
    };

    // Degraus da torre do toboágua
    block(520, 540, 90, 22);
    block(570, 450, 90, 22);
    block(630, 350, 90, 22);
    block(690, 250, 140, 24); // Plataforma no topo da torre!

    // Estrutura de sustentação da torre
    g.fillStyle(0x0369a1);
    g.fillRect(730, 270, 14, 370);
    g.fillRect(660, 370, 12, 270);
    g.fillRect(600, 470, 12, 170);

    // Placa na base e no topo da torre
    this.add
      .text(500, 595, "⬆️ Suba para o Toboágua! 🏊", {
        fontFamily: "Nunito, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e0f2fe",
        backgroundColor: "#0369a1cc",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(6);

    this.add
      .text(760, 205, "🏊 ENTRADA DO TOBOÁGUA", {
        fontFamily: "Nunito, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#0284c7",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(6);

    // 2. Calha tubular 3D do Toboágua (desce de x=780, y=240 até a piscina em x=1540, y=620)
    // Suportes do toboágua
    g.fillStyle(0xffffff, 0.85);
    g.fillRect(920, 320, 8, 320);
    g.fillRect(1150, 430, 8, 210);
    g.fillRect(1380, 520, 8, 120);

    // Tubo externo ciano
    g.lineStyle(24, 0x0284c7);
    g.beginPath();
    g.moveTo(780, 240);
    g.lineTo(920, 300);
    g.lineTo(1100, 410);
    g.lineTo(1300, 510);
    g.lineTo(1520, 615);
    g.strokePath();

    // Tubo interno amarelo vibrante
    g.lineStyle(14, 0xfacc15);
    g.beginPath();
    g.moveTo(780, 240);
    g.lineTo(920, 300);
    g.lineTo(1100, 410);
    g.lineTo(1300, 510);
    g.lineTo(1520, 615);
    g.strokePath();

    // Reflexo de água na calha
    g.lineStyle(4, 0xffffff, 0.8);
    g.beginPath();
    g.moveTo(785, 236);
    g.lineTo(925, 296);
    g.lineTo(1105, 406);
    g.lineTo(1305, 506);
    g.lineTo(1520, 612);
    g.strokePath();

    // 3. Piscina de chegada com água cristalina ondulando
    g.fillStyle(0x38bdf8, 0.7);
    g.fillRect(1460, 610, 240, 30);
    for (let wx = 1470; wx < 1700; wx += 25) {
      const drop = this.add.image(wx, 612, "spark").setScale(0.6).setDepth(6).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: drop, y: 608, yoyo: true, repeat: -1, duration: 400 + (wx % 300) });
    }

    // 4. Guarda-sóis decorativos e palmeiras no parque
    this.add.image(420, 560, "umbrella").setDepth(6);
    this.add.image(1850, 560, "umbrella").setDepth(6);
    this.add.image(2150, 540, "palm").setScale(0.85).setDepth(4);
    this.add.image(2800, 540, "palm").setScale(0.95).setDepth(4);
  }

  // Mecânica interativa de descer no toboágua
  startWaterSlide() {
    if (this.isSliding || this.slideCooldown) return;
    this.isSliding = true;
    this.slideCooldown = true;
    this.hasRiddenSlide = true;

    const p = this.player;
    const body = p.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    p.setVelocity(0, 0);
    const originalTexture = p.texture.key;
    p.setTexture(this.controlledCharacter === "danelle" ? "danelle_slide" : "eduardo_slide");
    this.hud();
    p.setPosition(770, 220);

    this.floatingText(p.x, p.y - 30, "🌊 Uhuuul! Lá vai!", "#38bdf8");
    this.bridge.emit({ type: "sfx", name: "collect" });

    // Caminho da descida rápida e emocionante
    const trackPoints = [
      { x: 780, y: 220 },
      { x: 920, y: 285 },
      { x: 1100, y: 395 },
      { x: 1300, y: 495 },
      { x: 1530, y: 605 },
    ];

    let step = 0;
    const runStep = () => {
      if (step >= trackPoints.length - 1) {
        // Chegou na piscina: Grande SPLASH!
        this.burstWater(1530, 610, 40);
        this.burst(1530, 610, 0x38bdf8, 30);
        this.cameras.main.shake(200, 0.008);
        this.bridge.emit({ type: "sfx", name: "land" });
        this.bridge.emit({ type: "sfx", name: "success" });

        this.floatingText(1530, 570, "🌊 SPLASH! +150 pts no Toboágua!", "#fde047");
        this.score += 150;
        this.hud();

        // Salto para fora da piscina
        body.setAllowGravity(true);
        p.setTexture(originalTexture);
        p.setVelocityY(-420);
        p.setVelocityX(180);
        this.isSliding = false;
        this.hud();

        this.time.delayedCall(2000, () => {
          this.slideCooldown = false;
        });
        return;
      }

      step++;
      const nextPt = trackPoints[step]!;
      // Efeito de espirros contínuos na descida
      this.burstWater(p.x, p.y, 6);
      this.bridge.emit({ type: "sfx", name: "jump" });

      this.tweens.add({
        targets: p,
        x: nextPt.x,
        y: nextPt.y,
        duration: 280,
        ease: "Quad.easeIn",
        onComplete: runStep,
      });
    };

    runStep();
  }

  burstWater(x: number, y: number, n: number) {
    const e = this.add.particles(x, y, "water_drop", {
      speed: { min: 90, max: 280 },
      lifespan: 700,
      scale: { start: 1, end: 0.2 },
      gravityY: 600,
      emitting: false,
    });
    e.explode(n);
    this.time.delayedCall(900, () => e.destroy());
  }

  // Cenario Fase 4: O Carro e a Noite Estrelada
  buildCarScene() {
    const g = this.add.graphics().setDepth(6);
    // Carro estilizado
    g.fillStyle(0x1e293b);
    g.fillRoundedRect(1400, 560, 260, 80, 12);
    g.fillStyle(0x334155);
    g.fillRoundedRect(1440, 510, 180, 60, 8);
    // Vidros com reflexo da noite
    g.fillStyle(0x38bdf8, 0.7);
    g.fillRect(1460, 520, 60, 40);
    g.fillRect(1540, 520, 60, 40);
    // Faróis dianteiros iluminando o chão
    const cone = this.add.graphics().setDepth(5);
    cone.fillStyle(0xfef08a, 0.25);
    cone.fillTriangle(1660, 580, 1850, 530, 1850, 640);
    // Rodas
    g.fillStyle(0x0f172a);
    g.fillCircle(1460, 640, 24);
    g.fillCircle(1620, 640, 24);
    g.fillStyle(0x94a3b8);
    g.fillCircle(1460, 640, 10);
    g.fillCircle(1620, 640, 10);

    // Sinalização acima do carro
    const carBadge = this.add
      .text(1530, 470, "💍 Carro do Pedido", {
        fontFamily: "Nunito, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fef08a",
        backgroundColor: "#0f172acc",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(7);
    this.tweens.add({ targets: carBadge, y: 462, yoyo: true, repeat: -1, duration: 900, ease: "Sine.easeInOut" });
  }

  // Cenario Fase 5: Igreja Católica e Altar do Casamento
  buildChurchAltar() {
    const g = this.add.graphics().setDepth(6);
    // Tapete vermelho central até o altar
    g.fillStyle(0x991b1b, 0.9);
    g.fillRect(1200, 634, 1900, 8);

    // Bancos de madeira da igreja com convidados celebrando
    for (let bx = 1350; bx < 2900; bx += 220) {
      g.fillStyle(0x78350f);
      g.fillRoundedRect(bx, 580, 60, 50, 4);
      g.fillStyle(0x451a03);
      g.fillRect(bx + 10, 570, 40, 12);
      // Silhuetas carismáticas de familiares nos bancos
      g.fillStyle(0xfbbf24, 0.85);
      g.fillCircle(bx + 20, 558, 9);
      g.fillStyle(0xf472b6, 0.85);
      g.fillCircle(bx + 42, 560, 9);
    }

    // Altar da igreja católica decorado
    g.fillStyle(0xffffff);
    g.fillRoundedRect(3100, 560, 220, 80, 6);
    g.fillStyle(0xfde047);
    g.fillRect(3110, 570, 200, 6);
    this.add.image(3210, 510, "cross").setScale(1.4).setDepth(7);

    // Flores brancas e douradas ao lado do altar
    g.fillStyle(0xffffff);
    g.fillCircle(3090, 580, 8);
    g.fillCircle(3330, 580, 8);
    g.fillStyle(0xfde047);
    g.fillCircle(3090, 580, 4);
    g.fillCircle(3330, 580, 4);
  }

  // Cenario Fase 6: Casinha Aconchegante na Bahia
  buildBahiaScene() {
    const g = this.add.graphics().setDepth(4);
    // Telhado colonial terracota da casinha
    g.fillStyle(0xb45309);
    g.fillTriangle(2400, 480, 2600, 400, 2800, 480);
    g.fillStyle(0xfef3c7);
    g.fillRect(2430, 480, 340, 160);
    // Janelas coloniais azuis abertas
    g.fillStyle(0x0284c7);
    g.fillRect(2470, 520, 50, 60);
    g.fillRect(2680, 520, 50, 60);
    // Coqueiro no quintal
    this.add.image(2950, 540, "palm").setScale(0.95).setDepth(4);
  }

  // Cenario Fase 7: Viagens (Gramado, Noronha e Maragogi)
  buildTripsScene() {
    // 1. Gramado (x = 800)
    const chalé = this.add.graphics().setDepth(4);
    chalé.fillStyle(0x78350f);
    chalé.fillTriangle(700, 520, 820, 430, 940, 520);
    chalé.fillStyle(0x451a03);
    chalé.fillRect(730, 520, 180, 120);
    this.add.text(820, 410, "🌲 Gramado", { fontSize: "16px", fontStyle: "bold", color: "#fef08a" }).setOrigin(0.5);

    // 2. Fernando de Noronha (x = 1900)
    this.add.image(1850, 550, "palm").setScale(0.9).setDepth(4);
    this.add.text(1950, 420, "🏖️ Fernando de Noronha", { fontSize: "16px", fontStyle: "bold", color: "#38bdf8" }).setOrigin(0.5);

    // 3. Maragogi (x = 3000)
    this.add.image(2900, 570, "umbrella").setDepth(6);
    this.add.text(3050, 420, "🐠 Maragogi", { fontSize: "16px", fontStyle: "bold", color: "#67e8f9" }).setOrigin(0.5);
  }

  // Cenario Fase 8: Construção Progressiva da Casa Própria em Recife
  buildHouseBuilding() {
    this.houseStageG = this.add.graphics().setDepth(4);
    this.houseStageLabel = this.add
      .text(2950, 380, "📍 Terreno em Recife (0/4)", { fontSize: "15px", fontStyle: "bold", color: "#fde047" })
      .setOrigin(0.5)
      .setDepth(6);
    this.updateHouseStage(0);
  }

  updateHouseStage(stage: number) {
    if (!this.houseStageG) return;
    const g = this.houseStageG;
    g.clear();

    // Base do terreno sempre visível
    g.fillStyle(0x78350f, 0.7);
    g.fillRect(2790, 632, 320, 10);

    if (stage >= 1) {
      // Alicerce e primeiras fileiras de tijolos
      g.fillStyle(0x94a3b8);
      g.fillRect(2795, 616, 310, 20);
      g.fillStyle(0xb45309);
      for (let r = 3; r < 5; r++) {
        for (let c = 0; c < 8; c++) {
          g.fillRect(2800 + c * 38, 480 + r * 22, 34, 18);
        }
      }
      this.houseStageLabel?.setText("🧱 Alicerce e Primeiras Paredes (1/4)");
    }
    if (stage >= 2) {
      // Paredes erguidas
      g.fillStyle(0xb45309);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 8; c++) {
          g.fillRect(2800 + c * 38, 480 + r * 22, 34, 18);
        }
      }
      this.houseStageLabel?.setText("🏗️ Paredes Erguidas! (2/4)");
    }
    if (stage >= 3) {
      // Telhado colocado
      g.fillStyle(0x78350f);
      g.fillTriangle(2780, 480, 2950, 400, 3120, 480);
      this.houseStageLabel?.setText("🏠 Telhado Pronto! (3/4)");
    }
    if (stage >= 4) {
      // Porta, janelas iluminadas e casa finalizada
      g.fillStyle(0xfef3c7);
      g.fillRect(2800, 480, 300, 152);
      g.fillStyle(0x78350f);
      g.fillTriangle(2780, 480, 2950, 400, 3120, 480);
      g.fillStyle(0x451a03);
      g.fillRoundedRect(2925, 550, 50, 82, 4);
      g.fillStyle(0xfde047, 0.9);
      g.fillRoundedRect(2835, 515, 55, 55, 6);
      g.fillRoundedRect(3010, 515, 55, 55, 6);
      this.houseStageLabel?.setText("🏡 Nossa Casa Pronta em Recife!");
    }
  }

  // Cenario Fase 9: O Quarto dos Gêmeos Davi e Miguel (2013)
  buildTwinsNurseryScene() {
    const g = this.add.graphics().setDepth(4);
    // Dois berços de madeira claros com mantas azuis
    [3030, 3165].forEach((cx, idx) => {
      g.fillStyle(0xfef3c7);
      g.fillRoundedRect(cx, 575, 86, 55, 6);
      g.fillStyle(idx === 0 ? 0x38bdf8 : 0x60a5fa, 0.85);
      g.fillRoundedRect(cx + 8, 590, 70, 26, 4);
      g.lineStyle(3, 0x92400e);
      g.strokeRoundedRect(cx, 575, 86, 55, 6);
    });
    // Móbile estrelado e abajur suave
    g.lineStyle(2, 0xfde047, 0.8);
    g.lineBetween(3140, 440, 3140, 495);
    g.lineBetween(3105, 495, 3175, 495);
    const glow = this.add.image(2980, 520, "orb").setScale(1.6).setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: glow, alpha: 0.5, yoyo: true, repeat: -1, duration: 1500, ease: "Sine.easeInOut" });
    this.add.text(3140, 420, "👶👶 Quarto dos Gêmeos", { fontSize: "14px", fontStyle: "bold", color: "#bae6fd" }).setOrigin(0.5).setDepth(6);
  }

  // Cenario Fase 10: Disney e o Castelo Encantado
  buildMagicCastle() {
    const g = this.add.graphics().setDepth(3);
    g.fillStyle(0x3b82f6, 0.75);
    g.fillRect(2900, 260, 240, 380);
    g.fillTriangle(2880, 260, 2940, 160, 3000, 260);
    g.fillTriangle(3040, 260, 3100, 160, 3160, 260);
    g.fillTriangle(2960, 200, 3020, 90, 3080, 200);
    // Janelas encantadas iluminadas
    g.fillStyle(0xfde047, 0.85);
    g.fillRoundedRect(2980, 320, 80, 120, 40);

    // Balões flutuando no parque
    [2600, 2750, 3250].forEach((bx, i) => {
      const b = this.add.image(bx, 480, "balloon").setDepth(5);
      this.tweens.add({ targets: b, y: 440, yoyo: true, repeat: -1, duration: 1200 + i * 300, ease: "Sine.easeInOut" });
    });
  }

  // Cenario Fase 11: A Chegada do Caçula Daniel (2020)
  buildDanielNurseryScene() {
    const g = this.add.graphics().setDepth(4);
    // Berço dourado/amarelo do Daniel e blocos coloridos
    g.fillStyle(0xfef3c7);
    g.fillRoundedRect(3110, 575, 92, 55, 6);
    g.fillStyle(0xfacc15, 0.85);
    g.fillRoundedRect(3118, 590, 76, 26, 4);
    g.lineStyle(3, 0x92400e);
    g.strokeRoundedRect(3110, 575, 92, 55, 6);

    // Cubos de brinquedo empilhados dos irmãos
    g.fillStyle(0xef4444);
    g.fillRoundedRect(2980, 614, 24, 24, 3);
    g.fillStyle(0x3b82f6);
    g.fillRoundedRect(3008, 614, 24, 24, 3);
    g.fillStyle(0xfacc15);
    g.fillRoundedRect(2994, 590, 24, 24, 3);

    const glow = this.add.image(3155, 515, "orb").setScale(1.6).setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: glow, alpha: 0.5, yoyo: true, repeat: -1, duration: 1400, ease: "Sine.easeInOut" });
    this.add.text(3155, 455, "🌟 Bem-vindo, Daniel!", { fontSize: "14px", fontStyle: "bold", color: "#fef08a" }).setOrigin(0.5).setDepth(6);
  }

  // Cenario Fase 12: João Pessoa (Orla, Coqueiros e Igreja)
  buildJoaoPessoaScene() {
    this.add.image(600, 540, "palm").setScale(0.95).setDepth(4);
    this.add.image(1400, 540, "palm").setScale(0.85).setDepth(4);
    this.add.image(2200, 540, "palm").setScale(0.95).setDepth(4);

    // Fachada da Paróquia de João Pessoa
    const g = this.add.graphics().setDepth(4);
    g.fillStyle(0xffffff);
    g.fillRoundedRect(3100, 420, 240, 220, 10);
    g.fillTriangle(3080, 420, 3220, 320, 3360, 420);
    this.add.image(3220, 310, "cross").setScale(1.2).setDepth(5);
  }

  // Cenario Fase 13: Pracinha e Rotina em Família
  buildRoutineScene() {
    // Árvores e bancos da pracinha
    [800, 1800, 2800].forEach((ax) => {
      const g = this.add.graphics().setDepth(4);
      g.fillStyle(0x713f12);
      g.fillRect(ax - 10, 490, 20, 150);
      g.fillStyle(0x15803d);
      g.fillCircle(ax, 460, 60);
      g.fillCircle(ax - 30, 480, 45);
      g.fillCircle(ax + 30, 480, 45);
      // Banco de praça ao lado da árvore
      g.fillStyle(0x92400e);
      g.fillRoundedRect(ax + 70, 610, 74, 10, 3);
      g.fillRect(ax + 78, 620, 8, 20);
      g.fillRect(ax + 128, 620, 8, 20);
    });

    // Exposição de bichinhos na pracinha
    const zoo = this.add.graphics().setDepth(5);
    zoo.fillStyle(0x78350f);
    zoo.fillRect(2460, 605, 110, 35);
    zoo.fillStyle(0xfef3c7);
    zoo.fillCircle(2485, 594, 10);
    zoo.fillCircle(2515, 596, 8);
    zoo.fillCircle(2545, 593, 9);
    this.add.text(2515, 555, "🐾 Exposição de Bichinhos", { fontSize: "13px", fontStyle: "bold", color: "#fde68a" }).setOrigin(0.5).setDepth(6);

    // Guarda-sol e mesa de almoço em família
    this.add.image(1450, 560, "umbrella").setDepth(6);
    const g = this.add.graphics().setDepth(5);
    g.fillStyle(0x92400e);
    g.fillRoundedRect(3170, 585, 130, 55, 6);
    g.fillStyle(0xef4444);
    g.fillRoundedRect(3162, 578, 146, 12, 3);
  }

  // Cenario Fase 14: Caminho Iluminado rumo ao Horizonte
  buildFutureHorizonScene() {
    const g = this.add.graphics().setDepth(4);
    for (let lx = 600; lx <= 3000; lx += 600) {
      g.fillStyle(0x334155);
      g.fillRect(lx, 510, 8, 130);
      const orb = this.add.image(lx + 4, 505, "orb").setScale(1.3).setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: orb, alpha: 0.45, yoyo: true, repeat: -1, duration: 1200 + (lx % 500), ease: "Sine.easeInOut" });
    }
    // Halo dourado no horizonte de chegada
    this.add.image(this.destinationX, 490, "orb").setScale(3.2).setDepth(3).setAlpha(0.55).setBlendMode(Phaser.BlendModes.ADD);
  }

  spawnCollectibles() {
    const n = this.chapterNumber;
    const items: CollectibleItem[] = chapterCollectibles[n] || [
      { id: `c${n}-1`, emoji: "✨", title: "Lembrança Especial", desc: "Um momento marcante desta fase" },
      { id: `c${n}-2`, emoji: "💛", title: "Gesto de Amor", desc: "O companheirismo vivido a dois" },
      { id: `c${n}-3`, emoji: "🕊️", title: "Esperança", desc: "A certeza de um futuro abençoado" },
      { id: `c${n}-4`, emoji: "🌟", title: "Conquista", desc: "Mais uma vitória construída juntos" },
    ];

    const layout = getLevelLayout(n);
    const spots = layout.collectibles;
    this.totalItems = spots.length;

    spots.forEach(([x, y], i) => {
      const item = items[i] || items[0]!;
      const state = { x, y, collected: false, item };
      this.collectibleStates.push(state);

      const glow = this.add.image(x, y, "orb").setBlendMode(Phaser.BlendModes.ADD).setDepth(15);
      const em = this.add.text(x, y, item.emoji, { fontSize: "32px" }).setOrigin(0.5).setDepth(16);
      const z = this.physics.add.image(x, y, "spark").setVisible(false);
      (z.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      z.setCircle(8).setScale(4);

      this.tweens.add({ targets: [glow, em], y: y - 12, yoyo: true, repeat: -1, duration: 1200, ease: "Sine.easeInOut" });
      this.tweens.add({ targets: glow, scale: 1.3, alpha: 0.7, yoyo: true, repeat: -1, duration: 800 });

      this.physics.add.overlap(this.getCoupleActors(), z, (actor) => {
        if (actor !== this.player || state.collected || this.bridge.blocked() || this.done || this.isSliding || this.interactions?.busy) return;
        z.destroy();
        state.collected = true;
        this.burst(x, y, 0xffd27a, 24);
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

        if (n === 8) {
          this.updateHouseStage(this.collectedItems);
          this.burst(2950, 520, 0xfde047, 18);
        }

        this.floatingText(x, y - 20, `+100  ${item.emoji} ${item.title}`, "#ffdf79");
        this.bridge.emit({ type: "sfx", name: "collect" });
        this.bridge.emit({ type: "collect", item });
        this.hud();
      });
    });

    const heartSpots = layout.hearts;
    this.heartsTotal = heartSpots.length;

    heartSpots.forEach(([x, y]) => {
      const h = this.physics.add.image(x, y, "heart").setDepth(14);
      (h.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      this.tweens.add({ targets: h, y: y - 8, yoyo: true, repeat: -1, duration: 700 + Math.random() * 300 });

      this.physics.add.overlap(this.getCoupleActors(), h, (actor) => {
        if (actor !== this.player || !h.active || this.bridge.blocked() || this.done || this.isSliding || this.interactions?.busy) return;
        h.destroy();
        this.hearts++;
        this.score += 25;
        this.burst(x, y, 0xffc94a, 10);
        this.floatingText(x, y - 15, "+25 💛", "#ffea79");
        this.bridge.emit({ type: "sfx", name: "heart" });
        this.hud();
      });
    });
  }

  onForceFinishChapter() {
    if (this.done) return;
    const dialogs = getEffectiveDialogs(this.chapterNumber);
    if (dialogs?.final) {
      this.prepareFinale();
      this.currentDialogId = "final";
      this.bridge.emit({ type: "dialog", id: "final", lines: dialogs.final });
    } else {
      this.onDialogClosed("final");
    }
  }

  onDialogClosed(id: string) {
    this.currentDialogId = "";
    if (id === "mid") {
      this.talkedMariana = true;
      this.hud();
      return;
    }
    if (id !== "final") return;

    this.prepareFinale();
    this.done = true;
    this.hud();
    this.player.setVelocity(0, 0);
    this.companion?.setVelocity(0, 0);

    const targetX = isTogetherChapter(this.chapterNumber) ? this.destinationX - 24 : this.danelle ? this.danelle.x - 48 : this.chapterNumber === 4 ? 1530 : this.player.x;
    this.tweens.add({ targets: this.player, x: targetX, duration: 900, ease: "Sine.easeOut" });

    this.time.delayedCall(1000, () => {
      const sfxName = this.chapterNumber === 5 ? "rock" : this.chapterNumber === 10 ? "firework" : "success";
      this.bridge.emit({ type: "sfx", name: "success" });
      if (sfxName !== "success") this.bridge.emit({ type: "sfx", name: sfxName });

      const px = isTogetherChapter(this.chapterNumber) ? this.destinationX : this.danelle ? this.danelle.x - 24 : targetX;
      const py = isTogetherChapter(this.chapterNumber) ? this.player.y - 60 : this.danelle ? this.danelle.y - 60 : this.player.y - 60;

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
        const collectiblesPts = this.collectedItems * 100;
        const heartsPts = this.hearts * 25;
        const interactionsPts = Math.max(0, this.score - collectiblesPts - heartsPts);
        const completionPts = 500;
        this.bridge.emit({
          type: "complete",
          chapter: this.chapterNumber,
          collected: this.collectedItems,
          total: this.totalItems,
          hearts: this.hearts,
          heartsTotal: this.heartsTotal,
          score: this.score + completionPts,
          breakdown: {
            collectibles: collectiblesPts,
            hearts: heartsPts,
            interactions: interactionsPts,
            completion: completionPts,
          },
        });
      });
    });
  }

  override update(_time: number, delta: number) {
    this.updateDepth?.();
    this.switchCooldown = Math.max(0, this.switchCooldown - delta);
    if (this.switchQueued) {
      this.switchQueued = false;
      this.switchCharacter();
    }
    const p = this.player;
    const body = p.body as Phaser.Physics.Arcade.Body;

    this.interactions?.update(delta, this.bridge.blocked());
    this.weather?.update(delta, this.bridge.blocked(), this.interactions?.busy ?? false);
    if (this.isSliding || this.interactions?.busy) return;

    if (p.y > H + 60) {
      p.setPosition(Math.max(120, p.x - 280), 400);
      p.setVelocity(0, 0);
      this.cameras.main.flash(300, 255, 220, 150);
    }

    const nearMariana = this.mariana && Math.abs(p.x - this.mariana.x) < 110 && !this.talkedMariana;
    const targetNPC = this.danelle || this.player;
    const nearTarget = (isTogetherChapter(this.chapterNumber) ? atTogetherDestination(p, this.destinationX) : this.danelle ? Math.abs(p.x - this.danelle.x) < 120 : p.x > 2600) && !this.done;

    // Checagem de entrada no Toboágua (Fase 3)
    const nearSlide = this.chapterNumber === 3 && p.x >= 710 && p.x <= 820 && p.y <= 270;
    // Checagem de interação com o Carro (Fase 4 - Pedido de Noivado)
    const nearCar = this.chapterNumber === 4 && p.x >= 1380 && p.x <= 1680 && !this.done;

    if (this.interactions?.near) {
      this.prompt.setVisible(true).setPosition(p.x, p.y - 85).setText(`E / ✋ ${this.interactions.label}`);
    } else if (nearSlide) {
      this.prompt.setVisible(true).setPosition(760, 195).setText("E / ✋ Descer no Toboágua! 🌊");
    } else if (nearCar) {
      this.prompt.setVisible(true).setPosition(1530, 480).setText("E / ✋ Abrir Celular e Enviar Pedido! 💍");
    } else if (nearMariana) {
      this.prompt.setVisible(true).setPosition(this.mariana!.x, this.mariana!.y - 75).setText("E / ✋ Falar com Mariana");
    } else if (nearTarget) {
      this.prompt.setVisible(true).setPosition(isTogetherChapter(this.chapterNumber) ? this.destinationX : targetNPC.x, p.y - 85).setText(isTogetherChapter(this.chapterNumber) ? companionText.finish : "E / ✋ Conversar");
    } else {
      this.prompt.setVisible(false);
    }

    // Banner dinâmico de destinos na Fase 7 (Gramado -> Noronha -> Maragogi)
    if (this.chapterNumber === 7 && !this.done) {
      const zone = p.x < 1350 ? "Gramado" : p.x < 2500 ? "Noronha" : "Maragogi";
      if (this.lastTripZone && this.lastTripZone !== zone) {
        const msg =
          zone === "Noronha"
            ? "🏖️ Chegando em Fernando de Noronha!"
            : zone === "Maragogi"
              ? "🐠 Bem-vindos às águas de Maragogi!"
              : "🌲 Serra Gaúcha: Gramado!";
        this.floatingText(p.x, p.y - 65, msg, "#7dd3fc");
      }
      this.lastTripZone = zone;
    }

    // Sincronizar HUD a cada 250ms para barra de progresso suave
    this.hudSyncTimer += delta;
    if (this.hudSyncTimer > 250) {
      this.hudSyncTimer = 0;
      this.hud();
    }

    if (this.done || this.bridge.blocked()) {
      p.setVelocityX(0);
      this.companion?.setVelocityX(0);
      this.switchQueued = false;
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

    // Coyote time, Jump buffer & Double Jump
    if (ground) {
      this.coyoteTimer = 130;
      this.jumpsLeft = 2;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer -= delta;
    }

    if ((jump && !this.jumpPrev) || jumpQ) {
      this.jumpBufferTimer = 150;
    } else if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= delta;
    }

    const canGroundJump = ground || this.coyoteTimer > 0;
    const wantsJump = this.jumpBufferTimer > 0;

    if (wantsJump && canGroundJump) {
      p.setVelocityY(-JUMP);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.jumpsLeft = 1;
      this.bridge.emit({ type: "sfx", name: "jump" });
      p.setScale(0.9, 1.1);
    } else if (wantsJump && !ground && this.coyoteTimer <= 0 && this.jumpsLeft > 0) {
      // Salto Duplo com efeito de nuvem/faíscas sob os pés
      p.setVelocityY(-JUMP * 0.95);
      this.jumpsLeft = 0;
      this.jumpBufferTimer = 0;
      this.burst(p.x, p.y + 35, 0xffffff, 8);
      this.floatingText(p.x, p.y - 25, "✨ Salto Duplo!", "#fde68a");
      this.bridge.emit({ type: "sfx", name: "jump" });
      p.setScale(0.85, 1.15);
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

    this.followCompanion(delta);

    // Ações ao interagir
    if ((act && !this.actPrev) || actQ) {
      if (this.interactions?.near) {
        this.interactions.activate();
      } else if (nearSlide) {
        this.startWaterSlide();
      } else if (nearCar) {
        p.setVelocity(0, 0);
        this.bridge.emit({ type: "phone_minigame" });
      } else {
        const dialogs = getEffectiveDialogs(this.chapterNumber);
        if (nearMariana && dialogs?.mid) {
          this.mariana!.setFlipX(p.x < this.mariana!.x);
          this.currentDialogId = "mid";
          this.bridge.emit({ type: "dialog", id: "mid", lines: dialogs.mid });
        } else if (nearTarget && dialogs?.final) {
          const needMariana = (this.chapterNumber === 1 || this.chapterNumber === 2) && !this.talkedMariana;
          const missingItems = Math.max(0, this.totalItems - this.collectedItems);
          if (needMariana || missingItems > 0) {
            p.setVelocity(0, 0);
            this.bridge.emit({ type: "incomplete_prompt", missingItems, needMariana });
          } else {
            this.prepareFinale();
            this.currentDialogId = "final";
            this.bridge.emit({ type: "dialog", id: "final", lines: dialogs.final });
          }
        }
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
      // Céu azul tropical com sol radiante e nuvens
      sky.fillGradientStyle(0x0284c7, 0x38bdf8, 0x7dd3fc, 0xbae6fd, 1);
      sky.fillRect(0, 0, 1280, H);
      // Sol brilhante
      this.add.circle(1050, 120, 65, 0xfef08a).setScrollFactor(0.02);
      this.add.circle(1050, 120, 80, 0xffedd5, 0.35).setScrollFactor(0.02);
      // Nuvens passando
      this.add.image(200, 90, "cloud").setScrollFactor(0.05);
      this.add.image(750, 140, "cloud").setScale(0.8).setScrollFactor(0.06);
      this.add.image(1150, 80, "cloud").setScale(1.2).setScrollFactor(0.04);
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
      this.add.image(300, 180, "cloud").setScale(0.9).setScrollFactor(0.05);
      this.add.image(950, 140, "cloud").setScale(1.1).setScrollFactor(0.04);
    } else {
      sky.fillGradientStyle(0x0b1f4d, 0x1e1b4b, 0xf08a4b, 0xf6c177, 1);
      sky.fillRect(0, 0, 1280, H);
      for (let i = 0; i < 50; i++) {
        this.add.circle(Math.random() * 1280, Math.random() * 240, Math.random() * 1.5 + 0.4, 0xffffff, Math.random() * 0.7 + 0.2).setScrollFactor(0);
      }
    }

    if (this.visualPalette) buildDepthLandscape(this, this.visualPalette, bgType, W, H);
  }

  // Efeitos climáticos e ambientais sutis por fase
  createWeatherEffects() {
    this.weather = new ChapterWeather(this);
    if (this.chapterNumber === 12) {
      // Ondas do mar com espuma na orla de João Pessoa
      for (let wx = 200; wx < W; wx += 350) {
        const foam = this.add.image(wx, 638, "wave_foam").setScale(1.2).setDepth(6).setAlpha(0.7);
        this.tweens.add({
          targets: foam,
          x: wx + 30,
          alpha: 0.3,
          yoyo: true,
          repeat: -1,
          duration: 1800 + (wx % 400),
          ease: "Sine.easeInOut",
        });
      }
    }
  }

  // Fogos interativos na Disney
  launchFirework(x: number, y: number) {
    const colors = [0xffd27a, 0xf43f5e, 0x38bdf8, 0xa855f7, 0x22c55e];
    const color = colors[Math.floor(Math.random() * colors.length)]!;
    this.burst(x, y, color, 30);
    this.bridge.emit({ type: "sfx", name: "firework" });
    this.floatingText(x, y - 20, "🎆 Magia! +10 pts", "#fde047");
    this.score += 10;
    this.hud();
  }

  // Conclusão cinematográfica do Pedido de Noivado no Carro (Fase 4)
  onPhoneComplete() {
    this.player.setVelocity(0, 0);
    this.floatingText(1530, 460, "💍 ELA DISSE SIM! MIL VEZES SIM!", "#fde047");
    this.burst(1530, 520, 0xff8fa3, 40);
    this.burst(1530, 520, 0xfde047, 40);
    this.bridge.emit({ type: "sfx", name: "success" });

    const dialogs = getEffectiveDialogs(4);
    if (dialogs?.final) {
      this.time.delayedCall(700, () => {
        this.currentDialogId = "final";
        this.bridge.emit({ type: "dialog", id: "final", lines: dialogs.final });
      });
    } else {
      this.onDialogClosed("final");
    }
  }
}
