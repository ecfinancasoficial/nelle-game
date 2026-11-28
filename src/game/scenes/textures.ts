import Phaser from "phaser";

type PersonOpts = {
  shirt: number;
  pants: number;
  hair: number;
  long: boolean;
  skin: number;
  scale?: number;
  veil?: boolean;
  flower?: boolean;
  baby?: boolean;
  beard?: boolean;
};

function person(s: Phaser.Scene, key: string, o: PersonOpts) {
  if (s.textures.exists(key)) return;

  if (o.baby) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    // Berço / Cueiro de bebê estilizado
    g.fillStyle(o.shirt);
    g.fillRoundedRect(6, 18, 28, 24, 10);
    // Cabecinha
    g.fillStyle(o.skin);
    g.fillCircle(20, 14, 10);
    // Cabelinho
    g.fillStyle(o.hair);
    g.fillCircle(20, 7, 5);
    // Olhinhos dormindo ou felizes
    g.lineStyle(1.5, 0x3a2010);
    g.beginPath();
    g.arc(17, 14, 2.5, 0, Math.PI);
    g.arc(23, 14, 2.5, 0, Math.PI);
    g.strokePath();
    // Bochechas rosadas
    g.fillStyle(0xffa099, 0.7);
    g.fillCircle(14, 16, 2);
    g.fillCircle(26, 16, 2);
    // Chupeta / Laço
    g.fillStyle(0xffffff);
    g.fillCircle(20, 18, 3);

    g.generateTexture(key, 40, 48);
    g.destroy();
    return;
  }

  const g = s.make.graphics({ x: 0, y: 0 }, false);
  const sc = o.scale ?? 1;
  const W = Math.round(50 * sc);
  const H = Math.round(86 * sc);

  // Pernas
  g.fillStyle(o.pants);
  g.fillRoundedRect(14 * sc, 62 * sc, 9 * sc, 20 * sc, 3 * sc);
  g.fillRoundedRect(27 * sc, 62 * sc, 9 * sc, 20 * sc, 3 * sc);
  g.fillStyle(0x2a1a12);
  g.fillRoundedRect(12 * sc, 78 * sc, 12 * sc, 6 * sc, 3 * sc);
  g.fillRoundedRect(26 * sc, 78 * sc, 12 * sc, 6 * sc, 3 * sc);

  // Cabelo longo atrás
  if (o.long) {
    g.fillStyle(o.hair);
    g.fillRoundedRect(6 * sc, 14 * sc, 38 * sc, 42 * sc, 14 * sc);
  }

  // Véu de noiva
  if (o.veil) {
    g.fillStyle(0xffffff, 0.85);
    g.fillRoundedRect(4 * sc, 10 * sc, 42 * sc, 64 * sc, 12 * sc);
    g.fillStyle(0xffe4e8, 0.5);
    g.fillCircle(25 * sc, 8 * sc, 14 * sc);
  }

  // Corpo / Camisa / Vestido
  g.fillStyle(o.shirt);
  if (o.long) {
    g.fillTriangle(25 * sc, 36 * sc, 6 * sc, 70 * sc, 44 * sc, 70 * sc);
    g.fillRoundedRect(13 * sc, 36 * sc, 24 * sc, 20 * sc, 8 * sc);
  } else {
    g.fillRoundedRect(11 * sc, 36 * sc, 28 * sc, 30 * sc, 9 * sc);
  }

  // Flor na lapela de Eduardo no casamento
  if (o.flower) {
    g.fillStyle(0xffffff);
    g.fillCircle(17 * sc, 42 * sc, 3 * sc);
    g.fillStyle(0xffc107);
    g.fillCircle(17 * sc, 42 * sc, 1.5 * sc);
  }

  // Braços
  g.fillStyle(o.skin);
  g.fillCircle(9 * sc, 54 * sc, 4 * sc);
  g.fillCircle(41 * sc, 54 * sc, 4 * sc);

  // Cabeça
  g.fillCircle(25 * sc, 22 * sc, 16 * sc);

  // Cabelo topo
  g.fillStyle(o.hair);
  g.slice(25 * sc, 20 * sc, 17 * sc, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360));
  g.fillPath();
  if (!o.long) {
    g.fillRoundedRect(9 * sc, 8 * sc, 30 * sc, 8 * sc, 4 * sc);
  }

  // Olhos grandes estilo animação
  g.fillStyle(0xffffff);
  g.fillEllipse(19 * sc, 24 * sc, 8 * sc, 10 * sc);
  g.fillEllipse(31 * sc, 24 * sc, 8 * sc, 10 * sc);
  g.fillStyle(0x2a1a10);
  g.fillCircle(20 * sc, 25 * sc, 3.2 * sc);
  g.fillCircle(32 * sc, 25 * sc, 3.2 * sc);
  g.fillStyle(0xffffff);
  g.fillCircle(21 * sc, 24 * sc, 1.2 * sc);
  g.fillCircle(33 * sc, 24 * sc, 1.2 * sc);

  // Bochechas e sorriso
  g.fillStyle(0xff9a8a, 0.6);
  g.fillCircle(14 * sc, 31 * sc, 3 * sc);
  g.fillCircle(36 * sc, 31 * sc, 3 * sc);
  g.lineStyle(2 * sc, 0x7a3b2a);
  g.beginPath();
  g.arc(25 * sc, 30 * sc, 5 * sc, 0.3, Math.PI - 0.3);
  g.strokePath();

  g.generateTexture(key, W, H);
  g.destroy();
}

