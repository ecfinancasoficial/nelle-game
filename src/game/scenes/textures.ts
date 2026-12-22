import Phaser from "phaser";
import { shadeCharacter } from "./depth";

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
  slide?: boolean;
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
    // Olhinhos felizes dormindo
    g.lineStyle(1.5, 0x3a2010);
    g.beginPath();
    g.arc(17, 14, 2.5, 0, Math.PI);
    g.arc(23, 14, 2.5, 0, Math.PI);
    g.strokePath();
    // Bochechas rosadas
    g.fillStyle(0xffa099, 0.7);
    g.fillCircle(14, 16, 2);
    g.fillCircle(26, 16, 2);
    // Chupetinha
    g.fillStyle(0xffffff);
    g.fillCircle(20, 18, 3);

    g.generateTexture(key, 40, 48);
    g.destroy();
    shadeCharacter(s, key, 40, 48);
    return;
  }

  // Personagem deslizando no toboágua com boia
  if (o.slide) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    // Boia circular vermelha e amarela
    g.fillStyle(0xef4444);
    g.fillEllipse(32, 54, 30, 16);
    g.fillStyle(0xfde047);
    g.fillEllipse(32, 54, 20, 10);
    g.fillStyle(0x0284c7);
    g.fillEllipse(32, 54, 12, 6);

    // Cabelo longo atrás (para Danelle na boia)
    if (o.long) {
      g.fillStyle(o.hair);
      g.fillRoundedRect(14, 10, 36, 36, 12);
    }

    // Corpo inclinado se divertindo
    g.fillStyle(o.shirt);
    g.fillRoundedRect(22, 28, 20, 22, 6);

    // Braços para cima comemorando
    g.fillStyle(o.skin);
    g.fillCircle(14, 22, 4);
    g.fillCircle(50, 22, 4);
    g.lineStyle(4, o.skin);
    g.lineBetween(22, 32, 14, 22);
    g.lineBetween(42, 32, 50, 22);

    // Cabeça
    g.fillCircle(32, 16, 14);

    // Cabelo
    g.fillStyle(o.hair);
    g.slice(32, 14, 15, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360));
    g.fillPath();

    // Olhos felizes piscando/sorrindo
    g.fillStyle(0xffffff);
    g.fillCircle(27, 16, 3);
    g.fillCircle(37, 16, 3);
    g.fillStyle(0x2a1a10);
    g.fillCircle(27, 16, 1.5);
    g.fillCircle(37, 16, 1.5);

    // Sorrisão aberto
    g.fillStyle(0x7a3b2a);
    g.fillCircle(32, 22, 3);
    g.fillStyle(0xff9a8a, 0.7);
    g.fillCircle(24, 20, 2.5);
    g.fillCircle(40, 20, 2.5);

    g.generateTexture(key, 64, 72);
    g.destroy();
    shadeCharacter(s, key, 64, 72);
    return;
  }

  const g = s.make.graphics({ x: 0, y: 0 }, false);
  const sc = o.scale ?? 1;
  const W = Math.round(50 * sc);
  const H = Math.round(86 * sc);

  // Pernas com sombreamento suave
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
  // Mechas iluminadas e pescoço sombreado sugerem volume sem alterar a silhueta.
  g.lineStyle(2 * sc, 0xffffff, 0.2);
  g.beginPath();
  g.arc(24 * sc, 20 * sc, 13 * sc, 3.5, 4.8);
  g.strokePath();
  g.fillStyle(0x7a3b2a, 0.15);
  g.fillEllipse(25 * sc, 38 * sc, 12 * sc, 4 * sc);
  g.fillStyle(0xffffff);
  g.fillEllipse(19 * sc, 24 * sc, 8 * sc, 10 * sc);
  g.fillEllipse(31 * sc, 24 * sc, 8 * sc, 10 * sc);
  g.fillStyle(0x2a1a10);
  g.fillCircle(20 * sc, 25 * sc, 3.2 * sc);
  g.fillCircle(32 * sc, 25 * sc, 3.2 * sc);
  g.fillStyle(0xffffff);
  g.fillCircle(21 * sc, 24 * sc, 1.2 * sc);
  g.fillCircle(33 * sc, 24 * sc, 1.2 * sc);
  // Pequeno nariz, com luz à esquerda e sombra à direita.
  g.fillStyle(o.skin);
  g.fillEllipse(26 * sc, 29 * sc, 5 * sc, 6 * sc);
  g.fillStyle(0xffffff, 0.3);
  g.fillCircle(25 * sc, 28 * sc, 1.3 * sc);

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
  shadeCharacter(s, key, W, H);
}

