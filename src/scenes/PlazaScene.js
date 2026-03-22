import { SceneBase } from '../engine/SceneBase.js';
import { NPCS } from '../data/gameData.js';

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
  }
}
