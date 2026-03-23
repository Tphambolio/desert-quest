import { SceneBase } from '../engine/SceneBase.js';
import { NPCS } from '../data/gameData.js';

export class CityGateScene extends SceneBase {
  constructor() {
    super('CityGateScene');
  }

  create() {
    this.initScene('bg_citygate',
      [
        { x: 320, y: 170, width: 100, height: 30, direction: 'up', scene: 'AlleyScene', spawnX: 320, spawnY: 300, label: '↑ Enter City' },
        { x: 320, y: 395, width: 200, height: 20, direction: 'down', scene: 'DesertScene', spawnX: 320, spawnY: 160, label: '↓ Desert' },
        { x: 10, y: 300, width: 20, height: 100, direction: 'left', scene: 'PlazaScene', spawnX: 540, spawnY: 300, label: '← Plaza' },
        { x: 630, y: 250, width: 20, height: 120, direction: 'right', scene: 'WindCliffScene', spawnX: 320, spawnY: 290, label: '→ Wind Cliffs' }
      ],
      [
        {
          x: 420, y: 280, sprite: 'npc_guard',
          name: NPCS.gateGuard.name,
          portrait: NPCS.gateGuard.portrait,
          dialogues: NPCS.gateGuard.dialogues
        }
      ]
    );
  }
}
