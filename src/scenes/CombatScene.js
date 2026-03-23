import Phaser from 'phaser';
import { ENEMIES, ITEMS, PALETTE } from '../data/gameData.js';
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

    // Ward items that reduce damage from matching elemental bosses
    this.wardMap = {
      fireElemental: 'fireWard',
      airElemental: 'airWard',
      waterElemental: 'waterWard',
      earthElemental: 'earthWard'
    };
  }

  create() {
    const enemyData = { ...ENEMIES[this.enemyKey] };
    this.enemy = { ...enemyData, hp: enemyData.maxHp };
    this.playerTurn = true;
    this.combatOver = false;
    this.combatLog = [];
    this.itemMenuOpen = false;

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

  getSpecialLabel() {
    if (playerState.className === 'fighter') return 'Power Strike';
    if (playerState.className === 'thief') return 'Sneak Atk';
    return 'Flame Dart';
  }

  createActions() {
    const actions = [
      { label: 'Attack', action: () => this.doAttack() },
      { label: 'Defend', action: () => this.doDefend() },
      { label: this.getSpecialLabel(), action: () => this.doSpecial() },
      { label: 'Flee', action: () => this.doFlee() },
      { label: 'Items', action: () => this.openItemMenu() }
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

  openItemMenu() {
    if (this.itemMenuOpen) return;

    const consumables = playerState.inventory.filter(i => i.type === 'consumable');

    if (consumables.length === 0) {
      this.setLog('No usable items!');
      return;
    }

    this.itemMenuOpen = true;

    const menuContainer = this.add.container(0, 0).setDepth(90);
    const panel = this.add.rectangle(320, 290, 340, consumables.length * 26 + 60, 0x1a0a2e, 0.96);
    panel.setStrokeStyle(1, 0xD4A574);
    menuContainer.add(panel);

    const topY = 290 - (consumables.length * 26 + 60) / 2;

    menuContainer.add(this.add.text(320, topY + 10, 'Use Item', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5));

    consumables.forEach((item, i) => {
      const y = topY + 32 + i * 26;
      const effectHint = item.effect
        ? (item.effect.hp ? `+${item.effect.hp} HP` : item.effect.mp ? `+${item.effect.mp} MP` : '')
        : '';
      const qty = item.quantity > 1 ? ` x${item.quantity}` : '';
      const label = `${item.name}${qty}  ${effectHint}`;

      const btn = this.add.text(320, y, label, {
        fontFamily: 'Courier New', fontSize: '11px', color: '#D4A574',
        backgroundColor: '#2a1000', padding: { x: 8, y: 3 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });

      btn.on('pointerover', () => btn.setColor('#F4D03F'));
      btn.on('pointerout', () => btn.setColor('#D4A574'));
      btn.on('pointerdown', () => {
        menuContainer.destroy();
        this.itemMenuOpen = false;
        this.useItem(item.key);
      });

      menuContainer.add(btn);
    });

    const closeY = topY + 36 + consumables.length * 26;
    const closeBtn = this.add.text(320, closeY, '[ Cancel ]', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#888888',
      padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      menuContainer.destroy();
      this.itemMenuOpen = false;
    });
    menuContainer.add(closeBtn);

    this.itemMenuContainer = menuContainer;
  }

  useItem(itemKey) {
    const item = playerState.inventory.find(i => i.key === itemKey);
    if (!item) return;

    this.playerTurn = false;
    const effect = playerState.useItem(itemKey);

    if (effect) {
      const parts = [];
      if (effect.hp) parts.push(`+${effect.hp} HP`);
      if (effect.mp) parts.push(`+${effect.mp} MP`);
      this.setLog(`You use ${item.name}. ${parts.join(', ')}!`);
    } else {
      this.setLog(`Used ${item.name}.`);
    }

    this.updateBars();
    this.time.delayedCall(600, () => this.enemyTurn());
  }

  doAttack() {
    this.playerTurn = false;
    const skill = playerState.skills.sword || 10;
    const str = playerState.stats.strength;
    const weaponBonus = playerState.getAttackBonus();
    const hitChance = 0.6 + skill / 200;
    const hit = Math.random() < hitChance;

    if (hit) {
      const baseDmg = Math.floor(str / 3 + skill / 10 + weaponBonus / 2 + Math.random() * 5);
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

  doSpecial() {
    const cls = playerState.className;

    if (cls === 'fighter') {
      // Power Strike: guaranteed hit, costs 5 stamina, uses STR
      if (playerState.stamina < 5) {
        this.setLog('Not enough stamina for Power Strike!');
        return;
      }
      this.playerTurn = false;
      playerState.stamina = Math.max(0, playerState.stamina - 5);
      const str = playerState.stats.strength;
      const baseDmg = Math.floor(str * 0.9 + Math.random() * 6 + 4);
      const dmg = Math.max(1, baseDmg - Math.floor(this.enemy.defense / 3));
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      this.setLog(`POWER STRIKE! You smash ${this.enemy.name} for ${dmg} damage!`);
      this.shakeSprite(this.enemySprite);
      this.cameras.main.shake(150, 0.008);

    } else if (cls === 'thief') {
      // Sneak Attack: AGI-based, high crit chance, no cost
      this.playerTurn = false;
      const agi = playerState.stats.agility;
      const critChance = 0.45 + agi / 180;
      const isCrit = Math.random() < critChance;
      const baseDmg = Math.floor(agi / 4 + Math.random() * 6 + 3);
      const dmg = Math.max(1, (isCrit ? baseDmg * 2 : baseDmg) - Math.floor(this.enemy.defense / 4));
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (isCrit) {
        this.setLog(`CRITICAL Sneak Attack! ${dmg} damage! Enemy reels!`);
        this.flashSprite(this.enemySprite, 0xFFFF00);
      } else {
        this.setLog(`Sneak Attack hits for ${dmg} damage!`);
        this.shakeSprite(this.enemySprite);
      }
      playerState.practiceSkill('stealth');

    } else {
      // Mage: Flame Dart, costs 5 MP, scales with magic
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
      playerState.practiceSkill('flameDart');
    }

    this.updateBars();
    if (this.enemy.hp <= 0) {
      this.victory();
    } else {
      this.time.delayedCall(800, () => this.enemyTurn());
    }
  }

  // Kept for backward compat (not called directly anymore)
  doMagic() {
    this.doSpecial();
  }

  doFlee() {
    if (this.enemy.boss) {
      this.setLog(`The ${this.enemy.name} will not let you flee!`);
      return;
    }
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

  enemyTurn() {
    if (this.combatOver) return;

    // Boss special attack chance (25%)
    if (this.enemy.boss && this.enemy.specialAttack && Math.random() < 0.25) {
      this.doBossSpecial();
      return;
    }

    const atkPower = this.enemy.attack;
    const defense = this.defending ? playerState.stats.agility / 2 + 10 : playerState.stats.agility / 4;
    const hitChance = 0.7 - defense / 200;
    const hit = Math.random() < hitChance;

    this.defending = false;

    if (hit) {
      const armorBonus = playerState.getDefenseBonus();
      let dmg = Math.max(1, Math.floor(atkPower + Math.random() * 4 - playerState.stats.vitality / 10 - armorBonus / 2));
      const ward = this.wardMap[this.enemyKey];
      if (ward && playerState.hasItem(ward)) {
        dmg = Math.max(1, Math.floor(dmg * 0.6));
        playerState.hp = Math.max(0, playerState.hp - dmg);
        const armorMsg = armorBonus > 0 ? ` [Armor -${Math.floor(armorBonus / 2)}]` : '';
        this.setLog(`The ${this.enemy.name} strikes you for ${dmg} damage! [Ward -40%]${armorMsg}`);
      } else {
        playerState.hp = Math.max(0, playerState.hp - dmg);
        const armorMsg = armorBonus > 0 ? ` [Armor -${Math.floor(armorBonus / 2)}]` : '';
        this.setLog(`The ${this.enemy.name} strikes you for ${dmg} damage!${armorMsg}`);
      }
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

  doBossSpecial() {
    const special = this.enemy.specialAttack;
    const vitMit = Math.floor(playerState.stats.vitality / 12);
    let dmg = Math.max(1, special.baseDamage + Math.floor(Math.random() * 8) - vitMit);
    const ward = this.wardMap[this.enemyKey];
    let wardMsg = '';
    if (ward && playerState.hasItem(ward)) {
      dmg = Math.max(1, Math.floor(dmg * 0.55));
      wardMsg = ' [Ward: -45%]';
    }
    playerState.hp = Math.max(0, playerState.hp - dmg);
    this.setLog(`${special.message} ${dmg} damage!${wardMsg}`);
    this.cameras.main.shake(250, 0.01);
    this.defending = false;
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

    // Track bounty kills for common enemies
    const BOUNTY_KEYS = ['scorpion', 'jackal', 'ghoul', 'brigand'];
    if (BOUNTY_KEYS.includes(this.enemyKey)) {
      if (!playerState.flags.bountyKills) playerState.flags.bountyKills = {};
      playerState.flags.bountyKills[this.enemyKey] =
        (playerState.flags.bountyKills[this.enemyKey] || 0) + 1;
    }

    // Random loot drops
    const lootMsg = this.rollLoot();

    let msg = `Victory! +${xpGain} XP, +${goldGain} gold.`;
    if (lootMsg) msg += ` ${lootMsg}`;
    if (levels.length > 0) msg += ` LEVEL UP to ${playerState.level}!`;
    this.setLog(msg);

    this.updateBars();

    if (levels.length > 0) {
      this.time.delayedCall(400, () => this.showLevelUpOverlay(playerState.level));
    }

    if (this.questAdvance) {
      this.time.delayedCall(600, () => this.showQuestBanner(this.questAdvance));
    }

    const delay = this.questAdvance ? 4500 : (levels.length > 0 ? 3500 : 2000);
    this.time.delayedCall(delay, () => this.endCombat());
  }

  rollLoot() {
    const roll = Math.random();
    if (this.enemy.boss) {
      // Boss always drops a healing potion
      playerState.addItem('healingPotion', ITEMS.healingPotion);
      return 'Found: Healing Potion!';
    } else if (roll < 0.15) {
      playerState.addItem('healingPotion', ITEMS.healingPotion);
      return 'Found: Healing Potion!';
    } else if (roll < 0.22) {
      const bonus = 5 + Math.floor(Math.random() * 10);
      playerState.gold += bonus;
      return `Found: ${bonus} gold!`;
    }
    return null;
  }

  showQuestBanner(questState) {
    const questNames = {
      air: 'Seek the Air Elemental — Wind Cliffs',
      water: 'Seek the Water Elemental — Oasis Springs',
      earth: 'Seek the Earth Elemental — Earth Depths',
      final: 'Return to Abdulla at the Inn!'
    };
    const label = questNames[questState] || 'Quest Updated!';

    const banner = this.add.rectangle(320, 200, 540, 70, 0x1a0a2e, 0.96)
      .setStrokeStyle(2, 0xF4D03F).setDepth(90).setAlpha(0);

    const titleText = this.add.text(320, 183, '★  QUEST UPDATED  ★', {
      fontFamily: 'Courier New', fontSize: '15px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(91).setAlpha(0);

    const labelText = this.add.text(320, 207, label, {
      fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0'
    }).setOrigin(0.5).setDepth(91).setAlpha(0);

    this.tweens.add({
      targets: [banner, titleText, labelText],
      alpha: 1, duration: 400, ease: 'Power2'
    });

    this.time.delayedCall(3000, () => {
      this.tweens.add({
        targets: [banner, titleText, labelText],
        alpha: 0, duration: 500,
        onComplete: () => { banner.destroy(); titleText.destroy(); labelText.destroy(); }
      });
    });
  }

  showLevelUpOverlay(newLevel) {
    const panel = this.add.rectangle(320, 200, 300, 100, 0x1a0a2e, 0.97)
      .setStrokeStyle(2, 0xF4D03F).setDepth(55);

    const lvText = this.add.text(320, 168, '⭐  LEVEL UP!  ⭐', {
      fontFamily: 'Courier New', fontSize: '20px', color: '#F4D03F',
      fontStyle: 'bold', stroke: '#8B4513', strokeThickness: 3
    }).setOrigin(0.5).setDepth(56).setAlpha(0);

    const line1 = this.add.text(320, 194, `Level ${newLevel}  ·  HP +5  ·  MP +3  ·  ST +5`, {
      fontFamily: 'Courier New', fontSize: '11px', color: '#2ECC71'
    }).setOrigin(0.5).setDepth(56).setAlpha(0);

    const line2 = this.add.text(320, 212, playerState.levelUpBonusText, {
      fontFamily: 'Courier New', fontSize: '11px', color: '#88CCFF'
    }).setOrigin(0.5).setDepth(56).setAlpha(0);

    const restoreText = this.add.text(320, 230, 'HP & MP Fully Restored!', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#FAE5A0'
    }).setOrigin(0.5).setDepth(56).setAlpha(0);

    // Gold screen flash
    const flash = this.add.rectangle(320, 200, 640, 400, 0xFFD700, 0).setDepth(54);
    this.tweens.add({
      targets: flash, alpha: 0.18, duration: 120, yoyo: true, repeat: 1,
      onComplete: () => flash.destroy()
    });

    this.tweens.add({
      targets: [panel, lvText, line1, line2, restoreText],
      alpha: 1, duration: 350, ease: 'Power2'
    });

    this.time.delayedCall(2400, () => {
      this.tweens.add({
        targets: [panel, lvText, line1, line2, restoreText],
        alpha: 0, duration: 400,
        onComplete: () => {
          panel.destroy(); lvText.destroy();
          line1.destroy(); line2.destroy(); restoreText.destroy();
        }
      });
    });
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
