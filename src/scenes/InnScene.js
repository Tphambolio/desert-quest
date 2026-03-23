import { SceneBase } from '../engine/SceneBase.js';
import { NPCS } from '../data/gameData.js';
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
        // Rest animation
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.cameras.main.fadeIn(800);
          this.showDialogue('Narrator', null, [
            { text: `You rest at the inn. Day ${playerState.dayNumber} dawns. You feel refreshed.` }
          ], 0);
        });
      }
    });

    // Give fire ward on first visit via innkeeper dialogue
    // This is handled in the dialogue system through NPCS data
  }
}