export function makeTextures(s: Phaser.Scene) {
  // 1. Personagens principais e familiares
  // Eduardo (jovem / atual)
  person(s, "eduardo", { shirt: 0x2458b0, pants: 0x1c2b48, hair: 0x2b1a12, long: false, skin: 0xe8b48f });
  // Eduardo terno de casamento
  person(s, "eduardo_suit", { shirt: 0x1f2937, pants: 0x111827, hair: 0x2b1a12, long: false, skin: 0xe8b48f, flower: true });

  // Danelle (jovem / atual)
  person(s, "danelle", { shirt: 0xf59e0b, pants: 0xf59e0b, hair: 0x542616, long: true, skin: 0xf0c4a0 });
  // Danelle noiva com véu branco
  person(s, "danelle_bride", { shirt: 0xffffff, pants: 0xffffff, hair: 0x542616, long: true, skin: 0xf0c4a0, veil: true });

  // Mariana (prima querida que contou o segredo na festa)
  person(s, "mariana", { shirt: 0xec4899, pants: 0xdb2777, hair: 0x3d1d11, long: true, skin: 0xebd0b5 });

  // Davi & Miguel (Gêmeos)
  // Bebês em 2013
  person(s, "davi_baby", { shirt: 0x38bdf8, pants: 0x38bdf8, hair: 0x311a10, long: false, skin: 0xf2c8aa, baby: true });
  person(s, "miguel_baby", { shirt: 0x60a5fa, pants: 0x60a5fa, hair: 0x311a10, long: false, skin: 0xf2c8aa, baby: true });
  // 6 anos (Disney)
  person(s, "davi_6", { shirt: 0xef4444, pants: 0x1e3a8a, hair: 0x2d1a10, long: false, skin: 0xebd0b5, scale: 0.72 });
  person(s, "miguel_6", { shirt: 0x3b82f6, pants: 0x1e3a8a, hair: 0x2d1a10, long: false, skin: 0xebd0b5, scale: 0.72 });
  // 13 anos (Fases atuais)
  person(s, "davi_13", { shirt: 0x10b981, pants: 0x1f2937, hair: 0x2d1a10, long: false, skin: 0xebd0b5, scale: 0.9 });
  person(s, "miguel_13", { shirt: 0x0284c7, pants: 0x1f2937, hair: 0x2d1a10, long: false, skin: 0xebd0b5, scale: 0.9 });

  // Daniel (caçula)
  // Bebê em 2020
  person(s, "daniel_baby", { shirt: 0xfacc15, pants: 0xfacc15, hair: 0x3a2215, long: false, skin: 0xf4cbab, baby: true });
  // 6 anos (Fases atuais)
  person(s, "daniel_6", { shirt: 0xeab308, pants: 0x1e293b, hair: 0x3a2215, long: false, skin: 0xebd0b5, scale: 0.72 });

  // 2. Chãos e Terrenos
  // Grama e terra
  if (!s.textures.exists("ground")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x3e2c41);
    g.fillRect(0, 0, 64, 64);
    g.fillStyle(0x5a8642);
    g.fillRect(0, 0, 64, 10);
    g.fillStyle(0x76a751);
    g.fillRect(0, 0, 64, 4);
    g.fillStyle(0x4f3752);
    [[6, 18], [34, 22], [16, 40], [44, 46], [4, 56]].forEach(([x, y]) => g.fillRoundedRect(x!, y!, 18, 10, 4));
    g.generateTexture("ground", 64, 64);
    g.destroy();
  }

  // Madeira / Interior acolhedor
  if (!s.textures.exists("ground_wood")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x5c3826);
    g.fillRect(0, 0, 64, 64);
    g.fillStyle(0x7a4b33);
    g.fillRect(0, 0, 64, 8);
    g.fillStyle(0x4a2c1d);
    g.fillRect(0, 30, 64, 3);
    g.fillRect(32, 0, 3, 30);
    g.fillRect(16, 33, 3, 31);
    g.generateTexture("ground_wood", 64, 64);
    g.destroy();
  }

  // Areia e orla de praia
  if (!s.textures.exists("ground_sand")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xd97706);
    g.fillRect(0, 0, 64, 64);
    g.fillStyle(0xfde68a);
    g.fillRect(0, 0, 64, 10);
    g.fillStyle(0xf59e0b);
    g.fillRect(0, 0, 64, 4);
    g.generateTexture("ground_sand", 64, 64);
    g.destroy();
  }

  // Parque Aquático / Borda de piscina
  if (!s.textures.exists("ground_water")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x0284c7);
    g.fillRect(0, 0, 64, 64);
    g.fillStyle(0x38bdf8);
    g.fillRect(0, 0, 64, 10);
    g.fillStyle(0xe0f2fe);
    g.fillRect(0, 0, 64, 4);
    g.generateTexture("ground_water", 64, 64);
    g.destroy();
  }

  // 3. Ícones e Colecionáveis
  if (!s.textures.exists("heart")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffc94a);
    g.fillCircle(8, 8, 7);
    g.fillCircle(20, 8, 7);
    g.fillTriangle(1, 11, 27, 11, 14, 26);
    g.fillStyle(0xfff2b0);
    g.fillCircle(7, 6, 2);
    g.generateTexture("heart", 28, 28);
    g.destroy();
  }

  if (!s.textures.exists("spark")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff);
    g.fillCircle(6, 6, 6);
    g.generateTexture("spark", 12, 12);
    g.destroy();
  }

  if (!s.textures.exists("orb")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    for (let r = 32; r > 0; r -= 2) {
      g.fillStyle(0xffd27a, 0.06 + (32 - r) * 0.012);
      g.fillCircle(32, 32, r);
    }
    g.generateTexture("orb", 64, 64);
    g.destroy();
  }

  // Aliança de casamento
  if (!s.textures.exists("ring")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.lineStyle(4, 0xfacc15);
    g.strokeCircle(16, 16, 11);
    g.fillStyle(0xffffff);
    g.fillCircle(16, 5, 3);
    g.generateTexture("ring", 32, 32);
    g.destroy();
  }

  // Cruz católica estilizada
  if (!s.textures.exists("cross")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xfde047);
    g.fillRoundedRect(12, 2, 8, 36, 2);
    g.fillRoundedRect(4, 10, 24, 8, 2);
    g.generateTexture("cross", 32, 40);
    g.destroy();
  }

  // Balão de parque / festa
  if (!s.textures.exists("balloon")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xef4444);
    g.fillEllipse(16, 16, 13, 16);
    g.fillTriangle(14, 30, 18, 30, 16, 34);
    g.lineStyle(1.5, 0xffffff);
    g.lineBetween(16, 34, 16, 44);
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(12, 11, 3);
    g.generateTexture("balloon", 32, 46);
    g.destroy();
  }

  // Celular para a fase do noivado no carro
  if (!s.textures.exists("phone")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x1f2937);
    g.fillRoundedRect(2, 2, 28, 44, 4);
    g.fillStyle(0x38bdf8);
    g.fillRect(5, 6, 22, 32);
    g.fillStyle(0xffffff);
    g.fillCircle(16, 41, 2);
    g.generateTexture("phone", 32, 48);
    g.destroy();
  }

  // Tijolo para construção da casa em Recife
  if (!s.textures.exists("brick")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xb45309);
    g.fillRoundedRect(2, 4, 32, 16, 3);
    g.fillStyle(0xd97706);
    g.fillRect(4, 6, 28, 4);
    g.generateTexture("brick", 36, 24);
    g.destroy();
  }
}
