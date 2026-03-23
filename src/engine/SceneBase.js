import Phaser from 'phaser';
import { playerState } from '../player/PlayerState.js';
import { PALETTE, ITEMS } from '../data/gameData.js';

// Shared scene functionality — movement, interaction, transitions
export class SceneBase extends Phaser.Scene {
  constructor(key) {
    super(key);
  }

  initScene(bgKey, exits = [], npcs = []) {
    this.cameras.main.fadeIn(400);

    // Background
    this.add.image(320, 200, bgKey).setOrigin(0.5);

    // Day/night tint overlay
    const tints = {
      morning: { color: 0x000000, alpha: 0 },
      afternoon: { color: 0xFFCC00, alpha: 0.08 },
      evening: { color: 0xFF6600, alpha: 0.2 },
      night: { color: 0x000044, alpha: 0.4 }
    };
    const tint = tints[playerState.timeOfDay] || tints.morning;
    if (tint.alpha > 0) {
      this.add.rectangle(320, 200, 640, 400, tint.color, tint.alpha).setDepth(50);
    }

    // Player
    this.player = this.physics.add.sprite(320, 300, 'player', 0);
    this.player.setScale(2).setCollideWorldBounds(true);
    this.player.setDepth(10);
    this.playerDir = 'down'; // Track facing direction

    // Cursor keys
    this.cursors = this.input.keyboard.createCursorKeys();

    // Exits (invisible trigger zones)
    this.exits = [];
    this.exitData = exits;
    exits.forEach(exit => {
      const zone = this.add.zone(exit.x, exit.y, exit.width, exit.height);
      this.physics.add.existing(zone, true);
      zone.exitInfo = exit;
      // Visual hint
      if (exit.label) {
        this.add.text(exit.x, exit.y - exit.height / 2 - 10, exit.label, {
          fontFamily: 'Courier New', fontSize: '10px', color: '#F4D03F',
          backgroundColor: '#1a0a2e80', padding: { x: 4, y: 2 }
        }).setOrigin(0.5).setAlpha(0.8);
      }
      this.exits.push(zone);
    });

    // NPCs
    this.npcSprites = [];
    npcs.forEach(npc => {
      const sprite = this.physics.add.sprite(npc.x, npc.y, npc.sprite);
      sprite.setScale(2).setImmovable(true);
      sprite.npcData = npc;
      sprite.setDepth(9);
      sprite.setInteractive({ useHandCursor: true });
      sprite.on('pointerdown', () => this.talkToNpc(npc));

      // Name label
      this.add.text(npc.x, npc.y - 28, npc.name, {
        fontFamily: 'Courier New', fontSize: '9px', color: '#FAE5A0',
        backgroundColor: '#1a0a2e80', padding: { x: 3, y: 1 }
      }).setOrigin(0.5).setDepth(11);

      // Proximity talk
      this.physics.add.overlap(this.player, sprite, () => {
        if (!this.isTalking && Phaser.Input.Keyboard.JustDown(this.cursors.space)) {
          this.talkToNpc(npc);
        }
      });

      this.npcSprites.push(sprite);
    });

    this.isTalking = false;
    this.isTransitioning = true; // Start locked, unlock after spawn cooldown
    this.dialogueBox = null;

    // Spawn point override
    if (this.spawnX !== undefined) {
      this.player.setPosition(this.spawnX, this.spawnY);
      this.spawnX = undefined;
      this.spawnY = undefined;
    }

    // Cooldown before enabling exits — prevents bounce-back glitch
    this.time.delayedCall(500, () => {
      this.isTransitioning = false;
    });

    // Update HUD
    this.events.emit('updateHUD');
  }

  update() {
    if (this.isTalking || this.isTransitioning) {
      this.player.setVelocity(0, 0);
      return;
    }

    const speed = 120;
    let vx = 0, vy = 0;

    if (this.cursors.left.isDown) vx = -speed;
    else if (this.cursors.right.isDown) vx = speed;
    if (this.cursors.up.isDown) vy = -speed;
    else if (this.cursors.down.isDown) vy = speed;

    this.player.setVelocity(vx, vy);

    // Walk animations
    if (vx < 0) {
      this.player.anims.play('walk-left', true);
      this.playerDir = 'left';
    } else if (vx > 0) {
      this.player.anims.play('walk-right', true);
      this.playerDir = 'right';
    } else if (vy < 0) {
      this.player.anims.play('walk-up', true);
      this.playerDir = 'up';
    } else if (vy > 0) {
      this.player.anims.play('walk-down', true);
      this.playerDir = 'down';
    } else {
      // Idle — stop animation on current direction's first frame
      this.player.anims.stop();
      const idleFrames = { down: 0, left: 4, right: 8, up: 12 };
      this.player.setFrame(idleFrames[this.playerDir] || 0);
    }

    // Check exits — only trigger when player moves in the exit's direction
    for (const zone of this.exits) {
      const e = zone.exitInfo;
      // Direction gate: only fire if player is actively pressing toward the exit
      if (e.direction === 'up' && vy >= 0) continue;
      if (e.direction === 'down' && vy <= 0) continue;
      if (e.direction === 'left' && vx >= 0) continue;
      if (e.direction === 'right' && vx <= 0) continue;

      const bounds = zone.getBounds();
      // Use edge of player body in the direction of travel for precision
      let px = this.player.x;
      let py = this.player.y;
      if (e.direction === 'down') py = this.player.body.bottom;
      else if (e.direction === 'up') py = this.player.body.top;
      else if (e.direction === 'right') px = this.player.body.right;
      else if (e.direction === 'left') px = this.player.body.left;
      if (px >= bounds.left && px <= bounds.right && py >= bounds.top && py <= bounds.bottom) {
        this.changeScene(e.scene, e.spawnX, e.spawnY);
        break;
      }
    }

    // Depth sorting
    if (this.player && this.npcSprites) {
      this.npcSprites.forEach(npc => {
        npc.setDepth(npc.y > this.player.y ? 11 : 9);
      });
      this.player.setDepth(10);
    }
  }

