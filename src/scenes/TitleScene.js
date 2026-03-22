import Phaser from 'phaser';
import { PALETTE } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    // Background
    this.add.image(320, 200, 'bg_desert').setOrigin(0.5);

    // Darken overlay
    const overlay = this.add.rectangle(320, 200, 640, 400, 0x000000, 0.5);

    // Title
    this.add.text(320, 80, 'DESERT QUEST', {
      fontFamily: 'Courier New',
      fontSize: '48px',
      color: '#F4D03F',
      fontStyle: 'bold',
      stroke: '#8B4513',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.add.text(320, 130, 'Sands of Shapeera', {
      fontFamily: 'Courier New',
      fontSize: '24px',
      color: '#FAE5A0',
      fontStyle: 'italic'
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(320, 170, 'An adventure in the tradition of the great Sierra quests', {
      fontFamily: 'Courier New',
      fontSize: '11px',
      color: '#D4A574'
    }).setOrigin(0.5);

    // Menu options
    const menuItems = [
      { text: 'New Game', scene: 'CharacterCreateScene' },
      { text: 'Continue', action: 'load' }
    ];

    menuItems.forEach((item, i) => {
      const y = 240 + i * 45;
      const btn = this.add.text(320, y, item.text, {
        fontFamily: 'Courier New',
        fontSize: '22px',
        color: '#D4A574',
        padding: { x: 20, y: 8 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });

      btn.on('pointerover', () => btn.setColor('#F4D03F'));
      btn.on('pointerout', () => btn.setColor('#D4A574'));
      btn.on('pointerdown', () => {
        if (item.scene) {
          this.cameras.main.fadeOut(500, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start(item.scene);
          });
        } else if (item.action === 'load') {
          if (playerState.hasSave()) {
            const sceneKey = playerState.load();
            this.cameras.main.fadeOut(500, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
              this.scene.start(sceneKey || 'CityGateScene');
              this.scene.launch('HUDScene');
            });
          } else {
            btn.setText('No save found');
            btn.setColor('#E74C3C');
            this.time.delayedCall(1500, () => {
              btn.setText('Continue');
              btn.setColor('#D4A574');
            });
          }
        }
      });
    });

    // Credits
    this.add.text(320, 370, 'Use arrow keys to move. Click to interact.', {
      fontFamily: 'Courier New',
      fontSize: '10px',
      color: '#7F8C8D'
    }).setOrigin(0.5);

    this.cameras.main.fadeIn(1000);
  }
}
