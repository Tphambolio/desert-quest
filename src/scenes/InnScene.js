import { SceneBase } from '../engine/SceneBase.js';
import { NPCS, PALETTE } from '../data/gameData.js';
import { playerState } from '../player/PlayerState.js';

export class InnScene extends SceneBase {
  constructor() {
    super('InnScene');
  }

  create() {
    const innkeeperNpc = {
      x: 450, y: 260, sprite: 'npc_innkeeper',
      name: NPCS.innkeeper.name,
      portrait: NPCS.innkeeper.portrait,
      dialogues: NPCS.innkeeper.dialogues,
      onDialogueEnd: () => {
        if (playerState.quests.mainQuest === 'final') {
          this.time.delayedCall(800, () => {
            this.changeScene('VictoryScene');
          });
        }
      }
    };

    this.initScene('bg_inn',
      [
        { x: 45, y: 240, width: 40, height: 50, direction: 'left', scene: 'AlleyScene', spawnX: 100, spawnY: 320, label: '← Exit' }
      ],
      [innkeeperNpc]
    );

    // Rest option
    const restBtn = this.add.text(450, 310, 'Rest (10g)', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#F4D03F',
      backgroundColor: '#4A240080', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(11);

    restBtn.on('pointerdown', () => {
      if (playerState.gold >= 10) {
        playerState.gold -= 10;
        playerState.rest();
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.cameras.main.fadeIn(800);
          this.showDialogue('Narrator', null, [
            { text: `You rest at the inn. Day ${playerState.dayNumber} dawns. You feel refreshed.` }
          ], 0);
        });
      } else {
        const notice = this.add.text(450, 295, 'Not enough gold!', {
          fontFamily: 'Courier New', fontSize: '11px', color: '#E74C3C',
          backgroundColor: '#1a0a2e', padding: { x: 6, y: 3 }
        }).setOrigin(0.5).setDepth(20).setAlpha(0);
        this.tweens.add({ targets: notice, alpha: 1, duration: 200 });
        this.time.delayedCall(1400, () => {
          this.tweens.add({ targets: notice, alpha: 0, duration: 300, onComplete: () => notice.destroy() });
        });
      }
    });

    // Dice game button
    const diceBtn = this.add.text(200, 310, 'Dice Game', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#F4D03F',
      backgroundColor: '#1a0a4480', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(11);

    diceBtn.on('pointerover', () => diceBtn.setColor('#FFFFFF'));
    diceBtn.on('pointerout', () => diceBtn.setColor('#F4D03F'));
    diceBtn.on('pointerdown', () => {
      if (!this.isTalking) this.openDiceGame();
    });
  }

  openDiceGame() {
    this.isTalking = true;
    this.diceContainer = this.add.container(0, 0).setDepth(200);

    // Background panel
    const panel = this.add.rectangle(320, 210, 480, 320, PALETTE.ui.panel, 0.97);
    panel.setStrokeStyle(2, PALETTE.ui.border);
    this.diceContainer.add(panel);

    this.diceContainer.add(this.add.text(320, 68, '⚄  Dice of Fate  ⚄', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#F4D03F', fontStyle: 'bold'
    }).setOrigin(0.5));

