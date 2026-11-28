import Phaser from "phaser";

function person(s: Phaser.Scene, key: string, o: { shirt: number; pants: number; hair: number; long: boolean; skin: number }) {
  if (s.textures.exists(key)) return;
  const g = s.make.graphics({ x: 0, y: 0 }, false);
  // pernas
  g.fillStyle(o.pants); g.fillRoundedRect(14, 62, 9, 20, 3); g.fillRoundedRect(27, 62, 9, 20, 3);
  g.fillStyle(0x3b2a20); g.fillRoundedRect(12, 78, 12, 6, 3); g.fillRoundedRect(26, 78, 12, 6, 3);
  // cabelo longo atrás
  if (o.long) { g.fillStyle(o.hair); g.fillRoundedRect(6, 14, 38, 40, 14); }
  // corpo
  g.fillStyle(o.shirt);
  if (o.long) { g.fillTriangle(25, 36, 6, 70, 44, 70); g.fillRoundedRect(13, 36, 24, 20, 8); }
  else g.fillRoundedRect(11, 36, 28, 30, 9);
  // braços
  g.fillStyle(o.skin); g.fillCircle(9, 56, 4); g.fillCircle(41, 56, 4);
  // cabeça
  g.fillCircle(25, 22, 16);
  // cabelo
  g.fillStyle(o.hair);
  g.slice(25, 20, 17, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360)); g.fillPath();
  if (!o.long) g.fillRoundedRect(9, 8, 30, 8, 4);
  // olhos grandes estilo animação
  g.fillStyle(0xffffff); g.fillEllipse(19, 24, 8, 10); g.fillEllipse(31, 24, 8, 10);
  g.fillStyle(0x2a1a10); g.fillCircle(20, 25, 3); g.fillCircle(32, 25, 3);
  g.fillStyle(0xffffff); g.fillCircle(21, 24, 1); g.fillCircle(33, 24, 1);
  // bochechas e sorriso
  g.fillStyle(0xff9a8a, 0.6); g.fillCircle(14, 31, 3); g.fillCircle(36, 31, 3);
  g.lineStyle(2, 0x7a3b2a); g.beginPath(); g.arc(25, 30, 5, 0.3, Math.PI - 0.3); g.strokePath();
  g.generateTexture(key, 50, 86); g.destroy();
}

export function makeTextures(s: Phaser.Scene) {
  person(s, "eduardo", { shirt: 0x2f5fb3, pants: 0x1f2a44, hair: 0x2b1a12, long: false, skin: 0xe8b48f });
  person(s, "danelle", { shirt: 0xe0a93b, pants: 0xe0a93b, hair: 0x5a2e1a, long: true, skin: 0xf0c4a0 });
  if (!s.textures.exists("ground")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x4a3b52); g.fillRect(0, 0, 64, 64);
    g.fillStyle(0x6b8f4e); g.fillRect(0, 0, 64, 10);
    g.fillStyle(0x86ad5f); g.fillRect(0, 0, 64, 4);
    g.fillStyle(0x5b4a63); [[6, 18], [34, 22], [16, 40], [44, 46], [4, 56]].forEach(([x, y]) => g.fillRoundedRect(x!, y!, 18, 10, 4));
    g.generateTexture("ground", 64, 64); g.destroy();
  }
  if (!s.textures.exists("heart")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffc94a); g.fillCircle(8, 8, 7); g.fillCircle(20, 8, 7); g.fillTriangle(1, 11, 27, 11, 14, 26);
    g.fillStyle(0xfff2b0); g.fillCircle(7, 6, 2);
    g.generateTexture("heart", 28, 28); g.destroy();
  }
  if (!s.textures.exists("spark")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff); g.fillCircle(6, 6, 6); g.generateTexture("spark", 12, 12); g.destroy();
  }
  if (!s.textures.exists("orb")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    for (let r = 32; r > 0; r -= 2) { g.fillStyle(0xffd27a, 0.06 + (32 - r) * 0.012); g.fillCircle(32, 32, r); }
    g.generateTexture("orb", 64, 64); g.destroy();
  }
}
