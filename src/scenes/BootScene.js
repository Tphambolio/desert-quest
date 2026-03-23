import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Loading bar
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;
    const barX = w / 2 - 150;
    const bar = this.add.rectangle(barX, h / 2 + 30, 0, 16, 0xF4D03F).setOrigin(0, 0.5);
    this.add.rectangle(w / 2, h / 2 + 30, 304, 18).setStrokeStyle(2, 0xD4A574);

    this.add.text(w / 2, h / 2 - 20, 'DESERT QUEST', {
      fontFamily: 'Courier New', fontSize: '28px', color: '#F4D03F',
      stroke: '#8B4513', strokeThickness: 3
    }).setOrigin(0.5);

    this.load.on('progress', (val) => {
      bar.width = 300 * val;
    });

    // Backgrounds
    this.load.image('bg_citygate', 'assets/bg_citygate.png');
    this.load.image('bg_alley', 'assets/bg_alley.png');
    this.load.image('bg_plaza', 'assets/bg_plaza.png');
    this.load.image('bg_bazaar', 'assets/bg_bazaar.png');
    this.load.image('bg_inn', 'assets/bg_inn.png');
    this.load.image('bg_desert', 'assets/bg_desert.png');

    // Player walk spritesheet (32x48 frames, 4 cols x 4 rows)
    this.load.spritesheet('player', 'assets/player_walk.png', {
      frameWidth: 32, frameHeight: 48
    });

    // NPC sprites
    this.load.image('npc_guard', 'assets/npc_guard.png');
    this.load.image('npc_innkeeper', 'assets/npc_innkeeper.png');
    this.load.image('npc_merchant', 'assets/npc_merchant.png');
    this.load.image('npc_seer', 'assets/npc_seer.png');

    // Enemy sprites
    this.load.image('enemy_scorpion', 'assets/enemy_scorpion.png');
    this.load.image('enemy_jackal', 'assets/enemy_jackal.png');
    this.load.image('enemy_brigand', 'assets/enemy_brigand.png');
    this.load.image('enemy_ghoul', 'assets/enemy_ghoul.png');
    this.load.image('enemy_fire', 'assets/enemy_fire.png');

    // Portraits
    this.load.image('portrait_guard', 'assets/portrait_guard.png');
    this.load.image('portrait_innkeeper', 'assets/portrait_innkeeper.png');
    this.load.image('portrait_merchant', 'assets/portrait_merchant.png');
    this.load.image('portrait_seer', 'assets/portrait_seer.png');
  }

  create() {
    // Generate procedural cave background
    const caveGfx = this.make.graphics({ x: 0, y: 0, add: false });
    // Dark stone floor
    caveGfx.fillStyle(0x1a1210, 1);
    caveGfx.fillRect(0, 0, 640, 400);
    // Stone wall banding
    for (let y = 0; y < 400; y += 40) {
      caveGfx.fillStyle(0x2a1f1a + (y % 2) * 0x050500, 0.6);
      caveGfx.fillRect(0, y, 640, 20);
    }
    // Stalactites top
    [60, 150, 250, 370, 480, 570].forEach((x, i) => {
      const h = 40 + (i % 3) * 20;
      caveGfx.fillStyle(0x3a2a22, 1);
      caveGfx.fillTriangle(x - 18, 0, x + 18, 0, x, h);
    });
    // Stalagmites bottom
    [100, 200, 310, 420, 530].forEach((x, i) => {
      const h = 30 + (i % 3) * 18;
      caveGfx.fillStyle(0x3a2a22, 1);
      caveGfx.fillTriangle(x - 14, 400, x + 14, 400, x, 400 - h);
    });
    // Fire glow pools on floor
    [160, 380, 520].forEach(x => {
      caveGfx.fillStyle(0xFF4500, 0.12);
      caveGfx.fillEllipse(x, 340, 80, 30);
    });
    // Altar/plinth for elemental
    caveGfx.fillStyle(0x4a3020, 1);
    caveGfx.fillRect(270, 220, 100, 30);
    caveGfx.fillStyle(0x5a4030, 1);
    caveGfx.fillRect(275, 210, 90, 14);
    caveGfx.generateTexture('bg_cave', 640, 400);
    caveGfx.destroy();

    // Generate wind cliffs background
    const cliffGfx = this.make.graphics({ x: 0, y: 0, add: false });
    // Stormy sky — banded gradient
    const skyBands = [0x0d1520, 0x152030, 0x1a2840, 0x223050, 0x2a3860, 0x303f6a];
    skyBands.forEach((c, i) => {
      cliffGfx.fillStyle(c, 1);
      cliffGfx.fillRect(0, i * 42, 640, 42);
    });
    // Storm clouds
    [[80, 55, 120, 35], [240, 35, 160, 30], [420, 65, 140, 28], [560, 45, 110, 25]].forEach(([x, y, w, h]) => {
      cliffGfx.fillStyle(0x2a3a50, 0.7);
      cliffGfx.fillEllipse(x, y, w, h);
      cliffGfx.fillStyle(0x1e2d42, 0.5);
      cliffGfx.fillEllipse(x + 20, y - 8, w * 0.7, h * 0.8);
    });
    // Wind streaks across sky
    [[30, 90, 180, 92], [200, 110, 140, 112], [380, 80, 200, 82], [100, 130, 160, 131], [450, 125, 130, 126]].forEach(([x1, y1, x2, y2]) => {
      cliffGfx.lineStyle(1, 0x88BBDD, 0.25);
      cliffGfx.lineBetween(x1, y1, x2, y2);
    });
    // Left cliff face
    cliffGfx.fillStyle(0x2a2535, 1);
    cliffGfx.fillRect(0, 140, 110, 260);
    cliffGfx.fillStyle(0x342d40, 1);
    cliffGfx.fillTriangle(110, 140, 60, 100, 0, 130);
    cliffGfx.fillStyle(0x1e1a28, 1);
    cliffGfx.fillRect(0, 200, 80, 200);
    // Cliff cracks/texture (left)
    [[20, 160, 50, 220], [40, 180, 70, 240], [10, 250, 45, 300]].forEach(([x1, y1, x2, y2]) => {
      cliffGfx.lineStyle(1, 0x1a1525, 0.6);
      cliffGfx.lineBetween(x1, y1, x2, y2);
    });
    // Right cliff face
    cliffGfx.fillStyle(0x2a2535, 1);
    cliffGfx.fillRect(530, 140, 110, 260);
    cliffGfx.fillStyle(0x342d40, 1);
    cliffGfx.fillTriangle(530, 140, 580, 100, 640, 125);
    cliffGfx.fillStyle(0x1e1a28, 1);
    cliffGfx.fillRect(560, 200, 80, 200);
    // Cliff cracks (right)
    [[560, 165, 590, 225], [575, 190, 610, 245]].forEach(([x1, y1, x2, y2]) => {
      cliffGfx.lineStyle(1, 0x1a1525, 0.6);
      cliffGfx.lineBetween(x1, y1, x2, y2);
    });
    // Rocky path floor
    cliffGfx.fillStyle(0x1e1a2a, 1);
    cliffGfx.fillRect(0, 340, 640, 60);
    cliffGfx.fillStyle(0x28243a, 1);
    cliffGfx.fillRect(80, 335, 480, 15);
    // Floor cracks
    [[130, 348, 200, 352], [280, 344, 360, 350], [420, 346, 510, 350]].forEach(([x1, y1, x2, y2]) => {
      cliffGfx.lineStyle(1, 0x14101f, 0.7);
      cliffGfx.lineBetween(x1, y1, x2, y2);
    });
    // Altar/plinth in center for elemental
    cliffGfx.fillStyle(0x3a3050, 1);
    cliffGfx.fillRect(265, 220, 110, 28);
    cliffGfx.fillStyle(0x4a4060, 1);
    cliffGfx.fillRect(270, 212, 100, 12);
    // Arcane runes on altar
    cliffGfx.lineStyle(1, 0x6655AA, 0.5);
    cliffGfx.strokeRect(275, 215, 14, 10);
    cliffGfx.strokeRect(313, 215, 14, 10);
    cliffGfx.strokeRect(351, 215, 14, 10);
    // Wind glow around altar
    cliffGfx.fillStyle(0x88CCFF, 0.07);
    cliffGfx.fillEllipse(320, 225, 180, 60);
    cliffGfx.generateTexture('bg_windcliff', 640, 400);
    cliffGfx.destroy();

    // Generate air elemental sprite (24x24)
    const airGfx = this.make.graphics({ x: 0, y: 0, add: false });
    // Outer glow ring
    airGfx.fillStyle(0x4488BB, 0.5);
    airGfx.fillCircle(12, 12, 11);
    // Mid body
    airGfx.fillStyle(0x88CCEE, 0.85);
    airGfx.fillCircle(12, 12, 8);
    // Swirl arm 1 (top-right)
    airGfx.fillStyle(0xAADDFF, 0.9);
    airGfx.fillEllipse(17, 6, 8, 4);
    // Swirl arm 2 (bottom-left)
    airGfx.fillStyle(0xAADDFF, 0.9);
    airGfx.fillEllipse(7, 18, 8, 4);
    // Inner bright core
    airGfx.fillStyle(0xCCEEFF, 1);
    airGfx.fillCircle(12, 12, 4);
    // Bright center point
    airGfx.fillStyle(0xFFFFFF, 1);
    airGfx.fillCircle(12, 12, 2);
    // Wisps top/bottom
    airGfx.fillStyle(0x88CCFF, 0.4);
    airGfx.fillEllipse(12, 2, 10, 4);
    airGfx.fillEllipse(12, 22, 10, 4);
    airGfx.generateTexture('enemy_air', 24, 24);
    airGfx.destroy();

    // Generate oasis/water background
    const waterGfx = this.make.graphics({ x: 0, y: 0, add: false });
    // Dawn sky gradient
    const dawnBands = [0x0d1f3c, 0x163050, 0x1e4068, 0x265080, 0x2e6090, 0x3070a0];
    dawnBands.forEach((c, i) => {
      waterGfx.fillStyle(c, 1);
      waterGfx.fillRect(0, i * 35, 640, 35);
    });
    // Distant dunes on horizon
    waterGfx.fillStyle(0xD4A574, 1);
    waterGfx.fillEllipse(120, 215, 300, 80);
    waterGfx.fillEllipse(500, 210, 260, 70);
    waterGfx.fillRect(0, 210, 640, 20);
    // Sandy shores
    waterGfx.fillStyle(0xE8C84A, 1);
    waterGfx.fillRect(0, 220, 640, 180);
    waterGfx.fillStyle(0xD4A574, 0.5);
    waterGfx.fillEllipse(160, 240, 200, 40);
    waterGfx.fillEllipse(500, 250, 180, 35);
    // Central oasis pool
    waterGfx.fillStyle(0x0d3a6e, 1);
    waterGfx.fillEllipse(320, 260, 260, 120);
    waterGfx.fillStyle(0x1a5080, 0.8);
    waterGfx.fillEllipse(310, 255, 220, 95);
    // Water shimmer highlights
    [[260, 245], [300, 255], [340, 260], [370, 250], [290, 270]].forEach(([x, y]) => {
      waterGfx.fillStyle(0x66BBFF, 0.3);
      waterGfx.fillEllipse(x, y, 30, 8);
    });
    // Palm tree left
    waterGfx.fillStyle(0x3a2510, 1);
    waterGfx.fillRect(118, 190, 6, 80);
    [[118, 190, -30, -20], [118, 195, 25, -25], [118, 198, -15, -30]].forEach(([x, y, dx, dy]) => {
      waterGfx.fillStyle(0x196F3D, 0.9);
      waterGfx.fillTriangle(x, y, x + dx, y + dy, x + dx/2, y - 8);
    });
    // Palm tree right
    waterGfx.fillStyle(0x3a2510, 1);
    waterGfx.fillRect(510, 185, 6, 85);
    [[510, 185, 28, -22], [510, 190, -25, -20], [510, 193, 18, -32]].forEach(([x, y, dx, dy]) => {
      waterGfx.fillStyle(0x196F3D, 0.9);
      waterGfx.fillTriangle(x, y, x + dx, y + dy, x + dx/2, y - 8);
    });
    // Stone altar at pool edge
    waterGfx.fillStyle(0x5a8090, 1);
    waterGfx.fillRect(275, 225, 90, 22);
    waterGfx.fillStyle(0x6a9aa8, 1);
    waterGfx.fillRect(280, 218, 80, 10);
    // Arcane water runes on altar
    waterGfx.lineStyle(1, 0x66BBFF, 0.6);
    waterGfx.strokeRect(289, 220, 10, 7);
    waterGfx.strokeRect(315, 220, 10, 7);
    waterGfx.strokeRect(341, 220, 10, 7);
    // Water glow
    waterGfx.fillStyle(0x0066BB, 0.08);
    waterGfx.fillEllipse(320, 240, 200, 70);
    // Sandy floor with ripple marks
    waterGfx.fillStyle(0xC4A060, 0.3);
    [[100, 350], [250, 360], [400, 345], [550, 355]].forEach(([x, y]) => {
      waterGfx.fillEllipse(x, y, 80, 12);
    });
    waterGfx.generateTexture('bg_water', 640, 400);
    waterGfx.destroy();

    // Generate earth depths background
    const earthGfx = this.make.graphics({ x: 0, y: 0, add: false });
    // Very dark stone base
    earthGfx.fillStyle(0x0a0806, 1);
    earthGfx.fillRect(0, 0, 640, 400);
    // Stone wall texture bands
    for (let y = 0; y < 400; y += 30) {
      earthGfx.fillStyle(0x12100e + (y % 2) * 0x040200, 0.7);
      earthGfx.fillRect(0, y, 640, 15);
    }
    // Massive left pillar
    earthGfx.fillStyle(0x2a1e14, 1);
    earthGfx.fillRect(0, 80, 100, 320);
    earthGfx.fillStyle(0x362618, 1);
    earthGfx.fillRect(80, 80, 30, 320);
    earthGfx.fillStyle(0x1e1410, 1);
    earthGfx.fillRect(0, 80, 25, 320);
    // Left pillar cracks with orange glow
    [[15, 120, 60, 180], [30, 200, 80, 260], [10, 300, 55, 360]].forEach(([x1, y1, x2, y2]) => {
      earthGfx.lineStyle(2, 0xCC4400, 0.5);
      earthGfx.lineBetween(x1, y1, x2, y2);
      earthGfx.lineStyle(1, 0xFF6600, 0.25);
      earthGfx.lineBetween(x1, y1, x2, y2);
    });
    // Massive right pillar
    earthGfx.fillStyle(0x2a1e14, 1);
    earthGfx.fillRect(540, 80, 100, 320);
    earthGfx.fillStyle(0x362618, 1);
    earthGfx.fillRect(540, 80, 30, 320);
    earthGfx.fillStyle(0x1e1410, 1);
    earthGfx.fillRect(615, 80, 25, 320);
    // Right pillar cracks
    [[560, 130, 610, 185], [570, 220, 625, 270], [555, 310, 610, 355]].forEach(([x1, y1, x2, y2]) => {
      earthGfx.lineStyle(2, 0xCC4400, 0.5);
      earthGfx.lineBetween(x1, y1, x2, y2);
      earthGfx.lineStyle(1, 0xFF6600, 0.25);
      earthGfx.lineBetween(x1, y1, x2, y2);
    });
    // Floor cracks with orange glow
    [[130, 360, 250, 370], [300, 355, 420, 365], [200, 380, 350, 385], [450, 360, 560, 372]].forEach(([x1, y1, x2, y2]) => {
      earthGfx.lineStyle(2, 0xAA3300, 0.6);
      earthGfx.lineBetween(x1, y1, x2, y2);
    });
    // Glowing ground fissures
    [180, 320, 460].forEach(x => {
      earthGfx.fillStyle(0xFF4400, 0.08);
      earthGfx.fillEllipse(x, 370, 70, 18);
    });
    // Ceiling stalactites
    [120, 200, 290, 380, 460, 540].forEach((x, i) => {
      const h = 25 + (i % 3) * 15;
      earthGfx.fillStyle(0x241a10, 1);
      earthGfx.fillTriangle(x - 12, 0, x + 12, 0, x, h);
    });
    // Raised altar platform
    earthGfx.fillStyle(0x362010, 1);
    earthGfx.fillRect(200, 200, 240, 50);
    earthGfx.fillStyle(0x442818, 1);
    earthGfx.fillRect(210, 190, 220, 14);
    // Altar top surface with rune glow
    earthGfx.fillStyle(0x3a2214, 1);
    earthGfx.fillRect(215, 193, 210, 10);
    earthGfx.lineStyle(1, 0xFF6600, 0.4);
    earthGfx.strokeRect(225, 195, 16, 7);
    earthGfx.strokeRect(312, 195, 16, 7);
    earthGfx.strokeRect(399, 195, 16, 7);
    // Earth glow pool around altar
    earthGfx.fillStyle(0xAA3300, 0.1);
    earthGfx.fillEllipse(320, 230, 300, 80);
    // Boulder rubble
    [[140, 320, 30, 20], [480, 310, 35, 22], [170, 345, 22, 15], [510, 340, 25, 16]].forEach(([x, y, w, h]) => {
      earthGfx.fillStyle(0x2e1e0e, 1);
      earthGfx.fillEllipse(x, y, w, h);
      earthGfx.lineStyle(1, 0x4a3020, 0.8);
      earthGfx.strokeEllipse(x, y, w, h);
    });
    earthGfx.generateTexture('bg_earth', 640, 400);
    earthGfx.destroy();

    // Generate water elemental sprite (24x24)
    const waterElemGfx = this.make.graphics({ x: 0, y: 0, add: false });
    // Outer glow
    waterElemGfx.fillStyle(0x003366, 0.4);
    waterElemGfx.fillCircle(12, 12, 11);
    // Mid body
    waterElemGfx.fillStyle(0x0055AA, 0.9);
    waterElemGfx.fillCircle(12, 12, 8);
    // Wave arm sweeping right
    waterElemGfx.fillStyle(0x0088EE, 0.9);
    waterElemGfx.fillEllipse(19, 8, 10, 5);
    // Wave arm sweeping left-down
    waterElemGfx.fillStyle(0x0088EE, 0.9);
    waterElemGfx.fillEllipse(5, 16, 10, 5);
    // Foam highlights
    waterElemGfx.fillStyle(0x66CCFF, 1);
    waterElemGfx.fillCircle(12, 12, 5);
    waterElemGfx.fillStyle(0xAAEEFF, 0.8);
    waterElemGfx.fillEllipse(20, 6, 6, 3);
    waterElemGfx.fillEllipse(4, 18, 6, 3);
    // Bright core
    waterElemGfx.fillStyle(0xFFFFFF, 1);
    waterElemGfx.fillCircle(12, 12, 2);
    // Mist tendrils top/bottom
    waterElemGfx.fillStyle(0x33AADD, 0.35);
    waterElemGfx.fillEllipse(12, 1, 12, 4);
    waterElemGfx.fillEllipse(12, 23, 12, 4);
    waterElemGfx.generateTexture('enemy_water', 24, 24);
    waterElemGfx.destroy();

    // Generate earth elemental sprite (24x24)
    const earthElemGfx = this.make.graphics({ x: 0, y: 0, add: false });
    // Rough stone body
    earthElemGfx.fillStyle(0x3a2510, 1);
    earthElemGfx.fillCircle(12, 12, 11);
    // Rocky texture bands
    earthElemGfx.fillStyle(0x4a3018, 1);
    earthElemGfx.fillCircle(12, 12, 8);
    // Angular rock protrusions
    earthElemGfx.fillStyle(0x5a3a20, 1);
    earthElemGfx.fillTriangle(3, 5, 10, 8, 6, 2);   // top-left spike
    earthElemGfx.fillTriangle(21, 5, 14, 8, 18, 2); // top-right spike
    earthElemGfx.fillTriangle(3, 19, 10, 16, 6, 22);// bot-left spike
    earthElemGfx.fillTriangle(21, 19, 14, 16, 18, 22);// bot-right spike
    // Orange crack lines
    earthElemGfx.lineStyle(1, 0xFF5500, 0.8);
    earthElemGfx.lineBetween(8, 8, 16, 16);
    earthElemGfx.lineBetween(14, 7, 9, 15);
    // Bright lava core
    earthElemGfx.fillStyle(0xFF6600, 0.9);
    earthElemGfx.fillCircle(12, 12, 4);
    earthElemGfx.fillStyle(0xFFAA00, 1);
    earthElemGfx.fillCircle(12, 12, 2);
    earthElemGfx.generateTexture('enemy_earth', 24, 24);
    earthElemGfx.destroy();

    // Create player walk animations
    // Spritesheet layout: 4 cols x 4 rows (down, left, right, up)
    this.anims.create({
      key: 'walk-down',
      frames: this.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
      frameRate: 8, repeat: -1
    });
    this.anims.create({
      key: 'walk-left',
      frames: this.anims.generateFrameNumbers('player', { start: 4, end: 7 }),
      frameRate: 8, repeat: -1
    });
    this.anims.create({
      key: 'walk-right',
      frames: this.anims.generateFrameNumbers('player', { start: 8, end: 11 }),
      frameRate: 8, repeat: -1
    });
    this.anims.create({
      key: 'walk-up',
      frames: this.anims.generateFrameNumbers('player', { start: 12, end: 15 }),
      frameRate: 8, repeat: -1
    });

    this.scene.start('TitleScene');
  }
}