  changeScene(sceneKey, spawnX, spawnY) {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    // Auto-save on every scene transition
    playerState.save(sceneKey);
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      const targetScene = this.scene.get(sceneKey);
      if (targetScene) {
        targetScene.spawnX = spawnX;
        targetScene.spawnY = spawnY;
      }
      this.scene.start(sceneKey);
    });
  }

  talkToNpc(npc) {
    if (this.isTalking) return;
    this.isTalking = true;

    const questState = playerState.quests.mainQuest;
    const dialogueKey = npc.dialogues['quest_' + questState] ? 'quest_' + questState : 'default';
    const lines = npc.dialogues[dialogueKey];

    this.showDialogue(npc.name, npc.portrait, lines, 0, npc.onDialogueEnd);
  }

  showDialogue(name, portrait, lines, index, onEnd) {
    if (this.dialogueBox) this.dialogueBox.destroy();

    const line = lines[index];
    const container = this.add.container(0, 0).setDepth(100);

    // Panel
    const panel = this.add.rectangle(320, 350, 600, 90, PALETTE.ui.panel, 0.95);
    panel.setStrokeStyle(2, PALETTE.ui.border);
    container.add(panel);

    // Portrait
    if (portrait) {
      const portraitImg = this.add.image(50, 350, 'portrait_' + portrait);
      container.add(portraitImg);
    }

    // Name
    container.add(this.add.text(95, 315, name, {
      fontFamily: 'Courier New', fontSize: '12px', color: '#F4D03F', fontStyle: 'bold'
    }));

    // Text (typewriter effect)
    const textObj = this.add.text(95, 332, '', {
      fontFamily: 'Courier New', fontSize: '12px', color: '#FAE5A0',
      wordWrap: { width: 490 }, lineSpacing: 4
    });
    container.add(textObj);

    // Typewriter
    let charIndex = 0;
    const typewriter = this.time.addEvent({
      delay: 25,
      callback: () => {
        charIndex++;
        textObj.setText(line.text.substring(0, charIndex));
        if (charIndex >= line.text.length) typewriter.destroy();
      },
      repeat: line.text.length - 1
    });

    // Continue prompt
    const prompt = this.add.text(595, 385, '▶', {
      fontFamily: 'Courier New', fontSize: '14px', color: '#F4D03F'
    }).setOrigin(1);
    this.tweens.add({ targets: prompt, alpha: 0.3, duration: 500, yoyo: true, repeat: -1 });
    container.add(prompt);

    this.dialogueBox = container;

    // Handle item giving
    if (line.action === 'giveItem' && line.item) {
      if (!playerState.hasItem(line.item) && ITEMS[line.item]) {
        playerState.addItem(line.item, ITEMS[line.item]);
      }
    }
    // Handle quest advancement
    if (line.action === 'advanceQuest' && line.quest) {
      if (playerState.quests.mainQuest === 'none') {
        playerState.quests.mainQuest = line.quest;
      }
    }

    // Click or space to advance
    const advance = () => {
      if (charIndex < line.text.length) {
        // Skip typewriter
        charIndex = line.text.length;
        textObj.setText(line.text);
        typewriter.destroy();
        return;
      }

      container.destroy();
      this.dialogueBox = null;

      if (index + 1 < lines.length) {
        this.showDialogue(name, portrait, lines, index + 1, onEnd);
      } else {
        this.isTalking = false;
        if (onEnd) onEnd();
      }
    };

    panel.setInteractive().on('pointerdown', advance);
    const spaceKey = this.input.keyboard.addKey('SPACE');
    const enterKey = this.input.keyboard.addKey('ENTER');
    const onKey = () => advance();
    spaceKey.once('down', onKey);
    enterKey.once('down', onKey);
  }

  // Random encounter check when entering desert
  checkRandomEncounter() {
    if (Math.random() < 0.35) {
      const enemies = ['scorpion', 'jackal', 'brigand'];
      const enemy = enemies[Math.floor(Math.random() * enemies.length)];
      this.time.delayedCall(500, () => {
        this.scene.launch('CombatScene', { enemy });
        this.scene.pause();
      });
    }
  }
}
