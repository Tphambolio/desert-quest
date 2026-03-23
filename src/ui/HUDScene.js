import Phaser from 'phaser';
import { playerState } from '../player/PlayerState.js';
import { PALETTE } from '../data/gameData.js';

export class HUDScene extends Phaser.Scene {
  constructor() {
    super('HUDScene');
  }

  create() {
    // Top bar background
    this.add.rectangle(320, 12, 640, 24, PALETTE.ui.panel, 0.85).setDepth(200);
    this.add.rectangle(320, 12, 640, 24).setStrokeStyle(1, PALETTE.ui.border).setDepth(200);

    // HP bar
    this.add.text(8, 5, 'HP', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#E74C3C'
    }).setDepth(201);
    this.hpBg = this.add.rectangle(70, 12, 80, 10, 0x333333).setDepth(201);
    this.hpBar = this.add.rectangle(70, 12, 80, 10, PALETTE.ui.health).setDepth(201);
    this.hpText = this.add.text(70, 12, '', {
      fontFamily: 'Courier New', fontSize: '8px', color: '#FFFFFF'
    }).setOrigin(0.5).setDepth(202);

    // MP bar
    this.add.text(120, 5, 'MP', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#3498DB'
    }).setDepth(201);
    this.mpBg = this.add.rectangle(180, 12, 80, 10, 0x333333).setDepth(201);
    this.mpBar = this.add.rectangle(180, 12, 80, 10, PALETTE.ui.mana).setDepth(201);
    this.mpText = this.add.text(180, 12, '', {
      fontFamily: 'Courier New', fontSize: '8px', color: '#FFFFFF'
    }).setOrigin(0.5).setDepth(202);

    // Stamina bar
    this.add.text(230, 5, 'ST', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#2ECC71'
    }).setDepth(201);
    this.stBg = this.add.rectangle(290, 12, 80, 10, 0x333333).setDepth(201);
    this.stBar = this.add.rectangle(290, 12, 80, 10, PALETTE.ui.stamina).setDepth(201);

    // Gold
    this.goldText = this.add.text(370, 5, '', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#F4D03F'
    }).setDepth(201);

    // Day/time
    this.timeText = this.add.text(480, 5, '', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#D4A574'
    }).setDepth(201);

    // Level
    this.levelText = this.add.text(600, 5, '', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#FAE5A0'
    }).setDepth(201);

    // Inventory toggle
    this.invOpen = false;
    const invBtn = this.add.text(635, 12, 'I', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#F4D03F',
      backgroundColor: '#4A2400', padding: { x: 3, y: 1 }
    }).setOrigin(1, 0.5).setDepth(201).setInteractive({ useHandCursor: true });

    invBtn.on('pointerdown', () => this.toggleInventory());
    this.input.keyboard.on('keydown-I', () => this.toggleInventory());

    this.invContainer = null;

    // Update loop
    this.time.addEvent({
      delay: 200,
      callback: () => this.updateHUD(),
      loop: true
    });

    this.updateHUD();
  }

  updateHUD() {
    const p = playerState;

    // HP
    const hpPct = p.hp / p.maxHp;
    this.hpBar.setScale(hpPct, 1);
    this.hpText.setText(`${p.hp}/${p.maxHp}`);

    // MP
    const mpPct = p.mp / p.maxMp;
    this.mpBar.setScale(mpPct, 1);
    this.mpText.setText(`${p.mp}/${p.maxMp}`);

    // Stamina
    const stPct = p.stamina / p.maxStamina;
    this.stBar.setScale(stPct, 1);

    // Gold
    this.goldText.setText(`${p.gold}g`);

    // Time
    this.timeText.setText(`Day ${p.dayNumber} - ${p.timeOfDay}`);

    // Level
    this.levelText.setText(`Lv${p.level}`);
  }

  toggleInventory() {
    if (this.invOpen) {
      if (this.invContainer) this.invContainer.destroy();
      this.invContainer = null;
      this.invOpen = false;
      return;
    }

    this.invOpen = true;
    const container = this.add.container(0, 0).setDepth(300);

    const panel = this.add.rectangle(520, 205, 220, 330, PALETTE.ui.panel, 0.95);
    panel.setStrokeStyle(2, PALETTE.ui.border);
    container.add(panel);

    container.add(this.add.text(520, 60, 'Inventory', {
      fontFamily: 'Courier New', fontSize: '14px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5));

    if (playerState.inventory.length === 0) {
      container.add(this.add.text(520, 120, '(empty)', {
        fontFamily: 'Courier New', fontSize: '11px', color: '#7F8C8D'
      }).setOrigin(0.5));
    } else {
      playerState.inventory.forEach((item, i) => {
        const qty = item.quantity > 1 ? ` x${item.quantity}` : '';
        const text = this.add.text(425, 85 + i * 20, `${item.name}${qty}`, {
          fontFamily: 'Courier New', fontSize: '10px', color: '#D4A574'
        });

        if (item.type === 'consumable') {
          text.setInteractive({ useHandCursor: true });
          text.on('pointerover', () => text.setColor('#2ECC71'));
          text.on('pointerout', () => text.setColor('#D4A574'));
          text.on('pointerdown', () => {
            playerState.useItem(item.key);
            this.toggleInventory();
            this.toggleInventory(); // refresh
          });
        }
        container.add(text);
      });
    }

    // Stats
    const p = playerState;
    const statsY = 240;
    container.add(this.add.text(425, statsY, `STR: ${p.stats.strength}`, {
      fontFamily: 'Courier New', fontSize: '9px', color: '#FAE5A0'
    }));
    container.add(this.add.text(525, statsY, `AGI: ${p.stats.agility}`, {
      fontFamily: 'Courier New', fontSize: '9px', color: '#FAE5A0'
    }));
    container.add(this.add.text(425, statsY + 14, `MAG: ${p.stats.magic}`, {
      fontFamily: 'Courier New', fontSize: '9px', color: '#FAE5A0'
    }));
    container.add(this.add.text(525, statsY + 14, `VIT: ${p.stats.vitality}`, {
      fontFamily: 'Courier New', fontSize: '9px', color: '#FAE5A0'
    }));
    container.add(this.add.text(425, statsY + 28, `XP: ${p.xp}/${p.xpToNext}`, {
      fontFamily: 'Courier New', fontSize: '9px', color: '#FAE5A0'
    }));

    // Quest status
    const questLabels = {
      none: 'Speak with Abdulla at the Inn',
      fire: 'Defeat the Fire Elemental (Eastern Caves)',
      air: 'Defeat the Air Elemental (Wind Cliffs)',
      water: 'Defeat the Water Elemental (Oasis Springs)',
      earth: 'Defeat the Earth Elemental (Earth Depths)',
      final: 'Return to Abdulla at the Inn!'
    };
    const questState = playerState.quests.mainQuest;
    const questLabel = questLabels[questState] || questState;
    container.add(this.add.text(425, statsY + 46, 'Quest:', {
      fontFamily: 'Courier New', fontSize: '9px', color: '#F4D03F', fontStyle: 'bold'
    }));
    container.add(this.add.text(425, statsY + 58, questLabel, {
      fontFamily: 'Courier New', fontSize: '9px', color: '#FAE5A0',
      wordWrap: { width: 185 }
    }));

    // Close
    const closeBtn = this.add.text(520, 340, '[Close]', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#E74C3C'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => this.toggleInventory());
    container.add(closeBtn);

    this.invContainer = container;
  }
}
