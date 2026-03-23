import Phaser from 'phaser';
import { PALETTE } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super('VictoryScene');
  }

  create() {
    this.cameras.main.fadeIn(1200);

    // Night sky
    this.add.rectangle(320, 200, 640, 400, 0x050212, 1);

    // Twinkling stars
    for (let i = 0; i < 70; i++) {
      const star = this.add.text(
        Math.random() * 640,
        Math.random() * 280,
        '·',
        {
          fontFamily: 'Courier New',
          fontSize: `${6 + Math.floor(Math.random() * 8)}px`,
          color: '#FFFFFF'
        }
      ).setAlpha(0.2 + Math.random() * 0.7);
      this.tweens.add({
        targets: star,
        alpha: 0.05 + Math.random() * 0.1,
        duration: 800 + Math.random() * 2500,
        yoyo: true, repeat: -1
      });
    }

    // City skyline silhouette
    const cityGfx = this.make.graphics({ x: 0, y: 0, add: true });
    cityGfx.fillStyle(0x0d0820, 1);
    // Towers and domes
    [
      [80, 310, 35, 70], [140, 305, 28, 75], [200, 295, 45, 85],
      [270, 300, 32, 80], [340, 288, 52, 92], [400, 298, 32, 78],
      [460, 302, 40, 72], [530, 308, 30, 68], [590, 312, 38, 65]
    ].forEach(([x, y, w, h]) => {
      cityGfx.fillRect(x - w / 2, y - h, w, h);
      cityGfx.fillTriangle(x - w / 2, y - h, x + w / 2, y - h, x, y - h - 22);
    });
    cityGfx.fillRect(0, 310, 640, 90);
    cityGfx.setDepth(2);

    // Warm city glow along skyline
    const glowGfx = this.make.graphics({ x: 0, y: 0, add: true });
    glowGfx.fillStyle(0xFF8800, 0.08);
    glowGfx.fillEllipse(320, 310, 640, 80);
    glowGfx.setDepth(1);

    // Header
    this.add.text(320, 30, '✦  SHAPEERA IS SAVED  ✦', {
      fontFamily: 'Courier New', fontSize: '22px', color: '#F4D03F',
      fontStyle: 'bold', stroke: '#8B4513', strokeThickness: 4
    }).setOrigin(0.5).setDepth(10);

    this.add.text(320, 60, '"All four elemental spirits breathe free once more."', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0', fontStyle: 'italic'
    }).setOrigin(0.5).setDepth(10);

    // Gems display
    const gemData = [
      { icon: '◆', color: '#FF4500', label: 'Fire', x: 170 },
      { icon: '◇', color: '#88CCFF', label: 'Air', x: 250 },
      { icon: '◈', color: '#0088FF', label: 'Water', x: 390 },
      { icon: '◉', color: '#CC5500', label: 'Earth', x: 470 }
    ];

    gemData.forEach(g => {
      const gem = this.add.text(g.x, 110, g.icon, {
        fontFamily: 'Courier New', fontSize: '30px', color: g.color
      }).setOrigin(0.5).setDepth(10);
      this.tweens.add({
        targets: gem, y: 104,
        duration: 600 + Math.random() * 400,
        yoyo: true, repeat: -1
      });
      this.add.text(g.x, 140, g.label, {
        fontFamily: 'Courier New', fontSize: '10px', color: '#FAE5A0'
      }).setOrigin(0.5).setDepth(10);
    });

    // Player summary panel
    this.add.rectangle(320, 195, 520, 70, PALETTE.ui.panel, 0.92)
      .setStrokeStyle(2, PALETTE.ui.border).setDepth(9);

    const classNames = { fighter: 'Fighter', mage: 'Magic User', thief: 'Thief' };
    this.add.text(320, 175, `${playerState.name}  —  ${classNames[playerState.className] || playerState.className}`, {
      fontFamily: 'Courier New', fontSize: '15px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(10);

    this.add.text(320, 198, `Level ${playerState.level}   ·   ${playerState.gold} gold   ·   Day ${playerState.dayNumber}`, {
      fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0'
    }).setOrigin(0.5).setDepth(10);

    this.add.text(320, 216, `HP: ${playerState.maxHp}   MP: ${playerState.maxMp}   XP: ${playerState.xp}/${playerState.xpToNext}`, {
      fontFamily: 'Courier New', fontSize: '11px', color: '#88BBFF'
    }).setOrigin(0.5).setDepth(10);

    // Epilogue text
    this.add.rectangle(320, 263, 560, 50, 0x0d0820, 0.7).setDepth(9);
    this.add.text(320, 263,
      'The Sultan of Shapeera holds a grand feast in your honour.\n' +
      'The desert sands run golden, the skies clear, the waters pure.',
      {
        fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
        align: 'center', lineSpacing: 3
      }
    ).setOrigin(0.5).setDepth(10);

    // Play Again button
    const playBtn = this.add.text(320, 310, '[ Play Again ]', {
      fontFamily: 'Courier New', fontSize: '15px', color: '#D4A574',
      backgroundColor: '#4A240090', padding: { x: 14, y: 8 }
    }).setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true });

    playBtn.on('pointerover', () => playBtn.setColor('#F4D03F'));
    playBtn.on('pointerout', () => playBtn.setColor('#D4A574'));
    playBtn.on('pointerdown', () => {
      playerState.reset();
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('TitleScene');
      });
    });

    // Launch fireworks
    this.launchFireworks();
    this.time.addEvent({ delay: 3000, callback: this.launchFireworks, callbackScope: this, loop: true });
  }

  launchFireworks() {
    const colors = ['#FF4500', '#88CCFF', '#0088FF', '#CC5500', '#F4D03F', '#FF69B4', '#AAFFAA'];
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      this.time.delayedCall(i * 350, () => {
        const cx = 60 + Math.random() * 520;
        const cy = 30 + Math.random() * 200;
        colors.forEach((color, j) => {
          const angle = (j / colors.length) * Math.PI * 2 + Math.random() * 0.3;
          const dist = 40 + Math.random() * 40;
          const spark = this.add.text(cx, cy, '*', {
            fontFamily: 'Courier New', fontSize: `${12 + Math.floor(Math.random() * 8)}px`, color
          }).setOrigin(0.5).setDepth(15);
          this.tweens.add({
            targets: spark,
            x: cx + Math.cos(angle) * dist,
            y: cy + Math.sin(angle) * dist,
            alpha: 0, scale: 0.3,
            duration: 700 + Math.random() * 300,
            ease: 'Power2',
            onComplete: () => spark.destroy()
          });
        });
      });
    }
  }
}
