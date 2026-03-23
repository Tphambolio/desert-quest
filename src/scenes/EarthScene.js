import { SceneBase } from '../engine/SceneBase.js';
import { ITEMS } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class EarthScene extends SceneBase {
  constructor() {
    super('EarthScene');
  }

  create() {
    this.initScene('bg_earth',
      [
        { x: 320, y: 390, width: 180, height: 20, direction: 'down', scene: 'CaveScene', spawnX: 320, spawnY: 200, label: '↓ Back to Caves' }
      ],
      []
    );

    // Low rumble dust overlay
    this.dustOverlay = this.add.rectangle(320, 200, 640, 400, 0xAA5500, 0).setDepth(60);
    this.tweens.add({
      targets: this.dustOverlay,
      alpha: { from: 0, to: 0.05 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Falling dust motes
    for (let i = 0; i < 10; i++) {
      const mote = this.add.text(
        Math.random() * 500 + 80,
        Math.random() * 300 + 50,
        '·',
        {
          fontFamily: 'Courier New',
          fontSize: `${6 + Math.floor(Math.random() * 6)}px`,
          color: '#AA8855'
        }
      ).setAlpha(0.1 + Math.random() * 0.3).setDepth(6);

      this.tweens.add({
        targets: mote,
        y: mote.y + 40 + Math.random() * 60,
        alpha: 0,
        duration: 2500 + Math.random() * 2000,
        repeat: -1,
        onRepeat: () => {
          mote.x = Math.random() * 500 + 80;
          mote.y = 50 + Math.random() * 100;
          mote.setAlpha(0.1 + Math.random() * 0.3);
        }
      });
    }

    // Periodic screen quake when boss is alive
    if (!playerState.flags.earthDefeated) {
      this.quakeTimer = this.time.addEvent({
        delay: 4000,
        callback: () => {
          if (!this.isTalking && !this.combatActive) {
            this.cameras.main.shake(300, 0.006);
          }
        },
        loop: true
      });
    }

    const alreadyDefeated = playerState.flags.earthDefeated;

    if (alreadyDefeated) {
      this.showDefeatedState();
    } else if (playerState.quests.mainQuest !== 'earth') {
      this.showLockedState();
    } else {
      this.showBossIntro();
    }
  }

  showLockedState() {
    this.add.text(320, 100, 'The Earth Depths', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#AA6633',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 200, 'A wall of stone blocks further passage.\nClear the water elemental at the oasis first.', {
      fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 10, y: 8 }, align: 'center'
    }).setOrigin(0.5).setDepth(15);
  }

  showBossIntro() {
    this.add.text(320, 55, 'The Earth Depths', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#AA6633',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 80, 'The very ground trembles with primal fury...', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(15);

    // Earth elemental on altar — slow, menacing bob
    this.bossSprite = this.add.image(320, 180, 'enemy_earth').setScale(6).setDepth(12);
    this.bossSprite.setTint(0xA0522D);
    this.tweens.add({
      targets: this.bossSprite,
      y: 175,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.add.text(320, 140, 'EARTH ELEMENTAL', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#CC6622',
      fontStyle: 'bold', backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(15);

    const altarZone = this.add.zone(320, 210, 130, 80);
    this.physics.add.existing(altarZone, true);
    this.encounterTriggered = false;

    this.physics.add.overlap(this.player, altarZone, () => {
      if (!this.encounterTriggered && !this.isTalking && !this.isTransitioning) {
        this.encounterTriggered = true;
        this.triggerBossFight();
      }
    });
  }

  triggerBossFight() {
    this.isTalking = true;
    if (this.quakeTimer) this.quakeTimer.destroy();
    this.cameras.main.shake(400, 0.012);
    this.time.delayedCall(500, () => {
      this.showDialogue('Earth Elemental', null, [
        { text: 'YOU WAKE ME FROM MY SLUMBER?! The mountain itself shall be your TOMB, little mortal!' }
      ], 0, () => {
        this.isTalking = false;
        this.combatActive = true;
        this.scene.launch('CombatScene', {
          enemy: 'earthElemental',
          questFlag: 'earthDefeated',
          questAdvance: 'final',
          questItem: 'earthGem'
        });
        this.scene.pause();
      });
    });
  }

  showDefeatedState() {
    this.add.text(320, 100, 'The Earth Depths', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#D4A574',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 125, 'The Earth Elemental sleeps in peace.\nThe trembling has ceased.', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }, align: 'center'
    }).setOrigin(0.5).setDepth(15);

    const ghost = this.add.image(320, 200, 'enemy_earth').setScale(4).setDepth(12);
    ghost.setTint(0x444444);
    ghost.setAlpha(0.4);

    if (!playerState.hasItem('earthGem')) {
      const gem = this.add.text(320, 240, '◉', {
        fontFamily: 'Courier New', fontSize: '24px', color: '#CC5500'
      }).setOrigin(0.5).setDepth(13).setInteractive({ useHandCursor: true });

      this.tweens.add({ targets: gem, y: 234, duration: 800, yoyo: true, repeat: -1 });

      this.add.text(320, 262, 'Earth Gem [Click to take]', {
        fontFamily: 'Courier New', fontSize: '9px', color: '#AA6633',
        backgroundColor: '#1a0a2e80', padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(13);

      gem.on('pointerdown', () => {
        playerState.addItem('earthGem', ITEMS.earthGem);
        gem.destroy();
        this.add.text(320, 250, 'Earth Gem obtained!', {
          fontFamily: 'Courier New', fontSize: '12px', color: '#CC5500',
          stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5).setDepth(15);
      });
    }
  }

  resume() {
    if (playerState.flags.earthDefeated && this.bossSprite) {
      this.bossSprite.destroy();
      this.bossSprite = null;
      this.encounterTriggered = true;
      this.combatActive = false;
      if (this.quakeTimer) this.quakeTimer.destroy();

      if (!playerState.hasItem('earthGem')) {
        playerState.addItem('earthGem', ITEMS.earthGem);
      }

      const msg = this.add.text(320, 145, '⚡ Earth Elemental Stilled! ⚡\nEarth Gem obtained! Return to Abdulla at the Inn.\nAll four elementals have been freed!', {
        fontFamily: 'Courier New', fontSize: '12px', color: '#CC5500',
        backgroundColor: '#1a0a2e', padding: { x: 10, y: 8 },
        align: 'center', stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5).setDepth(20);

      this.tweens.add({ targets: msg, alpha: 0.7, duration: 1000, yoyo: true, repeat: 4 });
    }
  }

  shutdown() {
    if (this.quakeTimer) this.quakeTimer.destroy();
  }
}
