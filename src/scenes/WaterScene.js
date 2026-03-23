import { SceneBase } from '../engine/SceneBase.js';
import { ITEMS } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class WaterScene extends SceneBase {
  constructor() {
    super('WaterScene');
  }

  create() {
    this.initScene('bg_water',
      [
        { x: 630, y: 280, width: 30, height: 300, direction: 'right', scene: 'DesertScene', spawnX: 60, spawnY: 280, label: '→ Back to Desert' }
      ],
      []
    );

    // Water ripple overlay
    this.waterOverlay = this.add.rectangle(320, 200, 640, 400, 0x0066BB, 0).setDepth(60);
    this.tweens.add({
      targets: this.waterOverlay,
      alpha: { from: 0, to: 0.06 },
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Animated water ripples drifting across the oasis pool
    for (let i = 0; i < 6; i++) {
      const ripple = this.add.text(
        140 + Math.random() * 360,
        230 + Math.random() * 80,
        '~',
        {
          fontFamily: 'Courier New',
          fontSize: `${8 + Math.floor(Math.random() * 8)}px`,
          color: '#66BBFF'
        }
      ).setAlpha(0.15 + Math.random() * 0.2).setDepth(6);

      this.tweens.add({
        targets: ripple,
        x: ripple.x + 25 + Math.random() * 20,
        alpha: 0,
        duration: 2000 + Math.random() * 1200,
        repeat: -1,
        onRepeat: () => {
          ripple.x = 140 + Math.random() * 360;
          ripple.y = 230 + Math.random() * 80;
          ripple.setAlpha(0.15 + Math.random() * 0.2);
        }
      });
    }

    const alreadyDefeated = playerState.flags.waterDefeated;

    if (alreadyDefeated) {
      this.showDefeatedState();
    } else if (playerState.quests.mainQuest !== 'water') {
      this.showLockedState();
    } else {
      this.showBossIntro();
    }
  }

  showLockedState() {
    this.add.text(320, 100, 'The Oasis Springs', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#66BBFF',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 200, 'A miasma of foul water fills the air.\nSpeak with Abdulla at the inn first.', {
      fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 10, y: 8 }, align: 'center'
    }).setOrigin(0.5).setDepth(15);
  }

  showBossIntro() {
    this.add.text(320, 100, 'The Oasis Springs', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#66BBFF',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 125, 'Corrupted waters swirl with ancient malice...', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(15);

    // Water elemental on the oasis altar
    this.bossSprite = this.add.image(320, 200, 'enemy_water').setScale(5).setDepth(12);
    this.bossSprite.setTint(0x0088FF);
    this.tweens.add({
      targets: this.bossSprite,
      y: 193,
      scaleX: 5.3,
      scaleY: 4.7,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.add.text(320, 163, 'WATER ELEMENTAL', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#66BBFF',
      fontStyle: 'bold', backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(15);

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
    this.showDialogue('Water Elemental', null, [
      { text: 'TRESPASSER! These sacred waters are MINE! I will drown you in sorrow and salt!' }
    ], 0, () => {
      this.isTalking = false;
      this.scene.launch('CombatScene', {
        enemy: 'waterElemental',
        questFlag: 'waterDefeated',
        questAdvance: 'earth',
        questItem: 'waterGem'
      });
      this.scene.pause();
    });
  }

  showDefeatedState() {
    this.add.text(320, 100, 'The Oasis Springs', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#D4A574',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 125, 'The Water Elemental has been cleansed.\nThe springs flow pure and cool once more.', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }, align: 'center'
    }).setOrigin(0.5).setDepth(15);

    const ghost = this.add.image(320, 200, 'enemy_water').setScale(3).setDepth(12);
    ghost.setTint(0x555555);
    ghost.setAlpha(0.4);

    if (!playerState.hasItem('waterGem')) {
      const gem = this.add.text(320, 240, '◈', {
        fontFamily: 'Courier New', fontSize: '24px', color: '#0088FF'
      }).setOrigin(0.5).setDepth(13).setInteractive({ useHandCursor: true });

      this.tweens.add({ targets: gem, y: 234, duration: 800, yoyo: true, repeat: -1 });

      this.add.text(320, 262, 'Water Gem [Click to take]', {
        fontFamily: 'Courier New', fontSize: '9px', color: '#66BBFF',
        backgroundColor: '#1a0a2e80', padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(13);

      gem.on('pointerdown', () => {
        playerState.addItem('waterGem', ITEMS.waterGem);
        gem.destroy();
        this.add.text(320, 250, 'Water Gem obtained!', {
          fontFamily: 'Courier New', fontSize: '12px', color: '#66BBFF',
          stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5).setDepth(15);
      });
    }
  }

  resume() {
    if (playerState.flags.waterDefeated && this.bossSprite) {
      this.bossSprite.destroy();
      this.bossSprite = null;
      this.encounterTriggered = true;

      if (!playerState.hasItem('waterGem')) {
        playerState.addItem('waterGem', ITEMS.waterGem);
      }

      const msg = this.add.text(320, 165, '⚡ Water Elemental Cleansed! ⚡\nWater Gem obtained! Return to Abdulla at the Inn.', {
        fontFamily: 'Courier New', fontSize: '12px', color: '#66BBFF',
        backgroundColor: '#1a0a2e', padding: { x: 10, y: 8 },
        align: 'center', stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5).setDepth(20);

      this.tweens.add({ targets: msg, alpha: 0.7, duration: 1000, yoyo: true, repeat: 3 });
    }
  }
}
