import Phaser from "phaser";

// Resolve the shared CSS palette once, outside the per-frame rendering path.
export function scenePalette() {
  const styles = getComputedStyle(document.documentElement);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d");
  const color = (token: string) => {
    if (!ctx) return 0;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = styles.getPropertyValue(token).trim();
    ctx.fillRect(0, 0, 1, 1);
    const p = ctx.getImageData(0, 0, 1, 1).data;
    return ((p[0] ?? 0) << 16) | ((p[1] ?? 0) << 8) | (p[2] ?? 0);
  };
  return { shadow: color("--scene-shadow"), rim: color("--scene-rim"), foliage: color("--scene-foliage"), distant: color("--scene-distant"), middle: color("--scene-middle"), near: color("--scene-near"), wall: color("--scene-wall"), window: color("--scene-window"), petal: color("--scene-weather-petal"), leaf: color("--scene-weather-leaf"), rose: color("--scene-weather-rose"), aqua: color("--scene-weather-aqua") };
}

export type ScenePalette = ReturnType<typeof scenePalette>;
const vectors = (points: { x: number; y: number }[]) => points.map(({ x, y }) => new Phaser.Math.Vector2(x, y));

export function bevelPlatform(scene: Phaser.Scene, palette: ScenePalette, x: number, y: number, w: number, h: number) {
  const g = scene.add.graphics().setDepth(6);
  // The raised back edge is visual only: the original collision surface stays at y.
  g.fillStyle(palette.rim, 0.24);
  g.fillPoints(vectors([{ x, y }, { x: x + 12, y: y - 10 }, { x: x + w + 12, y: y - 10 }, { x: x + w, y }]), true);
  g.fillStyle(palette.shadow, 0.42);
  g.fillPoints(vectors([{ x: x + w, y }, { x: x + w + 12, y: y - 10 }, { x: x + w + 12, y: y + h - 10 }, { x: x + w, y: y + h }]), true);
  g.fillGradientStyle(palette.shadow, palette.shadow, palette.shadow, palette.shadow, 0, 0.08, 0.55, 0.55);
  g.fillRect(x, y + 5, w, h - 5);
  g.lineStyle(2, palette.rim, 0.5);
  g.lineBetween(x, y, x + w, y);
  g.fillStyle(palette.shadow, 0.12);
  g.fillEllipse(x + w / 2 + 10, y + h + 9, w + 18, 14);
}

export function buildDepthLandscape(scene: Phaser.Scene, palette: ScenePalette, type: string, width: number, height: number) {
  const coastal = ["waterpark", "jp", "trips"].includes(type);
  const indoor = ["church", "room", "hospital"].includes(type);
  const layers = [{ factor: 0.12, color: palette.distant, base: 540 }, { factor: 0.3, color: palette.middle, base: 605 }, { factor: 0.55, color: palette.near, base: 665 }];
  for (const [index, layer] of layers.entries()) {
    const g = scene.add.graphics().setScrollFactor(layer.factor).setDepth(1 + index * 0.2);
    const span = 1280 + width * layer.factor + 250;
    if (coastal) {
      g.fillStyle(layer.color, 0.35 + index * 0.2);
      const points = [{ x: -100, y: height }];
      for (let x = -100; x <= span; x += 60) points.push({ x, y: layer.base - 55 - Math.sin(x / 230 + index) * 45 });
      points.push({ x: span, y: height });
      g.fillPoints(vectors(points), true);
      g.lineStyle(2, palette.rim, 0.12);
      for (let x = 0; x < span; x += 170) g.lineBetween(x, layer.base + 12, x + 85, layer.base + 12);
    } else {
      for (let x = -100; x < span; x += 130) {
        const h = indoor ? 290 : 90 + (Math.sin(x * 0.043 + index) + 1) * 90;
        const top = layer.base - h;
        g.fillStyle(layer.color);
        g.fillRect(x, top, 106, h + 150);
        g.fillStyle(palette.shadow, 0.32);
        g.fillPoints(vectors([{ x: x + 106, y: top }, { x: x + 123, y: top + 12 }, { x: x + 123, y: layer.base + 150 }, { x: x + 106, y: layer.base + 150 }]), true);
        g.fillStyle(palette.rim, 0.18);
        g.fillRect(x, top, 106, 4);
        g.fillStyle(palette.window, index === 0 ? 0.18 : 0.42);
        for (let wy = top + 24; wy < layer.base - 8; wy += 35) {
          for (let wx = x + 16; wx < x + 95; wx += 26) {
            if (Math.sin(wx + wy) > -0.3) g.fillRoundedRect(wx, wy, 10, 16, 2);
          }
        }
      }
    }
  }
  // Sparse foreground silhouettes establish a fourth depth plane without hiding paths.
  const front = scene.add.graphics().setScrollFactor(1.12).setDepth(30);
  for (let x = -80; x < width + 650; x += 480) {
    front.fillStyle(palette.shadow, 0.28);
    front.fillEllipse(x + 45, 714, 145, 22);
    front.fillStyle(palette.foliage, 0.85);
    for (let i = 0; i < 5; i++) front.fillEllipse(x + i * 20, 724 - (i % 2) * 10, 50, 43);
    front.lineStyle(2, palette.rim, 0.18);
    front.lineBetween(x + 5, 706, x + 30, 699);
  }
}

export function shadeCharacter(scene: Phaser.Scene, key: string, w: number, h: number) {
  const original = scene.textures.get(key).getSourceImage();
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(original as HTMLCanvasElement, 0, 0);
  ctx.globalCompositeOperation = "source-atop";
  const styles = getComputedStyle(document.documentElement);
  const gradient = ctx.createLinearGradient(0, 0, w, h * 0.35);
  gradient.addColorStop(0, styles.getPropertyValue("--scene-character-light").trim());
  gradient.addColorStop(0.45, "transparent");
  gradient.addColorStop(1, styles.getPropertyValue("--scene-character-shade").trim());
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas);
}

export function characterShadowRig(scene: Phaser.Scene, palette: ScenePalette, characters: Phaser.Physics.Arcade.Sprite[], solids: Phaser.Physics.Arcade.StaticGroup) {
  const rigs = characters.map((sprite) => ({ sprite, shadow: scene.add.ellipse(sprite.x, 640, 48, 12, palette.shadow, 0.3).setDepth(7), contact: scene.add.ellipse(sprite.x, 640, 26, 5, palette.shadow, 0.2).setDepth(7) }));
  return () => {
    for (const { sprite, shadow, contact } of rigs) {
      if (!sprite.active || !sprite.visible || !sprite.body) { shadow.setVisible(false); contact.setVisible(false); continue; }
      shadow.setVisible(true); contact.setVisible(true);
      const feet = sprite.body.bottom;
      let surface = 720;
      for (const child of solids.getChildren()) {
        const platform = child as Phaser.Physics.Arcade.Sprite;
        const body = platform.body;
        if (body && sprite.x >= body.left && sprite.x <= body.right && body.top >= feet - 8) surface = Math.min(surface, body.top);
      }
      const distance = Math.max(0, surface - feet);
      const scale = Math.max(0.35, 1 - distance / 400);
      shadow.setPosition(sprite.x + distance * 0.06, surface + 3).setScale(scale).setAlpha(Math.max(0.06, 0.3 - distance / 1100));
      contact.setPosition(sprite.x, surface + 1).setScale(scale).setAlpha(Math.max(0, 0.22 - distance / 180));
    }
  };
}