    this.diceContainer.add(this.add.text(320, 92, 'Roll higher than the house to win!  Luck helps you.', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#FAE5A0'
    }).setOrigin(0.5));

    // Gold display (updated after each roll)
    this.diceGoldText = this.add.text(320, 110, `Your gold: ${playerState.gold}g  |  Luck: ${playerState.stats.luck}`, {
      fontFamily: 'Courier New', fontSize: '10px', color: '#D4A574'
    }).setOrigin(0.5);
    this.diceContainer.add(this.diceGoldText);

    // Dice display area — player left, house right
    this.diceContainer.add(this.add.text(200, 145, 'YOU', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#3498DB', fontStyle: 'bold'
    }).setOrigin(0.5));
    this.diceContainer.add(this.add.text(440, 145, 'HOUSE', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#E74C3C', fontStyle: 'bold'
    }).setOrigin(0.5));

    this.playerDie = this.add.text(200, 195, '?', {
      fontFamily: 'Courier New', fontSize: '52px', color: '#88BBFF',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5);
    this.diceContainer.add(this.playerDie);

    this.houseDie = this.add.text(440, 195, '?', {
      fontFamily: 'Courier New', fontSize: '52px', color: '#FF8888',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5);
    this.diceContainer.add(this.houseDie);

    this.diceResultText = this.add.text(320, 240, '', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#FAE5A0', fontStyle: 'bold'
    }).setOrigin(0.5);
    this.diceContainer.add(this.diceResultText);

    // Bet buttons
    const bets = [5, 15, 30];
    bets.forEach((bet, i) => {
      const x = 200 + i * 120;
      const btn = this.add.text(x, 290, `Bet ${bet}g`, {
        fontFamily: 'Courier New', fontSize: '13px', color: '#D4A574',
        backgroundColor: '#4A2400', padding: { x: 8, y: 5 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });

      btn.on('pointerover', () => btn.setColor('#F4D03F'));
      btn.on('pointerout', () => btn.setColor('#D4A574'));
      btn.on('pointerdown', () => this.rollDice(bet));
      this.diceContainer.add(btn);
    });

    // Close button
    const closeBtn = this.add.text(320, 335, '[ Leave Table ]', {
      fontFamily: 'Courier New', fontSize: '12px', color: '#E74C3C',
      padding: { x: 10, y: 4 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      this.diceContainer.destroy();
      this.diceContainer = null;
      this.isTalking = false;
    });
    this.diceContainer.add(closeBtn);

    this.diceRolling = false;
  }

  rollDice(bet) {
    if (this.diceRolling) return;

    if (playerState.gold < bet) {
      this.diceResultText.setText('Not enough gold!').setColor('#E74C3C');
      return;
    }

    this.diceRolling = true;
    playerState.gold -= bet;
    this.diceGoldText.setText(`Your gold: ${playerState.gold}g  |  Luck: ${playerState.stats.luck}`);
    this.diceResultText.setText('Rolling...').setColor('#FAE5A0');
    this.playerDie.setText('?');
    this.houseDie.setText('?');

    // Die faces as ASCII art characters
    const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

    // Animate shuffle for 600ms then reveal
    let ticks = 0;
    const shuffle = this.time.addEvent({
      delay: 80,
      callback: () => {
        this.playerDie.setText(faces[Math.floor(Math.random() * 6)]);
        this.houseDie.setText(faces[Math.floor(Math.random() * 6)]);
        ticks++;
        if (ticks >= 8) {
          shuffle.destroy();
          this.revealDice(bet, faces);
        }
      },
      loop: true
    });
  }

  revealDice(bet, faces) {
    // Player roll: 1-6 + luck bonus (luck/20 = 0.5 at luck=10, up to ~1.5 at luck=30)
    const luckBonus = playerState.stats.luck / 20;
    const playerRoll = Math.min(6, Math.floor(Math.random() * 6 + 1 + luckBonus * Math.random()));
    const houseRoll = Math.floor(Math.random() * 6 + 1);

    this.playerDie.setText(faces[playerRoll - 1]);
    this.houseDie.setText(faces[houseRoll - 1]);

    // Camera shake on house win
    if (houseRoll > playerRoll) this.cameras.main.shake(150, 0.005);

    this.time.delayedCall(300, () => {
      let result = '';
      let resultColor = '#FAE5A0';

      if (playerRoll > houseRoll) {
        const winnings = bet * 2;
        playerState.gold += winnings;
        result = `YOU WIN!  +${bet}g  (${playerRoll} vs ${houseRoll})`;
        resultColor = '#2ECC71';
        // Flash green
        const flash = this.add.rectangle(320, 210, 480, 320, 0x00FF00, 0).setDepth(199);
        this.tweens.add({ targets: flash, alpha: 0.1, duration: 150, yoyo: true, onComplete: () => flash.destroy() });
      } else if (playerRoll === houseRoll) {
        playerState.gold += bet; // return stake on tie
        result = `DRAW — stake returned  (${playerRoll} vs ${houseRoll})`;
        resultColor = '#FAE5A0';
      } else {
        result = `House wins...  (${playerRoll} vs ${houseRoll})`;
        resultColor = '#E74C3C';
      }

      this.diceResultText.setText(result).setColor(resultColor);
      this.diceGoldText.setText(`Your gold: ${playerState.gold}g  |  Luck: ${playerState.stats.luck}`);
      this.diceRolling = false;
    });
  }
}
