import { SceneBase } from '../engine/SceneBase.js';
import { PALETTE, ITEMS } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class WindCliffScene extends SceneBase {
  constructor() {
    super('WindCliffScene');
  }

  create() {
    this.initScene('bg_windcliff',
      [
        { x: 320, y: 390, width: 200, height: 20, direction: 'down', scene: 'CityGateScene', spawnX: 580, spawnY: 290, label: '↓ Back to Gate' }
      ],
      []
    );

    // Wind overlay — shimmer effect
    this.windOverlay = this.add.rectangle(320, 200, 640, 400, 0x88CCFF, 0).setDepth(60);
    this.tweens.add({
      targets: this.windOverlay,
      alpha: { from: 0, to: 0.04 },
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Animated wind streak particles
    this.windStreaks = [];
    for (let i = 0; i < 8; i++) {
      const streak = this.add.text(
        Math.random() * 500 + 20,
        80 + Math.random() * 220,
        '~', {
          fontFamily: 'Courier New',
          fontSize: `${8 + Math.floor(Math.random() * 10)}px`,
          color: '#AADDFF'
        }
      ).setAlpha(0.2 + Math.random() * 0.3).setDepth(6);

      this.tweens.add({
        targets: streak,
        x: streak.x + 120 + Math.random() * 80,
        alpha: 0,
        duration: 1200 + Math.random() * 800,
        repeat: -1,
        onRepeat: () => {
          streak.x = Math.random() * 100;
          streak.y = 80 + Math.random() * 220;
          streak.setAlpha(0.2 + Math.random() * 0.3);
        }
      });
      this.windStreaks.push(streak);
    }

    const alreadyDefeated = playerState.flags.airDefeated;

    if (alreadyDefeated) {
      this.showDefeatedState();
    } else if (playerState.quests.mainQuest !== 'air') {
      this.showLockedState();
    } else {
      this.showBossIntro();
    }
  }

  showLockedState() {
    this.add.text(320, 100, 'The Wind Cliffs', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#AADDFF',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 200, 'A powerful wind barrier blocks the way.\nSpeak with Abdulla at the inn first.', {
      fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 10, y: 8 }, align: 'center'
    }).setOrigin(0.5).setDepth(15);
  }

  showBossIntro() {
    this.add.text(320, 100, 'The Wind Cliffs', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#AADDFF',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 125, 'A howling gale tears at your clothes...', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(15);

    // Air elemental sprite on altar
    this.bossSprite = this.add.image(320, 200, 'enemy_air').setScale(5).setDepth(12);
    this.bossSprite.setTint(0x88CCFF);
    this.tweens.add({
      targets: this.bossSprite,
      y: 193,
      angle: 8,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Boss name label
    this.add.text(320, 163, 'AIR ELEMENTAL', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#88CCFF',
      fontStyle: 'bold', backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(15);

    // Trigger fight when player approaches altar
    const altarZone = this.add.zone(320, 230, 130, 80);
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
    this.showDialogue('Air Elemental', null, [
      { text: 'YOU DARE CLIMB MY CLIFFS, mortal?! The winds shall scatter your bones across the desert!' }
    ], 0, () => {
      this.isTalking = false;
      this.scene.launch('CombatScene', {
        enemy: 'airElemental',
        questFlag: 'airDefeated',
        questAdvance: 'water',
        questItem: 'airGem'
      });
      this.scene.pause();
    });
  }

  showDefeatedState() {
    this.add.text(320, 100, 'The Wind Cliffs', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#D4A574',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 125, 'The Air Elemental has been calmed.\nA gentle breeze now stirs peacefully.', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }, align: 'center'
    }).setOrigin(0.5).setDepth(15);

    // Dimmed ghost sprite
    const ghost = this.add.image(320, 200, 'enemy_air').setScale(3).setDepth(12);
    ghost.setTint(0x555555);
    ghost.setAlpha(0.4);

    // Air gem pickup if player doesn't have it yet
    if (!playerState.hasItem('airGem')) {
      const gem = this.add.text(320, 240, '◇', {
        fontFamily: 'Courier New', fontSize: '24px', color: '#88CCFF'
      }).setOrigin(0.5).setDepth(13).setInteractive({ useHandCursor: true });

      this.tweens.add({ targets: gem, y: 234, duration: 800, yoyo: true, repeat: -1 });

      this.add.text(320, 262, 'Air Gem [Click to take]', {
        fontFamily: 'Courier New', fontSize: '9px', color: '#88CCFF',
        backgroundColor: '#1a0a2e80', padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(13);

      gem.on('pointerdown', () => {
        playerState.addItem('airGem', ITEMS.airGem);
        gem.destroy();
        this.add.text(320, 250, 'Air Gem obtained!', {
          fontFamily: 'Courier New', fontSize: '12px', color: '#88CCFF',
          stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5).setDepth(15);
      });
    }
  }

  // Called when CombatScene resumes this scene after boss fight
  resume() {
    if (playerState.flags.airDefeated && this.bossSprite) {
      this.bossSprite.destroy();
      this.bossSprite = null;
      this.encounterTriggered = true;

      if (!playerState.hasItem('airGem')) {
        playerState.addItem('airGem', ITEMS.airGem);
      }

      const msg = this.add.text(320, 165, '⚡ Air Elemental Calmed! ⚡\nAir Gem obtained! Return to Abdulla at the Inn.', {
        fontFamily: 'Courier New', fontSize: '12px', color: '#88CCFF',
        backgroundColor: '#1a0a2e', padding: { x: 10, y: 8 },
        align: 'center', stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5).setDepth(20);

      this.tweens.add({ targets: msg, alpha: 0.7, duration: 1000, yoyo: true, repeat: 3 });
    }
  }
}
