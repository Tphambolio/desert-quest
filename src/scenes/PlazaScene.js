import { SceneBase } from '../engine/SceneBase.js';
import { NPCS } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

const BOUNTIES = [
  { key: 'scorpion', label: 'Giant Scorpion ×3', required: 3, gold: 45, xp: 25, color: '#C4956A' },
  { key: 'jackal',   label: 'Desert Jackal ×3',  required: 3, gold: 40, xp: 20, color: '#C4A35A' },
  { key: 'ghoul',    label: 'Sand Ghoul ×2',     required: 2, gold: 60, xp: 35, color: '#8B9B6F' }
];

export class PlazaScene extends SceneBase {
  constructor() {
    super('PlazaScene');
  }

  create() {
    this.initScene('bg_plaza',
      [
        { x: 630, y: 300, width: 20, height: 100, direction: 'right', scene: 'AlleyScene', spawnX: 540, spawnY: 320, label: '→ Alley' },
        { x: 10, y: 300, width: 20, height: 100, direction: 'left', scene: 'CityGateScene', spawnX: 100, spawnY: 300, label: '← Gate' },
        { x: 320, y: 395, width: 200, height: 20, direction: 'down', scene: 'BazaarScene', spawnX: 320, spawnY: 160, label: '↓ Bazaar' }
      ],
      [
        {
          x: 500, y: 290, sprite: 'npc_seer',
          name: NPCS.fortuneTeller.name,
          portrait: NPCS.fortuneTeller.portrait,
          dialogues: NPCS.fortuneTeller.dialogues
        }
      ]
    );

    this.spawnBountyBoard();
  }

