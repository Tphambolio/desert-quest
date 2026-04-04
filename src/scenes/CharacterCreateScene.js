import Phaser from 'phaser';
import { CLASSES, PALETTE } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class CharacterCreateScene extends Phaser.Scene {
  constructor() {
    super('CharacterCreateScene');
  }

  create() {
    this.cameras.main.fadeIn(500);
    this.add.rectangle(320, 200, 640, 400, PALETTE.ui.panel);

    this.add.text(320, 30, 'CREATE YOUR HERO', {
      fontFamily: 'Courier New', fontSize: '28px', color: '#F4D03F',
      stroke: '#8B4513', strokeThickness: 3
    }).setOrigin(0.5);

    // Name input
    this.add.text(320, 70, 'Enter your name:', {
      fontFamily: 'Courier New', fontSize: '14px', color: '#FAE5A0'
    }).setOrigin(0.5);

    this.playerName = 'Hero';
    this.nameText = this.add.text(320, 95, '> Hero_', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#F4D03F'
    }).setOrigin(0.5);

    this.input.keyboard.on('keydown', (event) => {
      if (this.selectedClass === undefined) return; // wait for interaction
      if (event.key === 'Backspace') {
        this.playerName = this.playerName.slice(0, -1);
      } else if (event.key.length === 1 && this.playerName.length < 12) {
        this.playerName += event.key;
      }
      this.nameText.setText('> ' + this.playerName + '_');
    });

    // Class selection
    this.add.text(320, 130, 'Choose your class:', {
      fontFamily: 'Courier New', fontSize: '14px', color: '#FAE5A0'
    }).setOrigin(0.5);

    this.selectedClass = 'fighter';
    const classKeys = Object.keys(CLASSES);
    this.classButtons = [];
    this.statTexts = [];

    classKeys.forEach((key, i) => {
      const cls = CLASSES[key];
      const x = 120 + i * 200;
      const y = 180;

      const btn = this.add.text(x, y, cls.name, {
        fontFamily: 'Courier New', fontSize: '16px',
        color: key === this.selectedClass ? '#F4D03F' : '#D4A574',
        backgroundColor: key === this.selectedClass ? '#4A2400' : undefined,
        padding: { x: 10, y: 6 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });

      const desc = this.add.text(x, y + 22, cls.description, {
        fontFamily: 'Courier New', fontSize: '9px', color: '#7F8C8D',
        wordWrap: { width: 170 }, align: 'center'
      }).setOrigin(0.5, 0);

      btn.on('pointerdown', () => {
        this.selectedClass = key;
        this.updateClassDisplay();
      });

      this.classButtons.push({ btn, desc, key });
    });

    // Stats display
    this.statsContainer = this.add.container(320, 270);
    this.updateClassDisplay();

    // Start button
    const startBtn = this.add.text(320, 370, '[ BEGIN ADVENTURE ]', {
      fontFamily: 'Courier New', fontSize: '20px', color: '#F4D03F',
      padding: { x: 20, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    startBtn.on('pointerover', () => startBtn.setColor('#FFFFFF'));
    startBtn.on('pointerout', () => startBtn.setColor('#F4D03F'));
    startBtn.on('pointerdown', () => {
      playerState.reset();
      playerState.name = this.playerName || 'Hero';
      playerState.setClass(this.selectedClass);
      // mainQuest starts at 'none' — player must speak with Abdulla at the inn
      // who gives the fire ward and advances the quest to 'fire'
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('CityGateScene');
        this.scene.launch('HUDScene');
      });
    });
  }

  updateClassDisplay() {
    this.classButtons.forEach(({ btn, key }) => {
      btn.setColor(key === this.selectedClass ? '#F4D03F' : '#D4A574');
      btn.setBackgroundColor(key === this.selectedClass ? '#4A2400' : undefined);
    });

    this.statsContainer.removeAll(true);
    const cls = CLASSES[this.selectedClass];
    const stats = Object.entries(cls.baseStats);
    const skills = Object.entries(cls.skills);

    this.statsContainer.add(
      this.add.text(-200, 0, 'Stats:', {
        fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0'
      })
    );

    stats.forEach(([stat, val], i) => {
      const label = stat.charAt(0).toUpperCase() + stat.slice(1);
      const bar = '█'.repeat(Math.floor(val / 5)) + '░'.repeat(Math.floor((30 - val) / 5));
      this.statsContainer.add(
        this.add.text(-200, 18 + i * 14, `${label.padEnd(10)} ${bar} ${val}`, {
          fontFamily: 'Courier New', fontSize: '10px', color: '#D4A574'
        })
      );
    });

    this.statsContainer.add(
      this.add.text(80, 0, 'Skills:', {
        fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0'
      })
    );

    skills.forEach(([skill, val], i) => {
      const label = skill.charAt(0).toUpperCase() + skill.slice(1);
      this.statsContainer.add(
        this.add.text(80, 18 + i * 14, `${label.padEnd(12)} ${val}`, {
          fontFamily: 'Courier New', fontSize: '10px', color: '#D4A574'
        })
      );
    });
  }
}
