import Phaser from 'phaser';
import { ENEMIES, PALETTE } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class CombatScene extends Phaser.Scene {
  constructor() {
    super('CombatScene');
  }

  init(data) {
    this.enemyKey = data.enemy || 'scorpion';
    this.questFlag = data.questFlag || null;
    this.questAdvance = data.questAdvance || null;
    this.questItem = data.questItem || null;
  }

  create() {
    const enemyData = { ...ENEMIES[this.enemyKey] };
    this.enemy = { ...enemyData, hp: enemyData.maxHp };
    this.playerTurn = true;
    this.combatOver = false;
    this.combatLog = [];

    // Dimmed background
    this.add.rectangle(320, 200, 640, 400, 0x000000, 0.7);

    // Combat frame
    this.add.rectangle(320, 200, 560, 350, PALETTE.ui.panel, 0.95)
      .setStrokeStyle(2, PALETTE.ui.border);

    // Title
    this.add.text(320, 40, '⚔ COMBAT ⚔', {
      fontFamily: 'Courier New', fontSize: '20px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5);

    // Enemy display
    this.add.text(420, 80, this.enemy.name, {
      fontFamily: 'Courier New', fontSize: '16px', color: '#E74C3C', fontStyle: 'bold'
    }).setOrigin(0.5);

    // Enemy sprite
    this.enemySprite = this.add.image(420, 140, this.enemy.spriteKey).setScale(4);

    // Enemy HP bar
    this.enemyHpBg = this.add.rectangle(420, 185, 150, 12, 0x333333);
    this.enemyHpBar = this.add.rectangle(420, 185, 150, 12, 0xE74C3C);
    this.enemyHpText = this.add.text(420, 185, `${this.enemy.hp}/${this.enemy.maxHp}`, {
      fontFamily: 'Courier New', fontSize: '10px', color: '#FFFFFF'
    }).setOrigin(0.5);

    // Player display
    this.add.text(180, 80, playerState.name, {
      fontFamily: 'Courier New', fontSize: '16px', color: '#3498DB', fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.image(180, 140, 'player').setScale(4);

    // Player HP bar
    this.add.rectangle(180, 185, 150, 12, 0x333333);
    this.playerHpBar = this.add.rectangle(180, 185, 150, 12, 0x2ECC71);
    this.playerHpText = this.add.text(180, 185, `${playerState.hp}/${playerState.maxHp}`, {
      fontFamily: 'Courier New', fontSize: '10px', color: '#FFFFFF'
    }).setOrigin(0.5);

    // Combat log
    this.logText = this.add.text(320, 220, 'A wild ' + this.enemy.name + ' appears!', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#FAE5A0',
      wordWrap: { width: 480 }, align: 'center'
    }).setOrigin(0.5, 0);

    // Action buttons
    this.createActions();
  }

  createActions() {
    const actions = [
      { label: 'Attack', action: () => this.doAttack() },
      { label: 'Defend', action: () => this.doDefend() },
      { label: 'Magic', action: () => this.doMagic() },
      { label: 'Flee', action: () => this.doFlee() },
      { label: 'Potion', action: () => this.usePotion() }
    ];

    this.actionButtons = [];
    actions.forEach((act, i) => {
      const x = 130 + i * 110;
      const btn = this.add.text(x, 340, act.label, {
        fontFamily: 'Courier New', fontSize: '13px', color: '#D4A574',
        backgroundColor: '#4A2400', padding: { x: 8, y: 6 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });

      btn.on('pointerover', () => { if (this.playerTurn && !this.combatOver) btn.setColor('#F4D03F'); });
      btn.on('pointerout', () => btn.setColor('#D4A574'));
      btn.on('pointerdown', () => {
        if (this.playerTurn && !this.combatOver) act.action();
      });
      this.actionButtons.push(btn);
    });
  }

  doAttack() {
    this.playerTurn = false;
    const skill = playerState.skills.sword || 10;
    const str = playerState.stats.strength;
    const hitChance = 0.6 + skill / 200;
    const hit = Math.random() < hitChance;

    if (hit) {
      const baseDmg = Math.floor(str / 3 + skill / 10 + Math.random() * 5);
      const dmg = Math.max(1, baseDmg - Math.floor(this.enemy.defense / 2));
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      this.setLog(`You strike the ${this.enemy.name} for ${dmg} damage!`);
      playerState.practiceSkill('sword');
      this.shakeSprite(this.enemySprite);
    } else {
      this.setLog('Your attack misses!');
    }

    this.updateBars();

    if (this.enemy.hp <= 0) {
      this.victory();
    } else {
      this.time.delayedCall(800, () => this.enemyTurn());
    }
  }

  doDefend() {
    this.playerTurn = false;
    this.defending = true;
    this.setLog('You brace yourself for the attack.');
    playerState.practiceSkill('dodge');
    this.time.delayedCall(600, () => this.enemyTurn());
  }

  doMagic() {
    if (playerState.mp < 5) {
      this.setLog('Not enough mana!');
      return;
    }
    this.playerTurn = false;
    playerState.mp -= 5;
    const magic = playerState.stats.magic;
    const dmg = Math.floor(magic / 2 + Math.random() * 8 + 5);
    this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
    this.setLog(`You cast Flame Dart for ${dmg} damage!`);
    this.flashSprite(this.enemySprite, 0xFF4500);
    this.updateBars();

    if (this.enemy.hp <= 0) {
      this.victory();
    } else {
      this.time.delayedCall(800, () => this.enemyTurn());
    }
  }

  doFlee() {
    this.playerTurn = false;
    const fleeChance = 0.4 + playerState.stats.agility / 100;
    if (Math.random() < fleeChance) {
      this.setLog('You flee from combat!');
      this.time.delayedCall(800, () => this.endCombat());
    } else {
      this.setLog('You failed to escape!');
      this.time.delayedCall(600, () => this.enemyTurn());
    }
  }

  usePotion() {
    if (playerState.hasItem('healingPotion')) {
      this.playerTurn = false;
      const effect = playerState.useItem('healingPotion');
      this.setLog(`You drink a healing potion. +${effect.hp} HP!`);
      this.updateBars();
      this.time.delayedCall(600, () => this.enemyTurn());
    } else {
      this.setLog('No healing potions!');
    }
  }

  enemyTurn() {
    if (this.combatOver) return;

    const atkPower = this.enemy.attack;
    const defense = this.defending ? playerState.stats.agility / 2 + 10 : playerState.stats.agility / 4;
    const hitChance = 0.7 - defense / 200;
    const hit = Math.random() < hitChance;

    this.defending = false;

    if (hit) {
      const dmg = Math.max(1, Math.floor(atkPower + Math.random() * 4 - playerState.stats.vitality / 10));
      playerState.hp = Math.max(0, playerState.hp - dmg);
      this.setLog(`The ${this.enemy.name} strikes you for ${dmg} damage!`);
    } else {
      this.setLog(`The ${this.enemy.name} attacks but misses!`);
    }

    this.updateBars();

    if (playerState.hp <= 0) {
      this.defeat();
    } else {
      this.playerTurn = true;
    }
  }

  victory() {
    this.combatOver = true;
    const xpGain = this.enemy.xpReward;
    const goldGain = this.enemy.goldReward;
    playerState.gold += goldGain;
    const levels = playerState.gainXp(xpGain);

    // Apply quest progression for boss fights
    if (this.questFlag) {
      playerState.flags[this.questFlag] = true;
    }
    if (this.questAdvance) {
      playerState.quests.mainQuest = this.questAdvance;
    }

    let msg = `Victory! +${xpGain} XP, +${goldGain} gold.`;
    if (levels.length > 0) msg += ` LEVEL UP to ${playerState.level}!`;
    this.setLog(msg);

    this.time.delayedCall(2000, () => this.endCombat());
  }

  defeat() {
    this.combatOver = true;
    this.setLog('You have been defeated... The desert claims another soul.');
    this.time.delayedCall(2500, () => {
      this.scene.stop();
      // Revive at inn with penalty
      playerState.hp = Math.floor(playerState.maxHp / 3);
      playerState.gold = Math.max(0, playerState.gold - 10);
      playerState.advanceTime();
      const caller = this.scene.manager.getScenes(false).find(s => s.scene.isPaused());
      if (caller) {
        this.scene.stop(caller.scene.key);
      }
      this.scene.start('InnScene');
    });
  }

  endCombat() {
    this.scene.stop();
    const paused = this.scene.manager.getScenes(false).find(s =>
      s.scene.isPaused() && s.scene.key !== 'HUDScene'
    );
    if (paused) {
      this.scene.resume(paused.scene.key);
    }
  }

  updateBars() {
    // Enemy HP
    const enemyPct = Math.max(0, this.enemy.hp / this.enemy.maxHp);
    this.enemyHpBar.setScale(enemyPct, 1);
    this.enemyHpText.setText(`${this.enemy.hp}/${this.enemy.maxHp}`);

    // Player HP
    const playerPct = Math.max(0, playerState.hp / playerState.maxHp);
    this.playerHpBar.setScale(playerPct, 1);
    this.playerHpText.setText(`${playerState.hp}/${playerState.maxHp}`);
  }

  setLog(msg) {
    this.combatLog.push(msg);
    if (this.combatLog.length > 3) this.combatLog.shift();
    this.logText.setText(this.combatLog.join('\n'));
  }

  shakeSprite(sprite) {
    this.tweens.add({
      targets: sprite, x: sprite.x + 5, duration: 50, yoyo: true, repeat: 3
    });
  }

  flashSprite(sprite, color) {
    sprite.setTint(color);
    this.time.delayedCall(300, () => sprite.clearTint());
  }
}
