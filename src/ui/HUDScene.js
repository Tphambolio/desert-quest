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

    // Quest objective row (second bar)
    this.add.rectangle(320, 33, 640, 18, 0x0d0820, 0.82).setDepth(200);
    this.questObjectiveText = this.add.text(8, 27, '', {
      fontFamily: 'Courier New', fontSize: '9px', color: '#FAD87A'
    }).setDepth(201);
    this._lastQuest = null;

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
    this.input.keyboard.on('keydown-M', () => this.toggleMap());

    this.invContainer = null;
    this.mapContainer = null;
    this.mapOpen = false;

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

    // Quest objective row — smart ward hints
    const q = p.quests.mainQuest;
    let objText = '';
    if (q === 'none')  objText = '▶ Objective: Speak with Abdulla al-Rashid at the Inn  [M = map]';
    else if (q === 'fire')  objText = p.hasItem('fireWard')
      ? '▶ Objective: Defeat the Fire Elemental — Eastern Caves  [M = map]'
      : '▶ Objective: Talk to Abdulla at the Inn for supplies, then seek the Fire Elemental  [M = map]';
    else if (q === 'air')   objText = p.hasItem('airWard')
      ? '▶ Objective: Defeat the Air Elemental — Wind Cliffs  [M = map]'
      : '▶ Objective: Return to Abdulla at the Inn for the Air Ward, then Wind Cliffs  [M = map]';
    else if (q === 'water') objText = p.hasItem('waterWard')
      ? '▶ Objective: Defeat the Water Elemental — Oasis Springs  [M = map]'
      : '▶ Objective: Return to Abdulla at the Inn for the Water Ward, then Oasis Springs  [M = map]';
    else if (q === 'earth') objText = p.hasItem('earthWard')
      ? '▶ Objective: Defeat the Earth Elemental — Earth Depths (through Caves)  [M = map]'
      : '▶ Objective: Return to Abdulla at the Inn for the Earth Ward, then Earth Depths  [M = map]';
    else if (q === 'final') objText = '▶ Objective: Return to Abdulla al-Rashid at the Inn — Victory awaits!';
    if (q !== this._lastQuest) {
      this._lastQuest = q;
      this.questObjectiveText.setText(objText);
      // Flash the row on quest change
      this.tweens.add({
        targets: this.questObjectiveText,
        alpha: 0.2, duration: 180, yoyo: true, repeat: 4
      });
    } else {
      this.questObjectiveText.setText(objText);
    }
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
        const isEquipped = (playerState.equipped.weapon === item.key || playerState.equipped.armor === item.key);
        const eqTag = isEquipped ? ' [E]' : '';
        const color = isEquipped ? '#2ECC71' : (item.type === 'consumable' ? '#D4A574' : '#AAB4C0');
        const text = this.add.text(425, 85 + i * 18, `${item.name}${qty}${eqTag}`, {
          fontFamily: 'Courier New', fontSize: '10px', color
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

  toggleMap() {
    if (this.mapOpen) {
      if (this.mapContainer) this.mapContainer.destroy();
      this.mapContainer = null;
      this.mapOpen = false;
      return;
    }
    this.mapOpen = true;
    const c = this.add.container(0, 0).setDepth(400);
    this.mapContainer = c;

    // Panel
    const panel = this.add.rectangle(320, 210, 500, 320, 0x050212, 0.97);
    panel.setStrokeStyle(2, 0xD4A574);
    c.add(panel);

    c.add(this.add.text(320, 68, '  SANDS OF SHAPEERA — REGION MAP  ', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5));

    const q = playerState.quests.mainQuest;
    const flags = playerState.flags;

    // Detect current scene for "you are here" marker
    const activeScenes = this.scene.manager.getScenes(true);
    const gameScene = activeScenes.find(s => s.scene.key !== 'HUDScene' && s.scene.key !== 'CombatScene');
    const currentKey = gameScene ? gameScene.scene.key : null;
    const sceneToNode = {
      BazaarScene: 'Bazaar', PlazaScene: 'Plaza', InnScene: 'Inn',
      AlleyScene: 'Alley', CityGateScene: 'City Gate', WindCliffScene: 'Wind Cliffs',
      DesertScene: 'Desert', WaterScene: 'Oasis Springs',
      CaveScene: 'Eastern Caves', EarthScene: 'Earth Depths'
    };
    const hereLabel = sceneToNode[currentKey] || null;

    // Node definitions: [label, x, y, status]
    // status: 'done' | 'active' | 'locked' | 'city'
    const nodes = [
      { label: 'Bazaar',        x: 320, y: 100, type: 'city' },
      { label: 'Plaza',         x: 200, y: 120, type: 'city' },
      { label: 'Inn',           x: 200, y: 150, type: 'city' },
      { label: 'Alley',         x: 320, y: 130, type: 'city' },
      { label: 'City Gate',     x: 320, y: 165, type: 'city' },
      { label: 'Wind Cliffs',   x: 450, y: 145,
        type: flags.airDefeated ? 'done' : (q === 'air' ? 'active' : 'locked') },
      { label: 'Desert',        x: 320, y: 205, type: 'city' },
      { label: 'Oasis Springs', x: 175, y: 235,
        type: flags.waterDefeated ? 'done' : (q === 'water' ? 'active' : 'locked') },
      { label: 'Eastern Caves', x: 450, y: 235,
        type: flags.fireDefeated ? 'done' : (q === 'fire' ? 'active' : 'locked') },
      { label: 'Earth Depths',  x: 450, y: 280,
        type: flags.earthDefeated ? 'done' : (q === 'earth' ? 'active' : 'locked') },
    ];

    // Connections (pairs of node labels)
    const edges = [
      ['Bazaar','Alley'], ['Plaza','Alley'], ['Inn','Alley'],
      ['Alley','City Gate'], ['Plaza','City Gate'],
      ['City Gate','Wind Cliffs'], ['City Gate','Desert'],
      ['Desert','Oasis Springs'], ['Desert','Eastern Caves'],
      ['Eastern Caves','Earth Depths']
    ];

    const nodeMap = {};
    nodes.forEach(n => { nodeMap[n.label] = n; });

    // Draw edges
    edges.forEach(([a, b]) => {
      const na = nodeMap[a], nb = nodeMap[b];
      if (!na || !nb) return;
      const line = this.add.line(0, 0, na.x, na.y, nb.x, nb.y, 0x444455, 0.7);
      line.setLineWidth(1);
      c.add(line);
    });

    // Draw nodes
    nodes.forEach(n => {
      const textColors = { city: '#D4A574', active: '#F4D03F', done: '#2ECC71', locked: '#666666' };
      const isHere = n.label === hereLabel;
      const prefix = isHere ? '◉ ' : (n.type === 'active' ? '★ ' : (n.type === 'done' ? '✓ ' : ''));
      const color = isHere ? '#FFFFFF' : textColors[n.type];
      const dotChar = isHere ? '◉' : '●';
      const dotSize = isHere ? '14px' : '10px';

      const dot = this.add.text(n.x, n.y, dotChar, {
        fontFamily: 'Courier New', fontSize: dotSize, color
      }).setOrigin(0.5);
      const lbl = this.add.text(n.x, n.y + 10, (isHere ? '◀ ' : prefix) + n.label + (isHere ? ' ◀' : ''), {
        fontFamily: 'Courier New', fontSize: '8px', color,
        stroke: '#000000', strokeThickness: 2
      }).setOrigin(0.5, 0);
      c.add(dot);
      c.add(lbl);
    });

    // Legend
    const legY = 315;
    [
      { color: '#F4D03F', text: '★ Current objective' },
      { color: '#2ECC71', text: '✓ Cleared' },
      { color: '#D4A574', text: '◉ City area' },
      { color: '#666666', text: '◉ Not yet available' }
    ].forEach((item, i) => {
      c.add(this.add.text(105 + i * 120, legY, item.text, {
        fontFamily: 'Courier New', fontSize: '8px', color: item.color
      }).setOrigin(0.5));
    });

    // Close
    const closeBtn = this.add.text(320, 340, '[Close Map — M]', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#E74C3C',
      padding: { x: 8, y: 4 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => this.toggleMap());
    c.add(closeBtn);
  }
}
