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
