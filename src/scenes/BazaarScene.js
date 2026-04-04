import { SceneBase } from '../engine/SceneBase.js';
import { NPCS, ITEMS, PALETTE } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class BazaarScene extends SceneBase {
  constructor() {
    super('BazaarScene');
  }

  create() {
    this.initScene('bg_bazaar',
      [
        { x: 320, y: 395, width: 200, height: 20, direction: 'down', scene: 'AlleyScene', spawnX: 320, spawnY: 160, label: '↓ Alley' },
        { x: 320, y: 80, width: 200, height: 20, direction: 'up', scene: 'PlazaScene', spawnX: 320, spawnY: 300, label: '↑ Plaza' }
      ],
      [
        {
          x: 300, y: 260, sprite: 'npc_merchant',
          name: NPCS.merchant.name,
          portrait: NPCS.merchant.portrait,
          dialogues: NPCS.merchant.dialogues,
          onDialogueEnd: () => this.openShop()
        }
      ]
    );

    this.shopOpen = false;

    // Shop hint
    this.add.text(300, 230, 'Click merchant to shop', {
      fontFamily: 'Courier New', fontSize: '9px', color: '#F4D03F',
      backgroundColor: '#1a0a2e80', padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(11);
  }

  openShop() {
    if (this.shopOpen) return;
    this.shopOpen = true;
    this.isTalking = true;
    this.renderShop();
  }

  renderShop() {
    if (this.shopContainer) this.shopContainer.destroy();
    const container = this.add.container(0, 0).setDepth(100);
    this.shopContainer = container;

    // Panel — taller to fit more items
    const panel = this.add.rectangle(320, 210, 440, 340, PALETTE.ui.panel, 0.95);
    panel.setStrokeStyle(2, PALETTE.ui.border);
    container.add(panel);

    container.add(this.add.text(320, 52, "Tarik's Wares", {
      fontFamily: 'Courier New', fontSize: '18px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5));

    const goldText = this.add.text(320, 74, `Your gold: ${playerState.gold}g`, {
      fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0'
    }).setOrigin(0.5);
    container.add(goldText);

    // Equipped info line
    const eqWeapon = playerState.equipped.weapon
      ? (ITEMS[playerState.equipped.weapon] || {}).name || playerState.equipped.weapon
      : 'none';
    const eqArmor = playerState.equipped.armor
      ? (ITEMS[playerState.equipped.armor] || {}).name || playerState.equipped.armor
      : 'none';
    container.add(this.add.text(320, 90, `Equipped — Weapon: ${eqWeapon}  |  Armor: ${eqArmor}`, {
      fontFamily: 'Courier New', fontSize: '9px', color: '#88BBFF'
    }).setOrigin(0.5));

    const shop = NPCS.merchant.shop;

    Object.entries(shop).forEach(([key, item], i) => {
      const y = 116 + i * 28;
      const isEquipped = (playerState.equipped.weapon === key || playerState.equipped.armor === key);
      const desc = item.description ? `  ${item.description}` : '';
      const eqTag = isEquipped ? ' [E]' : '';
      const label = `${item.name}${desc}${eqTag}`;
      const priceLabel = `${item.price}g`;

      const btn = this.add.text(200, y, label, {
        fontFamily: 'Courier New', fontSize: '11px',
        color: isEquipped ? '#2ECC71' : '#D4A574',
        padding: { x: 6, y: 3 }
      }).setInteractive({ useHandCursor: true });

      const priceText = this.add.text(440, y, priceLabel, {
        fontFamily: 'Courier New', fontSize: '11px', color: '#F4D03F',
        padding: { x: 4, y: 3 }
      }).setOrigin(1, 0);

      btn.on('pointerover', () => { if (!isEquipped) btn.setColor('#F4D03F'); });
      btn.on('pointerout', () => { if (!isEquipped) btn.setColor('#D4A574'); });
      btn.on('pointerdown', () => {
        if (playerState.gold >= item.price) {
          playerState.gold -= item.price;
          const itemData = ITEMS[key] || item;
          playerState.addItem(key, itemData);
          // Auto-equip weapons and armor
          if (item.type === 'weapon' || item.type === 'armor') {
            playerState.equipItem(key);
          }
          goldText.setText(`Your gold: ${playerState.gold}g`);
          btn.setColor('#2ECC71');
          this.time.delayedCall(150, () => this.renderShop());
        } else {
          btn.setColor('#E74C3C');
          this.time.delayedCall(300, () => btn.setColor(isEquipped ? '#2ECC71' : '#D4A574'));
        }
      });

      container.add(btn);
      container.add(priceText);
    });

    // Close button
    const closeBtn = this.add.text(320, 365, '[ Close Shop ]', {
      fontFamily: 'Courier New', fontSize: '14px', color: '#E74C3C',
      padding: { x: 10, y: 4 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      container.destroy();
      this.shopContainer = null;
      this.shopOpen = false;
      this.isTalking = false;
    });
    container.add(closeBtn);
  }
}
