import { SceneBase } from '../engine/SceneBase.js';
import { ITEMS } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class AlleyScene extends SceneBase {
  constructor() {
    super('AlleyScene');
  }

  create() {
    const alreadyMet = playerState.flags.met_malik;

    const classLine = {
      fighter: 'A warrior with purpose. That fire in your eyes — I recognize it. Wore it myself, once.',
      mage:    'You carry the scent of arcane study. Clever, to wield magic in a desert city.',
      thief:   'Light-footed. Alert eyes. You check every shadow before stepping. Good instincts.'
    }[playerState.className] || 'You seem capable enough.';

    const malikLines = alreadyMet
      ? [{ text: 'We have spoken already, friend. The road ahead is dangerous. Stay sharp.' }]
      : [
          { text: '...' },
          { text: classLine },
          { text: 'I have wandered this desert for thirty years. Seen things that would break most people.' },
          { text: 'An ancient evil stirs beneath the sands. You probably know this. Everyone learns, eventually.' },
          { text: 'Take something. Old wanderers accumulate things they no longer need.' }
        ];

    const malikNpc = {
      x: 190, y: 320,
      sprite: 'npc_seer',
      name: 'Malik the Shadow',
      portrait: 'seer',
      dialogues: { default: malikLines },
      onDialogueEnd: () => {
        if (!playerState.flags.met_malik) {
          playerState.flags.met_malik = true;
          if (playerState.className === 'mage') {
            playerState.addItem('manaPotion', ITEMS.manaPotion);
            this.showRewardNotice('Mana Potion received!', '#3498DB');
          } else {
            playerState.addItem('healingPotion', ITEMS.healingPotion);
            this.showRewardNotice('Healing Potion received!', '#2ECC71');
          }
        }
      }
    };

    this.initScene('bg_alley',
      [
        { x: 320, y: 60, width: 60, height: 30, direction: 'up', scene: 'BazaarScene', spawnX: 320, spawnY: 300, label: '↑ Bazaar' },
        { x: 320, y: 395, width: 200, height: 20, direction: 'down', scene: 'CityGateScene', spawnX: 320, spawnY: 240, label: '↓ City Gate' },
        { x: 10, y: 320, width: 20, height: 80, direction: 'left', scene: 'InnScene', spawnX: 520, spawnY: 300, label: '← Inn' },
        { x: 630, y: 320, width: 20, height: 80, direction: 'right', scene: 'PlazaScene', spawnX: 100, spawnY: 300, label: '→ Plaza' }
      ],
      [malikNpc]
    );

    this.add.text(320, 240, 'The narrow alley twists between ancient sandstone walls...', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setAlpha(0.7).setDepth(5);
  }

  showRewardNotice(msg, color) {
    const notice = this.add.text(190, 290, msg, {
      fontFamily: 'Courier New', fontSize: '13px', color,
      backgroundColor: '#1a0a2e', padding: { x: 8, y: 5 },
      stroke: '#000000', strokeThickness: 2
    }).setOrigin(0.5).setDepth(110).setAlpha(0);

    this.tweens.add({ targets: notice, alpha: 1, y: 275, duration: 400, ease: 'Back.Out' });
    this.time.delayedCall(2200, () => {
      this.tweens.add({
        targets: notice, alpha: 0, duration: 400,
        onComplete: () => notice.destroy()
      });
    });
  }
}
