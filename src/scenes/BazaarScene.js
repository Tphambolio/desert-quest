import { SceneBase } from '../engine/SceneBase.js';
import { NPCS, ITEMS } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';
import { PALETTE } from '../data/gameData.js';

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
          dialogues: NPCS.merchant.dialogues
        }
      ]
    );

    // Shop interaction on merchant
    const shopZone = this.add.zone(300, 260, 60, 60);
    this.physics.add.existing(shopZone, true);
    this.physics.add.overlap(this.player, shopZone, () => {
      if (!this.isTalking && !this.shopOpen && Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey('B'))) {
        this.openShop();
      }
    });

    this.shopOpen = false;

    // Shop hint
    this.add.text(300, 230, 'Press B to browse wares', {
      fontFamily: 'Courier New', fontSize: '9px', color: '#F4D03F',
      backgroundColor: '#1a0a2e80', padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(11);
  }

  openShop() {
    this.shopOpen = true;
    this.isTalking = true;

    const container = this.add.container(0, 0).setDepth(100);

    // Panel
    const panel = this.add.rectangle(320, 200, 400, 300, PALETTE.ui.panel, 0.95);
    panel.setStrokeStyle(2, PALETTE.ui.border);
    container.add(panel);

    container.add(this.add.text(320, 70, "Tarik's Wares", {
      fontFamily: 'Courier New', fontSize: '18px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5));

    container.add(this.add.text(320, 90, `Your gold: ${playerState.gold}`, {
      fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0'
    }).setOrigin(0.5));

    const shop = NPCS.merchant.shop;
    let goldText;

    Object.entries(shop).forEach(([key, item], i) => {
      const y = 120 + i * 32;
      const text = `${item.name.padEnd(20)} ${item.price}g`;
      const btn = this.add.text(320, y, text, {
        fontFamily: 'Courier New', fontSize: '13px', color: '#D4A574',
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });

      btn.on('pointerover', () => btn.setColor('#F4D03F'));
      btn.on('pointerout', () => btn.setColor('#D4A574'));
      btn.on('pointerdown', () => {
        if (playerState.gold >= item.price) {
          playerState.gold -= item.price;
          playerState.addItem(key, ITEMS[key] || item);
          if (goldText) goldText.setText(`Your gold: ${playerState.gold}`);
          // Flash feedback
          btn.setColor('#2ECC71');
          this.time.delayedCall(200, () => btn.setColor('#D4A574'));
        } else {
          btn.setColor('#E74C3C');
          this.time.delayedCall(300, () => btn.setColor('#D4A574'));
        }
      });

      container.add(btn);
    });

    goldText = container.list.find(t => t.text && t.text.startsWith('Your gold'));

    // Close button
    const closeBtn = this.add.text(320, 330, '[ Close Shop ]', {
      fontFamily: 'Courier New', fontSize: '14px', color: '#E74C3C',
      padding: { x: 10, y: 4 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      container.destroy();
      this.shopOpen = false;
      this.isTalking = false;
    });
    container.add(closeBtn);
  }
}
