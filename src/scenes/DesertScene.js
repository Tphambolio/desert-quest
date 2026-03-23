import { SceneBase } from '../engine/SceneBase.js';
import { playerState } from '../player/PlayerState.js';

export class DesertScene extends SceneBase {
  constructor() {
    super('DesertScene');
  }

  create() {
    this.initScene('bg_desert',
      [
        { x: 320, y: 60, width: 200, height: 20, direction: 'up', scene: 'CityGateScene', spawnX: 320, spawnY: 280, label: '↑ City Gate' },
        { x: 620, y: 280, width: 40, height: 300, direction: 'right', scene: 'CaveScene', spawnX: 320, spawnY: 330, label: '→ Eastern Caves' },
        { x: 10, y: 280, width: 30, height: 200, direction: 'left', scene: 'WaterScene', spawnX: 560, spawnY: 280, label: '← Oasis Springs' }
      ],
      []
    );

    // Stamina drain in desert
    this.staminaTimer = this.time.addEvent({
      delay: 3000,
      callback: () => {
        playerState.stamina = Math.max(0, playerState.stamina - 3);
        if (playerState.stamina <= 0) {
          playerState.hp = Math.max(0, playerState.hp - 2);
        }
        this.events.emit('updateHUD');
      },
      loop: true
    });

    // Desert flavor text
    this.add.text(320, 380, 'The desert heat is relentless. Your stamina drains here.', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#FAE5A0',
      backgroundColor: '#1a0a2e80', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(5);

    // Random encounter
    this.checkRandomEncounter();
  }

  update() {
    super.update();

    // Additional random encounters on movement
    if (this.player && (this.player.body.velocity.x !== 0 || this.player.body.velocity.y !== 0)) {
      if (!this.encounterCooldown && Math.random() < 0.002) {
        this.encounterCooldown = true;
        const enemies = ['scorpion', 'jackal', 'brigand'];
        const enemy = enemies[Math.floor(Math.random() * enemies.length)];
        this.scene.launch('CombatScene', { enemy });
        this.scene.pause();
        this.time.delayedCall(5000, () => { this.encounterCooldown = false; });
      }
    }
  }

  shutdown() {
    if (this.staminaTimer) this.staminaTimer.destroy();
  }
}
