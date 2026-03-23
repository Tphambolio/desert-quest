import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { CityGateScene } from './scenes/CityGateScene.js';
import { AlleyScene } from './scenes/AlleyScene.js';
import { PlazaScene } from './scenes/PlazaScene.js';
import { BazaarScene } from './scenes/BazaarScene.js';
import { InnScene } from './scenes/InnScene.js';
import { DesertScene } from './scenes/DesertScene.js';
import { CaveScene } from './scenes/CaveScene.js';
import { WindCliffScene } from './scenes/WindCliffScene.js';
import { WaterScene } from './scenes/WaterScene.js';
import { EarthScene } from './scenes/EarthScene.js';
import { CombatScene } from './scenes/CombatScene.js';
import { CharacterCreateScene } from './scenes/CharacterCreateScene.js';
import { VictoryScene } from './scenes/VictoryScene.js';
import { HUDScene } from './ui/HUDScene.js';

const config = {
  type: Phaser.AUTO,
  width: 640,
  height: 400,
  parent: 'game-container',
  pixelArt: true,
  backgroundColor: '#1a0a2e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    min: { width: 640, height: 400 },
    max: { width: 1280, height: 800 }
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scene: [
    BootScene,
    TitleScene,
    CharacterCreateScene,
    CityGateScene,
    AlleyScene,
    PlazaScene,
    BazaarScene,
    InnScene,
    DesertScene,
    CaveScene,
    WindCliffScene,
    WaterScene,
    EarthScene,
    CombatScene,
    VictoryScene,
    HUDScene
  ]
};

new Phaser.Game(config);