  spawnBountyBoard() {
    const board = this.add.text(170, 200, '[ WANTED BOARD ]', {
      fontFamily: 'Courier New', fontSize: '12px', color: '#F4D03F',
      backgroundColor: '#4A2400', padding: { x: 8, y: 6 },
      stroke: '#8B4513', strokeThickness: 2
    }).setOrigin(0.5).setDepth(11).setInteractive({ useHandCursor: true });

    // Subtle float animation
    this.tweens.add({
      targets: board, y: 196, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
    });

    this.add.text(170, 225, 'Desert bounties — click to view', {
      fontFamily: 'Courier New', fontSize: '9px', color: '#D4A574',
      backgroundColor: '#1a0a2e80', padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(11);

    // Status dots: grey = unclaimed, green = claimed
    const claimed = playerState.flags.bountyClaimed || {};
    this.bountyDots = BOUNTIES.map((b, i) => {
      return this.add.text(158 + i * 12, 238, '●', {
        fontFamily: 'Courier New', fontSize: '8px',
        color: claimed[b.key] ? '#2ECC71' : '#555555'
      }).setDepth(12);
    });

    board.on('pointerover', () => board.setColor('#FFFFFF'));
    board.on('pointerout', () => board.setColor('#F4D03F'));
    board.on('pointerdown', () => {
      if (!this.isTalking) this.openBountyBoard();
    });
  }

  openBountyBoard() {
    this.isTalking = true;
    this.bountyContainer = this.add.container(0, 0).setDepth(200);

    const panel = this.add.rectangle(320, 210, 490, 330, 0x1a0a2e, 0.97);
    panel.setStrokeStyle(2, 0xD4A574);
    this.bountyContainer.add(panel);

    this.bountyContainer.add(this.add.text(320, 62, '⚔  SHAPEERA WANTED BOARD  ⚔', {
      fontFamily: 'Courier New', fontSize: '15px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5));

    this.bountyContainer.add(this.add.text(320, 82, 'By order of the Sultan\'s Guard — rewards paid on completion', {
      fontFamily: 'Courier New', fontSize: '9px', color: '#D4A574', fontStyle: 'italic'
    }).setOrigin(0.5));

    this.renderBountyRows();

    const closeBtn = this.add.text(320, 345, '[ Leave Board ]', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#E74C3C',
      padding: { x: 10, y: 4 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    closeBtn.on('pointerover', () => closeBtn.setColor('#FF8888'));
    closeBtn.on('pointerout', () => closeBtn.setColor('#E74C3C'));
    closeBtn.on('pointerdown', () => {
      this.bountyContainer.destroy();
      this.bountyContainer = null;
      this.isTalking = false;
      this.refreshBountyDots();
    });

    this.bountyContainer.add(closeBtn);
  }

  renderBountyRows() {
    const kills = playerState.flags.bountyKills || {};
    const claimed = playerState.flags.bountyClaimed || {};

    BOUNTIES.forEach((bounty, i) => {
      const y = 104 + i * 74;
      const killCount = kills[bounty.key] || 0;
      const isClaimed = !!claimed[bounty.key];
      const isComplete = killCount >= bounty.required;
      const prog = Math.min(killCount, bounty.required);

      // Row background
      const rowColor = isClaimed ? 0x0d2010 : (isComplete ? 0x1a2a08 : 0x0d0820);
      const rowStroke = isClaimed ? 0x2ECC71 : (isComplete ? 0xA0D040 : 0x444444);
      const rowBg = this.add.rectangle(320, y + 26, 450, 64, rowColor, 0.85);
      rowBg.setStrokeStyle(1, rowStroke);
      this.bountyContainer.add(rowBg);

      // Status icon
      const icon = isClaimed ? '✓' : (isComplete ? '!' : '◦');
      const iconColor = isClaimed ? '#2ECC71' : (isComplete ? '#F4D03F' : '#666666');
      this.bountyContainer.add(this.add.text(108, y + 6, icon, {
        fontFamily: 'Courier New', fontSize: '18px', color: iconColor
      }));

      // Bounty label
      this.bountyContainer.add(this.add.text(130, y + 6, bounty.label, {
        fontFamily: 'Courier New', fontSize: '13px',
        color: isClaimed ? '#666666' : bounty.color,
        fontStyle: isClaimed ? 'normal' : 'bold'
      }));

      // Reward line
      this.bountyContainer.add(this.add.text(130, y + 26, `Reward: ${bounty.gold}g  +${bounty.xp} XP`, {
        fontFamily: 'Courier New', fontSize: '10px', color: isClaimed ? '#555555' : '#FAE5A0'
      }));

      // Progress bar — left-anchored fill
      const barW = 160;
      const barLeft = 270;
      const barCx = barLeft + barW / 2;

      const bgBar = this.add.rectangle(barCx, y + 42, barW, 9, 0x333333);
      this.bountyContainer.add(bgBar);

      if (prog > 0) {
        const fillW = Math.max(1, Math.floor(barW * prog / bounty.required));
        const fillBar = this.add.rectangle(barLeft, y + 42, fillW, 9,
          isComplete ? 0xF4D03F : 0x5A8A2A).setOrigin(0, 0.5);
        this.bountyContainer.add(fillBar);
      }

      this.bountyContainer.add(this.add.text(barCx, y + 42, `${prog}/${bounty.required}`, {
        fontFamily: 'Courier New', fontSize: '9px', color: '#FFFFFF'
      }).setOrigin(0.5));

      // Claim / claimed button
      if (isComplete && !isClaimed) {
        const claimBtn = this.add.text(458, y + 26, 'CLAIM', {
          fontFamily: 'Courier New', fontSize: '13px', color: '#F4D03F',
          backgroundColor: '#4A2400', padding: { x: 8, y: 5 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        claimBtn.on('pointerover', () => claimBtn.setColor('#FFFFFF'));
        claimBtn.on('pointerout', () => claimBtn.setColor('#F4D03F'));
        claimBtn.on('pointerdown', () => this.claimBounty(bounty));
        this.bountyContainer.add(claimBtn);

      } else if (isClaimed) {
        this.bountyContainer.add(this.add.text(458, y + 26, 'CLAIMED', {
          fontFamily: 'Courier New', fontSize: '10px', color: '#2ECC71', fontStyle: 'italic'
        }).setOrigin(0.5));
      }
    });
  }

  claimBounty(bounty) {
    if (!playerState.flags.bountyClaimed) playerState.flags.bountyClaimed = {};
    playerState.flags.bountyClaimed[bounty.key] = true;

    const levels = playerState.gainXp(bounty.xp);
    playerState.gold += bounty.gold;

    const msg = `+${bounty.gold}g  +${bounty.xp} XP${levels.length ? '  ⬆ LEVEL UP!' : ''}`;
    const notice = this.add.text(320, 195, msg, {
      fontFamily: 'Courier New', fontSize: '15px', color: '#F4D03F',
      stroke: '#000000', strokeThickness: 3, fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(350).setAlpha(0);

    this.tweens.add({ targets: notice, alpha: 1, y: 178, duration: 400, ease: 'Power2' });
    this.time.delayedCall(2400, () => {
      this.tweens.add({
        targets: notice, alpha: 0, duration: 300, onComplete: () => notice.destroy()
      });
    });

    // Refresh board immediately to show updated state
    this.bountyContainer.destroy();
    this.bountyContainer = null;
    this.isTalking = false;
    this.openBountyBoard();
  }

  refreshBountyDots() {
    if (!this.bountyDots) return;
    const claimed = playerState.flags.bountyClaimed || {};
    BOUNTIES.forEach((b, i) => {
      this.bountyDots[i].setColor(claimed[b.key] ? '#2ECC71' : '#555555');
    });
  }
}