export function makeTextures(s: Phaser.Scene) {
  // 1. Personagens principais e familiares
  // Eduardo
  person(s, "eduardo", { shirt: 0x2458b0, pants: 0x1c2b48, hair: 0x2b1a12, long: false, skin: 0xe8b48f });
  person(s, "eduardo_suit", { shirt: 0x1f2937, pants: 0x111827, hair: 0x2b1a12, long: false, skin: 0xe8b48f, flower: true });
  // Eduardo no toboágua
  person(s, "eduardo_slide", { shirt: 0x0284c7, pants: 0x0284c7, hair: 0x2b1a12, long: false, skin: 0xe8b48f, slide: true });

  // Danelle
  person(s, "danelle", { shirt: 0xf59e0b, pants: 0xf59e0b, hair: 0x542616, long: true, skin: 0xf0c4a0 });
  person(s, "danelle_bride", { shirt: 0xffffff, pants: 0xffffff, hair: 0x542616, long: true, skin: 0xf0c4a0, veil: true });
  person(s, "danelle_slide", { shirt: 0xf59e0b, pants: 0xf59e0b, hair: 0x542616, long: true, skin: 0xf0c4a0, slide: true });

  // Mariana
  person(s, "mariana", { shirt: 0xec4899, pants: 0xdb2777, hair: 0x3d1d11, long: true, skin: 0xebd0b5 });

  // Filhos
  person(s, "davi_baby", { shirt: 0x38bdf8, pants: 0x38bdf8, hair: 0x311a10, long: false, skin: 0xf2c8aa, baby: true });
  person(s, "miguel_baby", { shirt: 0x60a5fa, pants: 0x60a5fa, hair: 0x311a10, long: false, skin: 0xf2c8aa, baby: true });
  person(s, "davi_6", { shirt: 0xef4444, pants: 0x1e3a8a, hair: 0x2d1a10, long: false, skin: 0xebd0b5, scale: 0.72 });
  person(s, "miguel_6", { shirt: 0x3b82f6, pants: 0x1e3a8a, hair: 0x2d1a10, long: false, skin: 0xebd0b5, scale: 0.72 });
  person(s, "davi_13", { shirt: 0x10b981, pants: 0x1f2937, hair: 0x2d1a10, long: false, skin: 0xebd0b5, scale: 0.9 });
  person(s, "miguel_13", { shirt: 0x0284c7, pants: 0x1f2937, hair: 0x2d1a10, long: false, skin: 0xebd0b5, scale: 0.9 });

  person(s, "daniel_baby", { shirt: 0xfacc15, pants: 0xfacc15, hair: 0x3a2215, long: false, skin: 0xf4cbab, baby: true });
  person(s, "daniel_6", { shirt: 0xeab308, pants: 0x1e293b, hair: 0x3a2215, long: false, skin: 0xebd0b5, scale: 0.72 });

  // 2. Chãos e Terrenos enriquecidos
  // Grama e terra
  if (!s.textures.exists("ground")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x3e2c41);
    g.fillRect(0, 0, 64, 64);
    g.fillStyle(0x4f3752);
    g.fillRect(0, 10, 64, 54);
    g.fillStyle(0x5a8642);
    g.fillRect(0, 0, 64, 12);
    g.fillStyle(0x76a751);
    g.fillRect(0, 0, 64, 5);
    // Pedrinhas no chão
    g.fillStyle(0x36233a);
    [[8, 22], [36, 26], [18, 44], [48, 50]].forEach(([x, y]) => g.fillRoundedRect(x!, y!, 16, 9, 3));
    g.generateTexture("ground", 64, 64);
    g.destroy();
  }

  // Madeira aconchegante
  if (!s.textures.exists("ground_wood")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x5c3826);
    g.fillRect(0, 0, 64, 64);
    g.fillStyle(0x7a4b33);
    g.fillRect(0, 0, 64, 8);
    g.fillStyle(0x4a2c1d);
    g.fillRect(0, 31, 64, 2);
    g.fillRect(32, 0, 2, 31);
    g.fillRect(16, 33, 2, 31);
    g.generateTexture("ground_wood", 64, 64);
    g.destroy();
  }

  // Areia de praia dourada
  if (!s.textures.exists("ground_sand")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xd97706);
    g.fillRect(0, 0, 64, 64);
    g.fillStyle(0xfde68a);
    g.fillRect(0, 0, 64, 12);
    g.fillStyle(0xf59e0b);
    g.fillRect(0, 0, 64, 5);
    // Conchinhas na areia
    g.fillStyle(0xfffbeb);
    g.fillCircle(14, 24, 3);
    g.fillCircle(44, 40, 2.5);
    g.generateTexture("ground_sand", 64, 64);
    g.destroy();
  }

  // Parque Aquático / Borda de piscina cristalina
  if (!s.textures.exists("ground_water")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x0284c7);
    g.fillRect(0, 0, 64, 64);
    g.fillStyle(0x38bdf8);
    g.fillRect(0, 0, 64, 16);
    g.fillStyle(0xffffff, 0.6);
    g.fillRect(0, 0, 64, 4);
    // Ondinhas na água
    g.fillStyle(0x7dd3fc, 0.7);
    g.fillRoundedRect(8, 22, 20, 6, 3);
    g.fillRoundedRect(36, 36, 22, 6, 3);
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

  // Espirro d'água (gotas de splash)
  if (!s.textures.exists("water_drop")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x38bdf8);
    g.fillCircle(6, 8, 5);
    g.fillTriangle(3, 7, 9, 7, 6, 1);
    g.fillStyle(0xffffff, 0.8);
    g.fillCircle(5, 7, 1.5);
    g.generateTexture("water_drop", 12, 14);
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

  // Coqueiro tropical estilizado para praias
  if (!s.textures.exists("palm")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    // Tronco curvo
    g.lineStyle(10, 0x854d0e);
    g.beginPath();
    g.moveTo(40, 160);
    g.lineTo(50, 90);
    g.lineTo(70, 20);
    g.strokePath();
    // Folhas verdes no topo
    g.fillStyle(0x15803d);
    g.fillEllipse(40, 15, 38, 12);
    g.fillEllipse(90, 15, 38, 12);
    g.fillEllipse(60, 5, 14, 30);
    g.fillEllipse(30, 30, 32, 12);
    g.fillEllipse(95, 30, 32, 12);
    // Cocos
    g.fillStyle(0x713f12);
    g.fillCircle(62, 22, 5);
    g.fillCircle(72, 24, 5);
    g.generateTexture("palm", 140, 170);
    g.destroy();
  }

  // Guarda-sol listrado para parque aquático e praia
  if (!s.textures.exists("umbrella")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    // Cabo
    g.fillStyle(0xffffff);
    g.fillRect(38, 30, 4, 70);
    // Cúpula listrada amarelo e azul
    g.fillStyle(0xfacc15);
    g.fillCircle(40, 30, 36);
    g.fillStyle(0x0284c7);
    g.fillTriangle(40, 0, 10, 32, 30, 32);
    g.fillTriangle(40, 0, 50, 32, 70, 32);
    g.generateTexture("umbrella", 80, 105);
    g.destroy();
  }

  // Nuvem estilizada fofa
  if (!s.textures.exists("cloud")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 0.85);
    g.fillCircle(30, 25, 20);
    g.fillCircle(55, 18, 24);
    g.fillCircle(80, 25, 20);
    g.fillRoundedRect(15, 20, 80, 22, 10);
    g.generateTexture("cloud", 110, 50);
    g.destroy();
  }

  // Folha de outono para Gramado
  if (!s.textures.exists("leaf")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xeab308);
    g.fillEllipse(10, 10, 8, 5);
    g.fillStyle(0xb45309);
    g.fillTriangle(14, 8, 14, 12, 18, 10);
    g.generateTexture("leaf", 20, 20);
    g.destroy();
  }

  // Espuma da onda para praia de João Pessoa
  if (!s.textures.exists("wave_foam")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 0.7);
    g.fillRoundedRect(0, 0, 80, 8, 4);
    g.fillStyle(0x7dd3fc, 0.5);
    g.fillRoundedRect(4, 2, 72, 4, 2);
    g.generateTexture("wave_foam", 80, 8);
    g.destroy();
  }

  // Confete festivo
  if (!s.textures.exists("confetti")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xf43f5e);
    g.fillRoundedRect(2, 2, 8, 8, 2);
    g.generateTexture("confetti", 12, 12);
    g.destroy();
  }

  // Cruz dourada para Igreja (Fases 5 e 12)
  if (!s.textures.exists("cross")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xfde047);
    g.fillRoundedRect(16, 4, 8, 40, 3);
    g.fillRoundedRect(6, 14, 28, 8, 3);
    g.fillStyle(0xfffbeb, 0.8);
    g.fillRect(18, 6, 3, 36);
    g.generateTexture("cross", 40, 48);
    g.destroy();
  }

  // Balão mágico colorido para Disney (Fase 10)
  if (!s.textures.exists("balloon")) {
    const g = s.make.graphics({ x: 0, y: 0 }, false);
    g.lineStyle(2, 0xffffff, 0.7);
    g.lineBetween(20, 34, 20, 62);
    g.fillStyle(0xf43f5e);
    g.fillEllipse(20, 20, 28, 34);
    g.fillStyle(0xffffff, 0.45);
    g.fillEllipse(14, 14, 7, 11);
    g.fillStyle(0xf43f5e);
    g.fillTriangle(16, 35, 24, 35, 20, 40);
    g.generateTexture("balloon", 40, 64);
    g.destroy();
  }
}
