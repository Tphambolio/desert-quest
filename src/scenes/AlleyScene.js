import { SceneBase } from '../engine/SceneBase.js';

export class AlleyScene extends SceneBase {
  constructor() {
    super('AlleyScene');
  }

  create() {
    this.initScene('bg_alley',
      [
        { x: 320, y: 60, width: 60, height: 30, direction: 'up', scene: 'BazaarScene', spawnX: 320, spawnY: 300, label: '↑ Bazaar' },
        { x: 320, y: 395, width: 200, height: 20, direction: 'down', scene: 'CityGateScene', spawnX: 320, spawnY: 240, label: '↓ City Gate' },
        { x: 10, y: 320, width: 20, height: 80, direction: 'left', scene: 'InnScene', spawnX: 520, spawnY: 300, label: '← Inn' },
        { x: 630, y: 320, width: 20, height: 80, direction: 'right', scene: 'PlazaScene', spawnX: 100, spawnY: 300, label: '→ Plaza' }
      ],
      []
    );

    this.add.text(320, 240, 'The narrow alley twists between ancient sandstone walls...', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setAlpha(0.7).setDepth(5);
  }
}
