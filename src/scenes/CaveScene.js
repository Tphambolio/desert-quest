import Phaser from 'phaser';
import { SceneBase } from '../engine/SceneBase.js';
import { PALETTE, ITEMS } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class CaveScene extends SceneBase {
  constructor() {
    super('CaveScene');
  }

  create() {
    this.initScene('bg_cave',
      [
        { x: 320, y: 390, width: 180, height: 20, direction: 'down', scene: 'DesertScene', spawnX: 480, spawnY: 280, label: '↓ Back to Desert' },
        { x: 630, y: 250, width: 30, height: 200, direction: 'right', scene: 'EarthScene', spawnX: 320, spawnY: 320, label: '→ Earth Depths' }
      ],
      []
    );

    // Random encounters with cave dwellers
    this.encounterCooldown = false;

    // Ambient fire flicker overlay
    this.fireOverlay = this.add.rectangle(320, 200, 640, 400, 0xFF4500, 0).setDepth(60);
    this.tweens.add({
      targets: this.fireOverlay,
      alpha: { from: 0, to: 0.06 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const alreadyDefeated = playerState.flags.fireDefeated;

    if (alreadyDefeated) {
      this.showDefeatedState();
    } else if (playerState.quests.mainQuest === 'none') {
      this.showUndiscoveredState();
    } else {
      this.showBossIntro();
    }

    this.spawnTreasureChest();
  }

  spawnTreasureChest() {
    if (playerState.flags.caveChestOpened) return;

    const chest = this.add.text(100, 300, '▣', {
      fontFamily: 'Courier New', fontSize: '22px', color: '#D4A574'
    }).setOrigin(0.5).setDepth(13).setInteractive({ useHandCursor: true });

    this.add.text(100, 320, 'Chest', {
      fontFamily: 'Courier New', fontSize: '9px', color: '#F4D03F',
      backgroundColor: '#1a0a2e80', padding: { x: 3, y: 1 }
    }).setOrigin(0.5).setDepth(13);

    this.tweens.add({ targets: chest, y: 296, duration: 1000, yoyo: true, repeat: -1 });

    chest.on('pointerdown', () => {
      playerState.flags.caveChestOpened = true;
      const goldFound = 20 + Math.floor(Math.random() * 20);
      playerState.gold += goldFound;
      playerState.addItem('healingPotion', ITEMS.healingPotion);
      chest.setColor('#555555').setInteractive(false);

      const notice = this.add.text(100, 275, `Chest opened!\n+${goldFound} gold\n+1 Healing Potion`, {
        fontFamily: 'Courier New', fontSize: '11px', color: '#F4D03F',
        backgroundColor: '#1a0a2e', padding: { x: 8, y: 6 },
        align: 'center', stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5).setDepth(20).setAlpha(0);

      this.tweens.add({ targets: notice, alpha: 1, y: 265, duration: 400 });
      this.time.delayedCall(2500, () => {
        this.tweens.add({ targets: notice, alpha: 0, duration: 400, onComplete: () => notice.destroy() });
      });
    });
  }

  update() {
    super.update();

    // Cave random encounters — ghouls and brigands lurk in the dark
    if (this.player && (this.player.body.velocity.x !== 0 || this.player.body.velocity.y !== 0)) {
      if (!this.encounterCooldown && Math.random() < 0.0015) {
        this.encounterCooldown = true;
        const enemies = ['ghoul', 'ghoul', 'brigand'];
        const enemy = enemies[Math.floor(Math.random() * enemies.length)];
        this.scene.launch('CombatScene', { enemy });
        this.scene.pause();
        this.time.delayedCall(6000, () => { this.encounterCooldown = false; });
      }
    }
  }

  showUndiscoveredState() {
    this.add.text(320, 100, 'The Eastern Caves', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#FF6B35',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 200, 'A wall of searing heat blocks the way.\nSpeak with Abdulla at the inn first.', {
      fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 10, y: 8 }, align: 'center'
    }).setOrigin(0.5).setDepth(15);
  }

  showBossIntro() {
    // Warning text
    this.add.text(320, 100, 'The Eastern Caves', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#FF6B35',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 125, 'A searing heat fills the air...', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(15);

    // Fire elemental sprite on the altar
    this.bossSprite = this.add.image(320, 200, 'enemy_fire').setScale(5).setDepth(12);
    this.tweens.add({
      targets: this.bossSprite,
      y: 194,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    this.bossSprite.setTint(0xFF4500);

    // Boss name label
    this.add.text(320, 163, 'FIRE ELEMENTAL', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#FF4500',
      fontStyle: 'bold', backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(15);

    // Trigger fight when player approaches altar area
    const altarZone = this.add.zone(320, 230, 120, 80);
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
    this.showDialogue('Fire Elemental', null, [
      { text: 'FOOLISH MORTAL! You dare enter my domain? I shall reduce you to ash!' }
    ], 0, () => {
      this.isTalking = false;
      this.scene.launch('CombatScene', { enemy: 'fireElemental', questFlag: 'fireDefeated', questAdvance: 'air', questItem: 'fireGem' });
      this.scene.pause();
    });
  }

  showDefeatedState() {
    this.add.text(320, 100, 'The Eastern Caves', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#D4A574',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15);

    this.add.text(320, 125, 'The Fire Elemental has been vanquished.\nA residual warmth lingers in the air.', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }, align: 'center'
    }).setOrigin(0.5).setDepth(15);

    // Dimmed elemental
    const ghost = this.add.image(320, 200, 'enemy_fire').setScale(3).setDepth(12);
    ghost.setTint(0x555555);
    ghost.setAlpha(0.4);

    // Fire gem on altar if player doesn't have it
    if (!playerState.hasItem('fireGem')) {
      const gem = this.add.text(320, 240, '◆', {
        fontFamily: 'Courier New', fontSize: '24px', color: '#FF4500'
      }).setOrigin(0.5).setDepth(13).setInteractive({ useHandCursor: true });

      this.tweens.add({ targets: gem, y: 234, duration: 800, yoyo: true, repeat: -1 });

      this.add.text(320, 260, 'Fire Gem [Click to take]', {
        fontFamily: 'Courier New', fontSize: '9px', color: '#FF6B35',
        backgroundColor: '#1a0a2e80', padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(13);

      gem.on('pointerdown', () => {
        playerState.addItem('fireGem', ITEMS.fireGem);
        gem.destroy();
        this.add.text(320, 250, 'Fire Gem obtained!', {
          fontFamily: 'Courier New', fontSize: '12px', color: '#FF4500',
          stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5).setDepth(15);
      });
    }
  }

  // Called when CombatScene resumes this scene
  resume() {
    if (playerState.flags.fireDefeated && this.bossSprite) {
      this.bossSprite.destroy();
      this.bossSprite = null;
      this.encounterTriggered = true;

      // Give fire gem
      if (!playerState.hasItem('fireGem')) {
        playerState.addItem('fireGem', ITEMS.fireGem);
      }

      // Victory message
      const msg = this.add.text(320, 165, '⚡ Fire Elemental Defeated! ⚡\nFire Gem obtained! Return to Abdulla at the Inn.', {
        fontFamily: 'Courier New', fontSize: '12px', color: '#FF6B35',
        backgroundColor: '#1a0a2e', padding: { x: 10, y: 8 },
        align: 'center', stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5).setDepth(20);

      this.tweens.add({ targets: msg, alpha: 0.7, duration: 1000, yoyo: true, repeat: 3 });
    }
  }
}
