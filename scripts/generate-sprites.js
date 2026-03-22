import { createCanvas } from 'canvas';
import fs from 'fs';

const OUT = '/home/rpas/dev/desert-quest/public/assets';

// ─── helpers ────────────────────────────────────────────────────────────────

function save(canvas, name) {
  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(`${OUT}/${name}`, buf);
  console.log(`  wrote ${name}`);
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

// ─── PLAYER WALK SPRITESHEET 128×192 (4 cols × 4 rows, each frame 32×48) ────
// Rows: down, left, right, up
// Walk animation: 4 frames per row — pose0(stand), pose1(left-step), pose2(stand), pose3(right-step)

function drawAdventurer(ctx, fx, fy, frame, facing) {
  const x = fx;
  const y = fy;

  // Leg positions based on frame index (0-3)
  const leftLegOff  = [0, -2,  0,  2][frame];
  const rightLegOff = [0,  2,  0, -2][frame];
  const armSwingL   = [0, -2,  0,  2][frame];
  const armSwingR   = [0,  2,  0, -2][frame];

  // ── BOOTS ──
  rect(ctx, x+8,  y+40+rightLegOff, 6, 6, '#3a2a1a');
  rect(ctx, x+10, y+40+rightLegOff, 4, 5, '#4a3828');
  rect(ctx, x+18, y+40+leftLegOff,  6, 6, '#3a2a1a');
  rect(ctx, x+20, y+40+leftLegOff,  4, 5, '#4a3828');

  // ── TROUSERS ──
  rect(ctx, x+8,  y+30+rightLegOff, 7, 12, '#6b4a2a');
  rect(ctx, x+10, y+30+rightLegOff, 5, 10, '#7d5a36');
  rect(ctx, x+17, y+30+leftLegOff,  7, 12, '#6b4a2a');
  rect(ctx, x+17, y+30+leftLegOff,  5, 10, '#7d5a36');

  // ── BODY / TUNIC ──
  rect(ctx, x+7,  y+20, 18, 14, '#1a7a7a');
  rect(ctx, x+8,  y+21, 7,  12, '#22a0a0');
  rect(ctx, x+17, y+21, 6,  12, '#156060');
  rect(ctx, x+11, y+22, 4,  10, '#1a7a7a');
  // belt
  rect(ctx, x+7,  y+32, 18, 2,  '#5a3010');
  rect(ctx, x+14, y+32, 4,  2,  '#8a5018');

  // ── SCABBARD ──
  rect(ctx, x+22, y+26, 3, 14, '#5a3010');
  rect(ctx, x+22, y+26, 2, 12, '#7a4820');
  rect(ctx, x+23, y+38, 3, 3,  '#c8a060');

  // ── ARMS ──
  rect(ctx, x+4,  y+21+armSwingL, 5, 12, '#c8946a');
  rect(ctx, x+5,  y+21+armSwingL, 3, 10, '#d8a47a');
  rect(ctx, x+4,  y+32+armSwingL, 5, 4,  '#c8946a');
  rect(ctx, x+23, y+21+armSwingR, 5, 12, '#c8946a');
  rect(ctx, x+24, y+21+armSwingR, 3, 10, '#d8a47a');
  rect(ctx, x+23, y+32+armSwingR, 5, 4,  '#c8946a');

  // ── NECK / HEAD base ──
  rect(ctx, x+13, y+14, 6,  5,  '#c8946a');
  rect(ctx, x+10, y+6,  12, 14, '#c8946a');
  rect(ctx, x+11, y+7,  10, 12, '#d8a47a');
  rect(ctx, x+12, y+8,  8,  10, '#e0b488');

  // ── EYES ──
  rect(ctx, x+12, y+11, 2, 2, '#2a1a0a');
  rect(ctx, x+18, y+11, 2, 2, '#2a1a0a');
  rect(ctx, x+13, y+11, 1, 1, '#ffffff');
  rect(ctx, x+19, y+11, 1, 1, '#ffffff');

  // ── MOUTH ──
  rect(ctx, x+13, y+15, 6, 1, '#7a4428');
  rect(ctx, x+14, y+15, 4, 1, '#c07050');

  // ── NOSE ──
  rect(ctx, x+15, y+13, 2, 2, '#b87858');

  // ── TURBAN ──
  rect(ctx, x+9,  y+4,  14, 8,  '#e8d8b0');
  rect(ctx, x+10, y+3,  12, 4,  '#f0e8c8');
  rect(ctx, x+9,  y+8,  14, 4,  '#d8c898');
  rect(ctx, x+10, y+5,  12, 1,  '#c8b888');
  rect(ctx, x+10, y+7,  12, 1,  '#c8b888');
  rect(ctx, x+21, y+4,  3,  6,  '#f0e8c8');
  rect(ctx, x+22, y+5,  2,  4,  '#ffffff');

  if (facing === 'left') {
    rect(ctx, x+9,  y+11, 2, 3, '#b87858');
  } else if (facing === 'right') {
    rect(ctx, x+21, y+11, 2, 3, '#b87858');
  }
}

function generatePlayerWalk() {
  const canvas = createCanvas(128, 192);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 192);

  const facings = ['down', 'left', 'right', 'up'];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      drawAdventurer(ctx, col * 32, row * 48, col, facings[row]);
    }
  }
  save(canvas, 'player_walk.png');
}

// ─── NPC: GUARD 32×48 ────────────────────────────────────────────────────────

function generateGuard() {
  const canvas = createCanvas(32, 48);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 32, 48);

  // boots
  rect(ctx, 8,  41, 6, 6, '#2a1a0a');
  rect(ctx, 18, 41, 6, 6, '#2a1a0a');
  rect(ctx, 9,  42, 5, 5, '#3a2a18');

  // legs / chainmail skirt
  rect(ctx, 7,  30, 18, 13, '#5a6a7a');
  rect(ctx, 8,  31, 8,  11, '#6a7a8a');
  rect(ctx, 17, 31, 7,  11, '#4a5a6a');
  for (let ry = 31; ry < 42; ry += 3) {
    for (let rx = 8; rx < 25; rx += 3) {
      rect(ctx, rx, ry, 2, 1, '#8a9aaa');
    }
  }

  // body armour
  rect(ctx, 7,  18, 18, 14, '#6a7a8a');
  rect(ctx, 8,  19, 7,  12, '#8a9aaa');
  rect(ctx, 17, 19, 6,  12, '#505a6a');
  rect(ctx, 13, 19, 2, 12, '#4a5060');
  rect(ctx, 8,  25, 16, 2,  '#9aaaba');

  // pauldrons
  rect(ctx, 4,  18, 6, 6,  '#7a8a9a');
  rect(ctx, 22, 18, 6, 6,  '#7a8a9a');
  rect(ctx, 5,  19, 4, 4,  '#9aaaba');

  // arms
  rect(ctx, 4,  23, 5, 10, '#5a6078');
  rect(ctx, 23, 23, 5, 10, '#5a6078');
  rect(ctx, 5,  24, 3,  8, '#7a8090');
  // gauntlets
  rect(ctx, 4,  31, 5, 5,  '#4a5060');
  rect(ctx, 23, 31, 5, 5,  '#4a5060');
  // spear
  rect(ctx, 3,  6,  2, 30, '#8a7050');
  rect(ctx, 3,  4,  2, 4,  '#d0c8b0');
  rect(ctx, 2,  4,  4, 6,  '#c0b090');
  rect(ctx, 3,  3,  2, 2,  '#e0e0d0');

  // neck
  rect(ctx, 13, 13, 6, 5, '#7a5a48');

  // head / dark skin
  rect(ctx, 10, 5, 12, 12, '#4a3028');
  rect(ctx, 11, 6, 10, 10, '#5a4035');
  rect(ctx, 12, 7, 8,  8,  '#6a5040');

  // eyes
  rect(ctx, 12, 10, 2, 2, '#1a0808');
  rect(ctx, 18, 10, 2, 2, '#1a0808');
  rect(ctx, 12, 10, 1, 1, '#ffffff');
  rect(ctx, 18, 10, 1, 1, '#ffffff');

  // mouth stern
  rect(ctx, 13, 14, 6, 1, '#3a2018');

  // nose
  rect(ctx, 15, 12, 2, 2, '#5a3828');

  // cheekbones
  rect(ctx, 11, 12, 2, 2, '#4a3030');
  rect(ctx, 19, 12, 2, 2, '#4a3030');

  // helmet
  rect(ctx, 9,  2, 14, 8,  '#8090a0');
  rect(ctx, 10, 1, 12, 4,  '#a0b0c0');
  rect(ctx, 9,  6, 14, 4,  '#606878');
  rect(ctx, 15, 5, 2, 6,  '#707880');
  rect(ctx, 15, 5, 1, 5,  '#a0b0c0');
  rect(ctx, 9,  8, 3, 6,  '#707880');
  rect(ctx, 20, 8, 3, 6,  '#707880');
  // RED PLUME
  rect(ctx, 14, 0, 4, 3,  '#cc0000');
  rect(ctx, 13, 0, 6, 2,  '#ff2020');
  rect(ctx, 12, 1, 8, 1,  '#cc0000');
  rect(ctx, 14, 2, 4, 4,  '#aa0000');

  save(canvas, 'npc_guard.png');
}

// ─── NPC: INNKEEPER 32×48 ────────────────────────────────────────────────────

function generateInnkeeper() {
  const canvas = createCanvas(32, 48);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 32, 48);

  // shoes
  rect(ctx, 7,  42, 7, 5,  '#2a1810');
  rect(ctx, 18, 42, 7, 5,  '#2a1810');
  rect(ctx, 8,  43, 5, 4,  '#3a2818');

  // portly legs
  rect(ctx, 6,  30, 9, 14, '#2a4a8a');
  rect(ctx, 17, 30, 9, 14, '#2a4a8a');
  rect(ctx, 7,  31, 7, 12, '#3a5a9a');
  rect(ctx, 18, 31, 7, 12, '#3a5a9a');

  // big belly / blue shirt
  rect(ctx, 5,  17, 22, 15, '#2a4a8a');
  rect(ctx, 6,  18, 10, 13, '#3a5aaa');
  rect(ctx, 18, 18, 8,  13, '#1a3a7a');

  // apron
  rect(ctx, 9,  20, 14, 13, '#f0f0e8');
  rect(ctx, 10, 21, 12, 11, '#ffffff');
  rect(ctx, 9,  20, 2,  13, '#d8d8d0');
  rect(ctx, 21, 20, 2,  13, '#d8d8d0');
  rect(ctx, 8,  20, 2, 2, '#f0f0e8');
  rect(ctx, 22, 20, 2, 2, '#f0f0e8');

  // arms short and stubby
  rect(ctx, 2,  19, 6, 10, '#2a4a8a');
  rect(ctx, 3,  20, 4, 8,  '#3a5aaa');
  rect(ctx, 24, 19, 6, 10, '#2a4a8a');
  rect(ctx, 25, 20, 4, 8,  '#3a5aaa');
  rect(ctx, 2,  28, 6, 5,  '#e8c8a8');
  rect(ctx, 3,  29, 4, 4,  '#f0d8b8');
  rect(ctx, 24, 28, 6, 5,  '#e8c8a8');
  rect(ctx, 25, 29, 4, 4,  '#f0d8b8');

  // neck
  rect(ctx, 13, 13, 6, 5, '#e8c8a8');

  // round face
  rect(ctx, 9,  5, 14, 12, '#e8b888');
  rect(ctx, 10, 6, 12, 10, '#f0c898');
  rect(ctx, 11, 7, 10, 8,  '#f8d8a8');
  // chubby cheeks rosy
  rect(ctx, 9,  11, 4, 4,  '#f0a888');
  rect(ctx, 19, 11, 4, 4,  '#f0a888');

  // eyes warm happy
  rect(ctx, 12, 9,  2, 2,  '#2a1808');
  rect(ctx, 18, 9,  2, 2,  '#2a1808');
  rect(ctx, 12, 9,  1, 1,  '#ffffff');
  rect(ctx, 18, 9,  1, 1,  '#ffffff');
  rect(ctx, 11, 11, 2, 1,  '#d09060');
  rect(ctx, 19, 11, 2, 1,  '#d09060');

  // warm smile
  rect(ctx, 12, 13, 8, 2,  '#c06848');
  rect(ctx, 13, 13, 6, 1,  '#f0f0e0');  // teeth
  rect(ctx, 13, 14, 6, 1,  '#a04830');

  // nose bulbous
  rect(ctx, 14, 11, 4, 3,  '#d09868');
  rect(ctx, 15, 11, 2, 2,  '#e0a878');

  // mustache
  rect(ctx, 11, 12, 10, 2, '#4a3020');
  rect(ctx, 12, 12, 8,  1, '#6a5040');
  rect(ctx, 11, 13, 4,  1, '#3a2010');
  rect(ctx, 17, 13, 4,  1, '#3a2010');

  // white turban
  rect(ctx, 8,  2,  16, 8,  '#f0f0f0');
  rect(ctx, 9,  1,  14, 4,  '#ffffff');
  rect(ctx, 8,  6,  16, 4,  '#e0e0e0');
  rect(ctx, 9,  3,  14, 1,  '#d8d8d8');
  rect(ctx, 9,  5,  14, 1,  '#d8d8d8');
  rect(ctx, 9,  7,  14, 1,  '#d8d8d8');
  rect(ctx, 22, 3,  3,  5,  '#ffffff');

  save(canvas, 'npc_innkeeper.png');
}

// ─── NPC: MERCHANT 32×48 ────────────────────────────────────────────────────

function generateMerchant() {
  const canvas = createCanvas(32, 48);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 32, 48);

  // slippers
  rect(ctx, 8,  42, 6, 5,  '#2a1808');
  rect(ctx, 18, 42, 6, 5,  '#2a1808');
  rect(ctx, 9,  43, 5, 4,  '#3a2818');

  // robes wide layered green
  rect(ctx, 4,  17, 24, 27, '#2a6a30');
  rect(ctx, 5,  18, 10, 25, '#3a8040');
  rect(ctx, 19, 18, 8,  25, '#1a5020');
  rect(ctx, 4,  17, 1,  27, '#c8a020');
  rect(ctx, 27, 17, 1,  27, '#c8a020');
  rect(ctx, 4,  43, 24, 1,  '#c8a020');
  rect(ctx, 4,  20, 24, 1,  '#c8a020');
  rect(ctx, 14, 18, 4,  26, '#2a4a28');
  rect(ctx, 15, 18, 2,  26, '#c8a020');

  // inner shirt
  rect(ctx, 9,  17, 14, 10, '#e8e0c0');

  // arms
  rect(ctx, 2,  19, 5, 14, '#2a6a30');
  rect(ctx, 3,  20, 3, 12, '#3a8040');
  rect(ctx, 25, 19, 5, 14, '#2a6a30');
  rect(ctx, 26, 20, 3, 12, '#3a8040');
  rect(ctx, 2,  31, 5, 5,  '#c8a888');
  rect(ctx, 3,  32, 3, 4,  '#d8b898');
  rect(ctx, 25, 31, 5, 5,  '#c8a888');
  rect(ctx, 26, 32, 3, 4,  '#d8b898');

  // thin neck
  rect(ctx, 14, 13, 4, 5, '#c8a888');

  // lean face
  rect(ctx, 11, 5, 10, 12, '#c8a070');
  rect(ctx, 12, 6, 8,  10, '#d8b080');
  rect(ctx, 13, 7, 6,  8,  '#e0b888');

  // sharp eyes
  rect(ctx, 12, 9,  2, 2, '#1a0808');
  rect(ctx, 18, 9,  2, 2, '#1a0808');
  rect(ctx, 12, 9,  1, 1, '#ffffff');
  rect(ctx, 18, 9,  1, 1, '#ffffff');
  // calculating brow
  rect(ctx, 11, 8,  4, 1, '#5a3818');
  rect(ctx, 17, 8,  4, 1, '#5a3818');

  // thin mouth
  rect(ctx, 13, 13, 6, 1, '#7a4828');
  rect(ctx, 14, 13, 4, 1, '#9a6038');

  // nose hooked
  rect(ctx, 15, 11, 2, 3, '#b88060');
  rect(ctx, 14, 13, 2, 1, '#a06848');

  // goatee
  rect(ctx, 13, 14, 6, 3, '#3a2010');
  rect(ctx, 14, 15, 4, 2, '#4a3018');
  rect(ctx, 15, 16, 2, 2, '#2a1808');

  // gaunt cheekbones
  rect(ctx, 11, 11, 2, 3, '#b08060');
  rect(ctx, 19, 11, 2, 3, '#b08060');

  // red fez
  rect(ctx, 12, 1, 8,  7,  '#cc2020');
  rect(ctx, 13, 1, 6,  3,  '#ee3030');
  rect(ctx, 12, 5, 8,  3,  '#aa1010');
  rect(ctx, 11, 7, 10, 2,  '#880808');
  // tassel
  rect(ctx, 16, 0, 2, 3,  '#1a1010');
  rect(ctx, 15, 2, 4, 2,  '#1a1010');
  rect(ctx, 19, 1, 1, 4,  '#1a1010');
  rect(ctx, 18, 2, 1, 5,  '#2a1818');

  save(canvas, 'npc_merchant.png');
}

// ─── NPC: SEER 32×48 ────────────────────────────────────────────────────────

function generateSeer() {
  const canvas = createCanvas(32, 48);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 32, 48);

  rect(ctx, 0, 0, 32, 48, '#0a0615');

  // robe cloak bottom
  rect(ctx, 3,  20, 26, 26, '#2a1540');
  rect(ctx, 4,  21, 12, 24, '#3a2050');
  rect(ctx, 18, 21, 10, 24, '#1a0a30');
  rect(ctx, 5,  22, 3,  22, '#3a1a5a');
  rect(ctx, 24, 22, 3,  22, '#3a1a5a');
  rect(ctx, 10, 24, 2,  18, '#4a2068');

  // arms in sleeves
  rect(ctx, 1,  18, 6, 18, '#2a1540');
  rect(ctx, 2,  19, 4, 16, '#3a2050');
  rect(ctx, 25, 18, 6, 18, '#2a1540');
  rect(ctx, 26, 19, 4, 16, '#3a2050');

  // staff right side
  rect(ctx, 28, 2, 3, 44, '#4a3020');
  rect(ctx, 29, 2, 1, 42, '#6a5030');
  // crystal top
  rect(ctx, 26, 0, 7, 6,  '#40c0e0');
  rect(ctx, 27, 0, 5, 4,  '#80e8ff');
  rect(ctx, 28, 0, 3, 2,  '#c0f8ff');
  rect(ctx, 25, 1, 2, 4,  '#208898');
  rect(ctx, 31, 1, 1, 3,  '#208898');
  rect(ctx, 28, 2, 1, 1,  '#ffffff');
  rect(ctx, 30, 3, 1, 1,  '#ffffff');

  // bony hands
  rect(ctx, 1,  34, 5, 5,  '#1a0a28');
  rect(ctx, 27, 34, 4, 5,  '#1a0a28');
  rect(ctx, 2,  34, 1, 6,  '#3a2050');
  rect(ctx, 4,  34, 1, 6,  '#3a2050');

  // deep hood
  rect(ctx, 6,  4,  20, 18, '#1a0a2a');
  rect(ctx, 7,  5,  18, 16, '#0a0518');
  rect(ctx, 6,  4,  2, 18, '#3a1a5a');
  rect(ctx, 24, 4,  2, 18, '#3a1a5a');
  rect(ctx, 7,  4,  18, 2,  '#3a1a5a');

  // FACE deep in shadow
  rect(ctx, 10, 8, 12, 12, '#0a0518');
  rect(ctx, 11, 9, 10, 10, '#100a20');

  // GLOWING CYAN EYES
  rect(ctx, 11, 13, 4, 3,  '#005060');
  rect(ctx, 12, 13, 3, 3,  '#00a0c0');
  rect(ctx, 12, 14, 2, 2,  '#40e0ff');
  rect(ctx, 13, 14, 1, 1,  '#c0ffff');
  rect(ctx, 17, 13, 4, 3,  '#005060');
  rect(ctx, 17, 13, 3, 3,  '#00a0c0');
  rect(ctx, 18, 14, 2, 2,  '#40e0ff');
  rect(ctx, 18, 14, 1, 1,  '#c0ffff');
  rect(ctx, 11, 12, 5, 1,  '#006878');
  rect(ctx, 17, 12, 5, 1,  '#006878');

  // shadowy mouth hint
  rect(ctx, 13, 17, 6, 1,  '#2a1540');

  // hood shadow over sides
  rect(ctx, 8,  7,  5, 8,  '#0a0518');
  rect(ctx, 19, 7,  5, 8,  '#0a0518');

  save(canvas, 'npc_seer.png');
}

// ─── ENEMY: SCORPION 48×48 ───────────────────────────────────────────────────

function generateScorpion() {
  const canvas = createCanvas(48, 48);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 48, 48);

  // tail segments curled upward
  rect(ctx, 32, 30, 6, 6,  '#8a5a20');
  rect(ctx, 33, 31, 4, 4,  '#a06a28');
  rect(ctx, 34, 30, 2, 2,  '#c08838');
  rect(ctx, 36, 22, 6, 10, '#8a5a20');
  rect(ctx, 37, 23, 4, 8,  '#a06a28');
  rect(ctx, 38, 22, 2, 4,  '#c08838');
  rect(ctx, 38, 14, 6, 10, '#8a5a20');
  rect(ctx, 39, 15, 4, 8,  '#a06a28');
  rect(ctx, 40, 14, 2, 4,  '#c08838');
  rect(ctx, 36, 7, 8, 9,   '#8a5a20');
  rect(ctx, 37, 8, 6, 7,   '#a06a28');
  rect(ctx, 38, 7, 4, 4,   '#c08838');
  // stinger
  rect(ctx, 34, 3, 5, 6,   '#c07020');
  rect(ctx, 35, 2, 3, 4,   '#d08030');
  rect(ctx, 36, 1, 2, 3,   '#e09040');
  rect(ctx, 36, 0, 1, 2,   '#ff8000');

  // main body thorax
  rect(ctx, 8,  24, 30, 16, '#8a5a20');
  rect(ctx, 9,  25, 14, 14, '#a06a28');
  rect(ctx, 25, 25, 12, 14, '#704818');
  rect(ctx, 8,  28, 30, 1,  '#604010');
  rect(ctx, 8,  33, 30, 1,  '#604010');
  rect(ctx, 8,  37, 30, 1,  '#604010');
  rect(ctx, 10, 25, 10, 4,  '#b07828');
  rect(ctx, 12, 26, 6,  2,  '#c88838');

  // abdomen front section
  rect(ctx, 12, 18, 22, 10, '#9a6828');
  rect(ctx, 13, 19, 10,  8, '#b07838');
  rect(ctx, 25, 19, 8,   8, '#7a5018');

  // head
  rect(ctx, 10, 14, 18, 10, '#7a5018');
  rect(ctx, 11, 15, 8,   8, '#9a6828');
  rect(ctx, 21, 15, 6,   8, '#5a3808');
  rect(ctx, 12, 15, 5, 4,  '#b07830');

  // RED EYES
  rect(ctx, 12, 16, 3, 3,  '#cc0000');
  rect(ctx, 13, 16, 2, 2,  '#ff2020');
  rect(ctx, 13, 16, 1, 1,  '#ffaaaa');
  rect(ctx, 18, 16, 3, 3,  '#cc0000');
  rect(ctx, 19, 16, 2, 2,  '#ff2020');
  rect(ctx, 19, 16, 1, 1,  '#ffaaaa');

  // PINCERS left
  rect(ctx, 2,  14, 12, 8, '#9a6828');
  rect(ctx, 3,  15, 8,  6, '#b07838');
  rect(ctx, 4,  15, 5,  4, '#c08848');
  rect(ctx, 0,  10, 8,  6, '#8a5818');
  rect(ctx, 1,  11, 6,  4, '#a06828');
  rect(ctx, 2,  11, 4,  3, '#b87830');
  rect(ctx, 2,  20, 8,  5, '#8a5818');
  rect(ctx, 3,  21, 6,  3, '#a06828');
  // right pincer
  rect(ctx, 28, 14, 12, 8, '#9a6828');
  rect(ctx, 29, 15, 8,  6, '#b07838');
  rect(ctx, 32, 10, 8,  6, '#8a5818');
  rect(ctx, 33, 11, 6,  4, '#a06828');
  rect(ctx, 30, 20, 8,  5, '#8a5818');

  // LEGS 4 pairs
  rect(ctx, 8,  26, 2, 8,  '#6a4010');
  rect(ctx, 3,  30, 8, 2,  '#8a5820');
  rect(ctx, 8,  30, 2, 8,  '#6a4010');
  rect(ctx, 3,  34, 8, 2,  '#8a5820');
  rect(ctx, 8,  34, 2, 8,  '#6a4010');
  rect(ctx, 3,  38, 8, 2,  '#8a5820');
  rect(ctx, 8,  38, 2, 6,  '#6a4010');
  rect(ctx, 2,  42, 8, 2,  '#8a5820');
  rect(ctx, 38, 26, 2, 8,  '#6a4010');
  rect(ctx, 37, 30, 8, 2,  '#8a5820');
  rect(ctx, 38, 30, 2, 8,  '#6a4010');
  rect(ctx, 37, 34, 8, 2,  '#8a5820');
  rect(ctx, 38, 34, 2, 8,  '#6a4010');
  rect(ctx, 37, 38, 8, 2,  '#8a5820');
  rect(ctx, 38, 38, 2, 6,  '#6a4010');
  rect(ctx, 38, 42, 8, 2,  '#8a5820');

  save(canvas, 'enemy_scorpion.png');
}

// ─── ENEMY: JACKAL 48×48 ─────────────────────────────────────────────────────

function generateJackal() {
  const canvas = createCanvas(48, 48);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 48, 48);

  // TAIL upright curled
  rect(ctx, 38, 10, 5, 18, '#c8a060');
  rect(ctx, 39, 11, 3, 16, '#d8b070');
  rect(ctx, 41, 8,  4, 10, '#c8a060');
  rect(ctx, 42, 8,  3, 8,  '#d8b070');
  rect(ctx, 43, 7,  3, 5,  '#e0c080');

  // BODY
  rect(ctx, 8,  24, 30, 18, '#c8a060');
  rect(ctx, 9,  25, 14, 16, '#d8b070');
  rect(ctx, 25, 25, 12, 16, '#a88040');
  rect(ctx, 10, 26, 8,  8,  '#e0c080');
  rect(ctx, 10, 36, 20, 6,  '#e8d0a0');
  rect(ctx, 12, 37, 16, 4,  '#f0dab0');

  // NECK
  rect(ctx, 12, 16, 14, 12, '#c8a060');
  rect(ctx, 13, 17, 8,  10, '#d8b070');
  rect(ctx, 22, 17, 4,  10, '#a88040');

  // HEAD
  rect(ctx, 8,  8,  20, 16, '#c8a060');
  rect(ctx, 9,  9,  10, 14, '#d8b070');
  rect(ctx, 20, 9,  8,  14, '#a88040');
  rect(ctx, 10, 10, 8,  6,  '#e0c080');

  // SNOUT
  rect(ctx, 4,  14, 14, 10, '#8a6030');
  rect(ctx, 5,  15, 8,  8,  '#a07040');
  rect(ctx, 6,  15, 5,  6,  '#b07848');
  rect(ctx, 4,  14, 6, 4,   '#2a1808');
  rect(ctx, 5,  14, 4, 3,   '#3a2010');
  rect(ctx, 6,  14, 2, 2,   '#1a0a00');

  // BARED TEETH
  rect(ctx, 4,  21, 16, 4,  '#2a1808');
  rect(ctx, 5,  21, 3,  3,  '#f0f0f0');
  rect(ctx, 9,  21, 3,  3,  '#f0f0f0');
  rect(ctx, 13, 21, 3,  3,  '#f0f0f0');
  rect(ctx, 5,  21, 2,  4,  '#f8f8f8');
  rect(ctx, 14, 21, 2,  4,  '#f8f8f8');

  // FIERCE EYES
  rect(ctx, 18, 10, 5, 5,   '#5a3000');
  rect(ctx, 19, 11, 4, 4,   '#c87020');
  rect(ctx, 20, 11, 3, 3,   '#e09030');
  rect(ctx, 20, 12, 2, 2,   '#1a1000');
  rect(ctx, 21, 11, 1, 1,   '#ffffff');
  rect(ctx, 18, 9,  6, 2,   '#5a3010');

  // EARS pointed up
  rect(ctx, 8,  2,  6, 8,   '#c8a060');
  rect(ctx, 9,  2,  4, 6,   '#d8b070');
  rect(ctx, 10, 3,  2, 5,   '#f0b080');
  rect(ctx, 22, 2,  6, 8,   '#c8a060');
  rect(ctx, 23, 2,  4, 6,   '#d8b070');
  rect(ctx, 24, 3,  2, 5,   '#f0b080');

  // FRONT LEGS
  rect(ctx, 10, 36, 6, 12, '#b89050');
  rect(ctx, 11, 37, 4, 10, '#c8a060');
  rect(ctx, 22, 36, 6, 12, '#b89050');
  rect(ctx, 23, 37, 4, 10, '#c8a060');
  rect(ctx, 9,  45, 8, 3,  '#8a6030');
  rect(ctx, 10, 46, 6, 2,  '#a07040');
  rect(ctx, 21, 45, 8, 3,  '#8a6030');
  rect(ctx, 22, 46, 6, 2,  '#a07040');

  // BACK LEGS
  rect(ctx, 30, 34, 6, 13, '#b89050');
  rect(ctx, 31, 35, 4, 11, '#c8a060');
  rect(ctx, 28, 45, 10, 3, '#8a6030');
  rect(ctx, 30, 46, 8,  2, '#a07040');

  save(canvas, 'enemy_jackal.png');
}

// ─── ENEMY: BRIGAND 48×48 ────────────────────────────────────────────────────

function generateBrigand() {
  const canvas = createCanvas(48, 48);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 48, 48);

  // boots
  rect(ctx, 10, 40, 8,  7,  '#1a1008');
  rect(ctx, 11, 41, 6,  6,  '#2a2010');
  rect(ctx, 28, 40, 8,  7,  '#1a1008');
  rect(ctx, 29, 41, 6,  6,  '#2a2010');

  // legs
  rect(ctx, 10, 28, 10, 14, '#1a1a2a');
  rect(ctx, 11, 29, 8,  12, '#2a2a3a');
  rect(ctx, 28, 28, 10, 14, '#1a1a2a');
  rect(ctx, 29, 29, 8,  12, '#2a2a3a');

  // cloak dark
  rect(ctx, 4,  14, 40, 30, '#0a0a18');
  rect(ctx, 5,  15, 18, 28, '#1a1a28');
  rect(ctx, 26, 15, 16, 28, '#080810');
  rect(ctx, 7,  18, 4,  22, '#1e1e2e');
  rect(ctx, 12, 16, 4,  24, '#1e1e2e');
  rect(ctx, 30, 18, 4,  22, '#1e1e2e');
  rect(ctx, 4,  14, 2,  30, '#303048');
  rect(ctx, 42, 14, 2,  30, '#303048');

  // RAISED SCIMITAR right arm up
  rect(ctx, 34, 4,  8,  24, '#1a1a28');
  rect(ctx, 35, 5,  6,  22, '#2a2a38');
  rect(ctx, 34, 4,  8,  6,  '#8a5030');
  rect(ctx, 35, 5,  6,  4,  '#9a6040');
  // sword handle
  rect(ctx, 37, 0,  4,  8,  '#5a3010');
  rect(ctx, 38, 0,  2,  7,  '#7a4820');
  // crossguard
  rect(ctx, 34, 7,  10, 3,  '#c0a020');
  rect(ctx, 35, 7,  8,  2,  '#e0c030');
  // blade curved
  rect(ctx, 38, 8,  8,  3,  '#d0d8e0');
  rect(ctx, 39, 9,  9,  2,  '#e8f0f8');
  rect(ctx, 40, 10, 6,  4,  '#d0d8e0');
  rect(ctx, 41, 12, 5,  4,  '#c8d0d8');
  rect(ctx, 42, 14, 4,  4,  '#c0c8d0');
  rect(ctx, 43, 16, 3,  3,  '#d8e0e8');
  rect(ctx, 46, 8,  2, 12,  '#f8ffff');
  rect(ctx, 45, 10, 1,  8,  '#e0f0f8');

  // left arm down
  rect(ctx, 6,  18, 8, 16, '#1a1a28');
  rect(ctx, 7,  19, 6, 14, '#2a2a38');
  rect(ctx, 6,  32, 8,  6, '#8a5030');

  // torso
  rect(ctx, 14, 14, 20, 16, '#1a1a28');
  rect(ctx, 15, 15, 10, 14, '#2a2a38');

  // neck
  rect(ctx, 20, 10, 8,  6,  '#8a5030');

  // HEAD
  rect(ctx, 16, 4, 16, 14, '#8a5030');
  rect(ctx, 17, 5, 8,  12, '#9a6040');
  rect(ctx, 25, 5, 6,  12, '#783818');
  rect(ctx, 18, 6, 6,  6,  '#aa7050');

  // RED FACE MASK
  rect(ctx, 14, 12, 20, 8,  '#cc1010');
  rect(ctx, 15, 13, 18, 6,  '#dd2020');
  rect(ctx, 16, 13, 8,  6,  '#ee3030');
  rect(ctx, 28, 13, 6,  6,  '#aa0808');
  rect(ctx, 15, 16, 18, 1,  '#bb0a0a');
  rect(ctx, 15, 14, 18, 1,  '#ff4040');

  // EYES dangerous slit
  rect(ctx, 17, 8,  5, 4,   '#1a0808');
  rect(ctx, 18, 9,  4, 3,   '#c84010');
  rect(ctx, 19, 9,  2, 2,   '#e06020');
  rect(ctx, 19, 10, 2, 1,   '#080000');
  rect(ctx, 20, 9,  1, 1,   '#ffffff');
  rect(ctx, 26, 8,  5, 4,   '#1a0808');
  rect(ctx, 27, 9,  4, 3,   '#c84010');
  rect(ctx, 28, 9,  2, 2,   '#e06020');
  rect(ctx, 28, 10, 2, 1,   '#080000');
  rect(ctx, 29, 9,  1, 1,   '#ffffff');
  rect(ctx, 16, 7,  6, 2,   '#2a0808');
  rect(ctx, 26, 7,  6, 2,   '#2a0808');

  // hood
  rect(ctx, 12, 2, 24, 10, '#0a0a18');
  rect(ctx, 13, 2, 12,  8, '#1a1a28');
  rect(ctx, 26, 3, 10,  7, '#080810');
  rect(ctx, 12, 2,  3, 10, '#252535');
  rect(ctx, 33, 2,  3, 10, '#252535');

  save(canvas, 'enemy_brigand.png');
}

// ─── ENEMY: GHOUL 48×48 ──────────────────────────────────────────────────────

function generateGhoul() {
  const canvas = createCanvas(48, 48);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 48, 48);

  // feet bone stumps
  rect(ctx, 10, 42, 8, 5,  '#e0d0b0');
  rect(ctx, 11, 43, 6, 4,  '#f0e0c0');
  rect(ctx, 30, 42, 8, 5,  '#e0d0b0');
  rect(ctx, 31, 43, 6, 4,  '#f0e0c0');

  // leg wrappings
  rect(ctx, 10, 28, 8,  16, '#a09070');
  rect(ctx, 11, 29, 6,  14, '#b0a080');
  rect(ctx, 30, 28, 8,  16, '#a09070');
  rect(ctx, 31, 29, 6,  14, '#b0a080');
  rect(ctx, 12, 32, 3, 4,  '#f0e0c0');
  rect(ctx, 33, 35, 3, 4,  '#f0e0c0');
  rect(ctx, 10, 28, 2, 3,  '#808060');
  rect(ctx, 16, 30, 2, 4,  '#808060');
  rect(ctx, 30, 33, 2, 3,  '#808060');
  rect(ctx, 36, 28, 2, 5,  '#808060');

  // torso tattered wrappings
  rect(ctx, 8,  14, 32, 18, '#a09070');
  rect(ctx, 9,  15, 14, 16, '#b0a080');
  rect(ctx, 25, 15, 14, 16, '#807060');
  // ribs showing
  rect(ctx, 12, 16, 4, 1,  '#f0e0c0');
  rect(ctx, 18, 17, 4, 1,  '#f0e0c0');
  rect(ctx, 12, 20, 4, 1,  '#f0e0c0');
  rect(ctx, 18, 21, 4, 1,  '#f0e0c0');
  rect(ctx, 12, 24, 4, 1,  '#f0e0c0');
  rect(ctx, 18, 25, 4, 1,  '#e0d0b0');
  rect(ctx, 28, 16, 4, 1,  '#f0e0c0');
  rect(ctx, 32, 20, 4, 1,  '#f0e0c0');
  rect(ctx, 28, 24, 4, 1,  '#f0e0c0');
  rect(ctx, 16, 19, 3, 3,  '#2a2010');
  rect(ctx, 24, 22, 3, 3,  '#2a2010');
  rect(ctx, 32, 18, 3, 2,  '#2a2010');

  // arms skeletal reaching
  rect(ctx, 2,  12, 8,  16, '#b0a080');
  rect(ctx, 3,  13, 6,  14, '#c0b090');
  rect(ctx, 4,  13, 4,  12, '#d0c0a0');
  rect(ctx, 0,  10, 10, 6,  '#e0d0b0');
  rect(ctx, 1,  11, 8,  4,  '#f0e0c0');
  rect(ctx, 1,  8,  2,  6,  '#f0e0c0');
  rect(ctx, 4,  7,  2,  6,  '#f0e0c0');
  rect(ctx, 7,  9,  2,  5,  '#f0e0c0');
  rect(ctx, 1,  8,  1,  3,  '#ffffff');
  rect(ctx, 4,  7,  1,  3,  '#ffffff');
  rect(ctx, 38, 12, 8,  16, '#b0a080');
  rect(ctx, 39, 13, 6,  14, '#c0b090');
  rect(ctx, 40, 13, 4,  12, '#d0c0a0');
  rect(ctx, 38, 10, 10, 6,  '#e0d0b0');
  rect(ctx, 39, 11, 8,  4,  '#f0e0c0');
  rect(ctx, 39, 8,  2,  6,  '#f0e0c0');
  rect(ctx, 43, 7,  2,  6,  '#f0e0c0');
  rect(ctx, 46, 9,  2,  5,  '#f0e0c0');

  // neck bones
  rect(ctx, 20, 10, 8,  6,  '#c8b890');
  rect(ctx, 21, 10, 6,  4,  '#d8c8a0');

  // skull head
  rect(ctx, 14, 2, 20, 16, '#d8c8a8');
  rect(ctx, 15, 3, 10, 14, '#e8d8b8');
  rect(ctx, 26, 3,  8, 14, '#c0b090');
  rect(ctx, 16, 4,  6,  6, '#f0e8d0');
  rect(ctx, 14, 6, 4,  6,  '#b0a080');
  rect(ctx, 30, 6, 4,  6,  '#b0a080');
  rect(ctx, 14, 12, 4, 4,  '#c8b890');
  rect(ctx, 30, 12, 4, 4,  '#c8b890');

  // GLOWING GREEN EYES
  rect(ctx, 16, 8,  6, 5,  '#003a00');
  rect(ctx, 17, 8,  4, 5,  '#00aa00');
  rect(ctx, 17, 9,  4, 4,  '#00dd00');
  rect(ctx, 18, 9,  3, 3,  '#80ff80');
  rect(ctx, 19, 10, 1, 1,  '#ffffff');
  rect(ctx, 15, 7,  8, 1,  '#004400');
  rect(ctx, 15, 13, 8, 1,  '#004400');
  rect(ctx, 14, 8,  2, 5,  '#004400');
  rect(ctx, 23, 8,  2, 5,  '#004400');
  rect(ctx, 26, 8,  6, 5,  '#003a00');
  rect(ctx, 27, 8,  4, 5,  '#00aa00');
  rect(ctx, 27, 9,  4, 4,  '#00dd00');
  rect(ctx, 28, 9,  3, 3,  '#80ff80');
  rect(ctx, 29, 10, 1, 1,  '#ffffff');
  rect(ctx, 25, 7,  8, 1,  '#004400');
  rect(ctx, 25, 13, 8, 1,  '#004400');
  rect(ctx, 24, 8,  2, 5,  '#004400');
  rect(ctx, 33, 8,  2, 5,  '#004400');

  // nose cavity hollow
  rect(ctx, 22, 12, 4, 4,  '#503820');
  rect(ctx, 23, 12, 2, 3,  '#2a1808');

  // jaw teeth grin
  rect(ctx, 15, 16, 18, 4,  '#d0c0a0');
  rect(ctx, 15, 16, 18, 2,  '#1a0a00');
  rect(ctx, 16, 16, 3, 2,  '#f0f0e8');
  rect(ctx, 20, 16, 3, 2,  '#f0f0e8');
  rect(ctx, 24, 16, 3, 2,  '#f0f0e8');
  rect(ctx, 28, 16, 3, 2,  '#f0f0e8');
  rect(ctx, 17, 16, 1, 1,  '#ffffff');
  rect(ctx, 21, 16, 1, 1,  '#ffffff');
  rect(ctx, 25, 16, 1, 1,  '#ffffff');
  rect(ctx, 29, 16, 1, 1,  '#ffffff');

  // tattered fabric hanging
  rect(ctx, 4,  14, 6, 12, '#706050');
  rect(ctx, 5,  15, 4, 10, '#807060');
  rect(ctx, 38, 14, 6, 12, '#706050');
  rect(ctx, 39, 15, 4, 10, '#807060');

  save(canvas, 'enemy_ghoul.png');
}

// ─── ENEMY: FIRE ELEMENTAL 48×48 ─────────────────────────────────────────────

function generateFireElemental() {
  const canvas = createCanvas(48, 48);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 48, 48);

  rect(ctx, 8,  38, 32, 8,  '#1a0800');

  // LEGS fire columns
  rect(ctx, 8,  30, 12, 16, '#ff4000');
  rect(ctx, 9,  31, 10, 14, '#ff6000');
  rect(ctx, 10, 32, 8,  12, '#ff8000');
  rect(ctx, 11, 33, 6,  10, '#ffa000');
  rect(ctx, 12, 35, 4,  7,  '#ffd000');
  rect(ctx, 13, 37, 2,  5,  '#ffffff');
  rect(ctx, 8,  28, 4,  6,  '#ff3000');
  rect(ctx, 9,  26, 3,  5,  '#ff5000');
  rect(ctx, 14, 27, 4,  6,  '#ff3000');
  rect(ctx, 15, 25, 3,  5,  '#ff5000');
  rect(ctx, 28, 30, 12, 16, '#ff4000');
  rect(ctx, 29, 31, 10, 14, '#ff6000');
  rect(ctx, 30, 32, 8,  12, '#ff8000');
  rect(ctx, 31, 33, 6,  10, '#ffa000');
  rect(ctx, 32, 35, 4,  7,  '#ffd000');
  rect(ctx, 33, 37, 2,  5,  '#ffffff');
  rect(ctx, 28, 28, 4,  6,  '#ff3000');
  rect(ctx, 29, 26, 3,  5,  '#ff5000');
  rect(ctx, 34, 27, 4,  6,  '#ff3000');
  rect(ctx, 35, 25, 3,  5,  '#ff5000');

  // BODY central fire mass
  rect(ctx, 10, 14, 28, 22, '#ff3000');
  rect(ctx, 11, 15, 26, 20, '#ff5000');
  rect(ctx, 12, 16, 24, 18, '#ff7000');
  rect(ctx, 14, 18, 20, 14, '#ff9000');
  rect(ctx, 16, 20, 16, 10, '#ffb000');
  rect(ctx, 18, 22, 12, 6,  '#ffd000');
  rect(ctx, 20, 23, 8,  4,  '#ffffff');

  // ARMS fire tendrils left
  rect(ctx, 2,  12, 12, 14, '#ff3000');
  rect(ctx, 3,  13, 10, 12, '#ff5000');
  rect(ctx, 4,  14, 8,  10, '#ff7000');
  rect(ctx, 5,  16, 6,  8,  '#ff9000');
  rect(ctx, 0,  8,  10, 8,  '#ff3000');
  rect(ctx, 1,  9,  8,  6,  '#ff5000');
  rect(ctx, 2,  10, 6,  5,  '#ff7000');
  rect(ctx, 1,  5,  3,  6,  '#ff4000');
  rect(ctx, 2,  3,  2,  5,  '#ff6000');
  rect(ctx, 5,  4,  3,  6,  '#ff4000');
  rect(ctx, 6,  2,  2,  5,  '#ff6000');
  rect(ctx, 8,  6,  3,  5,  '#ff4000');
  rect(ctx, 9,  4,  2,  4,  '#ff6000');
  // right arm
  rect(ctx, 34, 12, 12, 14, '#ff3000');
  rect(ctx, 35, 13, 10, 12, '#ff5000');
  rect(ctx, 36, 14, 8,  10, '#ff7000');
  rect(ctx, 37, 16, 6,  8,  '#ff9000');
  rect(ctx, 38, 8,  10, 8,  '#ff3000');
  rect(ctx, 39, 9,  8,  6,  '#ff5000');
  rect(ctx, 40, 10, 6,  5,  '#ff7000');
  rect(ctx, 38, 5,  3,  6,  '#ff4000');
  rect(ctx, 39, 3,  2,  5,  '#ff6000');
  rect(ctx, 42, 4,  3,  6,  '#ff4000');
  rect(ctx, 43, 2,  2,  5,  '#ff6000');
  rect(ctx, 45, 6,  3,  5,  '#ff4000');
  rect(ctx, 46, 4,  2,  4,  '#ff6000');

  // HEAD crown of flames
  rect(ctx, 12, 2, 24, 16, '#ff3000');
  rect(ctx, 13, 3, 22, 14, '#ff5000');
  rect(ctx, 14, 4, 20, 12, '#ff7000');
  rect(ctx, 16, 6, 16, 9,  '#ff9000');
  rect(ctx, 18, 8, 12, 6,  '#ffb000');
  rect(ctx, 20, 9, 8,  4,  '#ffd000');
  // crown spikes
  rect(ctx, 12, 0, 4,  4,  '#ff2000');
  rect(ctx, 13, 0, 3,  3,  '#ff5000');
  rect(ctx, 18, 0, 4,  5,  '#ff2000');
  rect(ctx, 19, 0, 2,  4,  '#ff6000');
  rect(ctx, 24, 0, 4,  4,  '#ff2000');
  rect(ctx, 25, 0, 3,  3,  '#ff5000');
  rect(ctx, 30, 0, 4,  4,  '#ff2000');
  rect(ctx, 31, 0, 3,  3,  '#ff5000');

  // VOID EYES black holes
  rect(ctx, 16, 8,  6, 5,  '#000000');
  rect(ctx, 17, 9,  4, 4,  '#000000');
  rect(ctx, 26, 8,  6, 5,  '#000000');
  rect(ctx, 27, 9,  4, 4,  '#000000');
  // bright orange ring around void
  rect(ctx, 15, 7,  8, 1,  '#ffcc00');
  rect(ctx, 15, 13, 8, 1,  '#ffcc00');
  rect(ctx, 14, 8,  2, 5,  '#ffcc00');
  rect(ctx, 22, 8,  2, 5,  '#ffcc00');
  rect(ctx, 25, 7,  8, 1,  '#ffcc00');
  rect(ctx, 25, 13, 8, 1,  '#ffcc00');
  rect(ctx, 24, 8,  2, 5,  '#ffcc00');
  rect(ctx, 32, 8,  2, 5,  '#ffcc00');

  // mouth dark void with orange rim
  rect(ctx, 18, 12, 12, 3,  '#000000');
  rect(ctx, 18, 12, 12, 1,  '#ff8000');
  rect(ctx, 18, 14, 12, 1,  '#ff8000');
  rect(ctx, 18, 12, 1,  3,  '#ff8000');
  rect(ctx, 29, 12, 1,  3,  '#ff8000');

  save(canvas, 'enemy_fire.png');
}

// ─── PORTRAITS 96×96 with gold border ────────────────────────────────────────

function goldBorder(ctx, w, h) {
  rect(ctx, 0, 0, w, h, '#0a0808');
  rect(ctx, 0, 0, w, 4,  '#c8a020');
  rect(ctx, 0, h-4, w, 4, '#c8a020');
  rect(ctx, 0, 0, 4, h,  '#c8a020');
  rect(ctx, w-4, 0, 4, h, '#c8a020');
  rect(ctx, 2, 2, w-4, 2,  '#f0d040');
  rect(ctx, 2, h-4, w-4, 2, '#f0d040');
  rect(ctx, 2, 2, 2, h-4,  '#f0d040');
  rect(ctx, w-4, 2, 2, h-4, '#f0d040');
  rect(ctx, 5, 5, w-10, 2, '#805000');
  rect(ctx, 5, h-7, w-10, 2, '#805000');
  rect(ctx, 5, 5, 2, h-10, '#805000');
  rect(ctx, w-7, 5, 2, h-10, '#805000');
  // corner ornaments
  rect(ctx, 0, 0, 10, 10, '#e0b830');
  rect(ctx, w-10, 0, 10, 10, '#e0b830');
  rect(ctx, 0, h-10, 10, 10, '#e0b830');
  rect(ctx, w-10, h-10, 10, 10, '#e0b830');
  rect(ctx, 2, 2, 6, 6, '#f0d040');
  rect(ctx, w-8, 2, 6, 6, '#f0d040');
  rect(ctx, 2, h-8, 6, 6, '#f0d040');
  rect(ctx, w-8, h-8, 6, 6, '#f0d040');
  // portrait bg
  rect(ctx, 8, 8, w-16, h-16, '#1a1410');
}

function generatePortraitGuard() {
  const canvas = createCanvas(96, 96);
  const ctx = canvas.getContext('2d');
  goldBorder(ctx, 96, 96);

  const bx = 8, by = 8;
  rect(ctx, bx, by, 80, 80, '#1e1c28');
  rect(ctx, bx, by, 40, 80, '#282430');

  // SHOULDERS armour
  rect(ctx, bx,    by+56, 80, 24, '#5a6878');
  rect(ctx, bx,    by+57, 40, 22, '#7a8898');
  rect(ctx, bx+42, by+57, 38, 22, '#4a5868');
  rect(ctx, bx+2,  by+56, 18, 8,  '#8090a0');
  rect(ctx, bx+60, by+56, 18, 8,  '#8090a0');
  rect(ctx, bx+4,  by+57, 14, 6,  '#a0b0c0');
  rect(ctx, bx+62, by+57, 14, 6,  '#a0b0c0');
  for (let ry = by+64; ry < by+80; ry += 4) {
    for (let rx = bx+2; rx < bx+78; rx += 4) {
      rect(ctx, rx, ry, 2, 2, '#6878a0');
    }
  }

  // NECK
  rect(ctx, bx+30, by+46, 20, 14, '#5a4035');
  rect(ctx, bx+31, by+47, 10, 12, '#6a5040');
  rect(ctx, bx+42, by+47, 8,  12, '#4a3025');

  // HEAD dark skin
  rect(ctx, bx+14, by+12, 52, 46, '#4a3028');
  rect(ctx, bx+15, by+13, 26, 44, '#5a4035');
  rect(ctx, bx+42, by+13, 24, 44, '#3a2018');
  rect(ctx, bx+20, by+16, 18, 20, '#6a5040');

  // EYES stern
  rect(ctx, bx+18, by+28, 14, 10, '#2a1808');
  rect(ctx, bx+19, by+29, 12, 8,  '#c87020');
  rect(ctx, bx+20, by+30, 10, 6,  '#d88030');
  rect(ctx, bx+22, by+31, 6,  4,  '#1a0808');
  rect(ctx, bx+24, by+30, 2,  2,  '#ffffff');
  rect(ctx, bx+44, by+28, 14, 10, '#2a1808');
  rect(ctx, bx+45, by+29, 12, 8,  '#c87020');
  rect(ctx, bx+46, by+30, 10, 6,  '#d88030');
  rect(ctx, bx+48, by+31, 6,  4,  '#1a0808');
  rect(ctx, bx+50, by+30, 2,  2,  '#ffffff');
  rect(ctx, bx+16, by+26, 18, 4,  '#2a1808');
  rect(ctx, bx+42, by+26, 18, 4,  '#2a1808');
  rect(ctx, bx+16, by+24, 18, 2,  '#3a2818');

  // NOSE broad
  rect(ctx, bx+36, by+36, 8, 10, '#4a3028');
  rect(ctx, bx+37, by+37, 6, 8,  '#5a3830');
  rect(ctx, bx+34, by+42, 12, 4, '#3a2018');

  // MOUTH stern
  rect(ctx, bx+26, by+50, 24, 5, '#2a1808');
  rect(ctx, bx+27, by+50, 22, 3, '#3a2818');
  rect(ctx, bx+28, by+51, 20, 2, '#1a0808');

  // jaw
  rect(ctx, bx+14, by+48, 10, 10, '#3a2018');
  rect(ctx, bx+62, by+48, 10, 10, '#3a2018');

  // HELMET steel
  rect(ctx, bx+10, by,    60, 24, '#7088a0');
  rect(ctx, bx+11, by+1,  30, 10, '#90a8c0');
  rect(ctx, bx+44, by+1,  26, 10, '#5878a0');
  rect(ctx, bx+12, by+2,  20, 6,  '#a8c0d8');
  rect(ctx, bx+10, by+16, 10, 18, '#6080a0');
  rect(ctx, bx+60, by+16, 10, 18, '#6080a0');
  rect(ctx, bx+11, by+17, 8,  16, '#7090b0');
  rect(ctx, bx+61, by+17, 8,  16, '#7090b0');
  rect(ctx, bx+38, by+12, 4, 20, '#6080a0');
  rect(ctx, bx+39, by+12, 2, 18, '#90b0d0');
  rect(ctx, bx+10, by+16, 60, 4,  '#9ab0c8');
  rect(ctx, bx+11, by+17, 58, 2,  '#b0c8e0');
  // RED PLUME
  rect(ctx, bx+26, by,    18, 4,  '#cc0000');
  rect(ctx, bx+24, by,    22, 3,  '#ee2020');
  rect(ctx, bx+22, by+1,  26, 2,  '#cc0000');
  rect(ctx, bx+26, by+3,  18, 6,  '#aa0000');

  save(canvas, 'portrait_guard.png');
}

function generatePortraitInnkeeper() {
  const canvas = createCanvas(96, 96);
  const ctx = canvas.getContext('2d');
  goldBorder(ctx, 96, 96);

  const bx = 8, by = 8;
  rect(ctx, bx, by, 80, 80, '#2a2010');
  rect(ctx, bx, by, 80, 40, '#1a1508');

  // SHOULDERS wide portly blue shirt
  rect(ctx, bx,    by+50, 80, 30, '#1a3a6a');
  rect(ctx, bx,    by+51, 40, 28, '#2a4a8a');
  rect(ctx, bx+42, by+51, 38, 28, '#0a2a5a');
  // apron
  rect(ctx, bx+20, by+50, 40, 30, '#e8e8e0');
  rect(ctx, bx+21, by+51, 38, 28, '#f8f8f0');
  rect(ctx, bx+20, by+50, 4,  30, '#d0d0c8');
  rect(ctx, bx+56, by+50, 4,  30, '#d0d0c8');

  // NECK double chin
  rect(ctx, bx+26, by+42, 28, 16, '#e0b888');
  rect(ctx, bx+27, by+43, 14, 14, '#f0c898');
  rect(ctx, bx+42, by+43, 12, 14, '#d0a878');
  rect(ctx, bx+20, by+52, 40, 6,  '#e8c090');
  rect(ctx, bx+22, by+53, 36, 4,  '#f0c898');

  // HEAD round jolly
  rect(ctx, bx+12, by+10, 56, 46, '#e0b888');
  rect(ctx, bx+13, by+11, 28, 44, '#f0c898');
  rect(ctx, bx+42, by+11, 26, 44, '#c8a070');
  rect(ctx, bx+18, by+14, 20, 18, '#f8d8b0');

  // CHUBBY CHEEKS rosy
  rect(ctx, bx+12, by+36, 16, 16, '#f0a880');
  rect(ctx, bx+14, by+37, 12, 14, '#f8b890');
  rect(ctx, bx+68, by+36, 16, 16, '#f0a880');
  rect(ctx, bx+62, by+37, 12, 14, '#f8b890');

  // EYES warm smiling
  rect(ctx, bx+22, by+26, 14, 10, '#2a1808');
  rect(ctx, bx+23, by+27, 12, 8,  '#6a4010');
  rect(ctx, bx+24, by+28, 10, 6,  '#4a2a08');
  rect(ctx, bx+26, by+29, 6,  4,  '#2a1000');
  rect(ctx, bx+28, by+28, 2,  2,  '#ffffff');
  rect(ctx, bx+20, by+36, 18, 3,  '#c87858');
  rect(ctx, bx+50, by+26, 14, 10, '#2a1808');
  rect(ctx, bx+51, by+27, 12, 8,  '#6a4010');
  rect(ctx, bx+52, by+28, 10, 6,  '#4a2a08');
  rect(ctx, bx+54, by+29, 6,  4,  '#2a1000');
  rect(ctx, bx+56, by+28, 2,  2,  '#ffffff');
  rect(ctx, bx+48, by+36, 18, 3,  '#c87858');

  // NOSE big round
  rect(ctx, bx+38, by+34, 10, 10, '#d09868');
  rect(ctx, bx+39, by+35, 8,  8,  '#e0a878');
  rect(ctx, bx+40, by+35, 6,  6,  '#f0b888');
  rect(ctx, bx+36, by+40, 14, 4,  '#c07858');

  // BIG WARM SMILE
  rect(ctx, bx+22, by+44, 32, 8,  '#c06040');
  rect(ctx, bx+23, by+44, 30, 6,  '#e07850');
  rect(ctx, bx+24, by+44, 28, 4,  '#f88060');
  rect(ctx, bx+24, by+46, 28, 3,  '#c04828');
  rect(ctx, bx+26, by+44, 24, 4,  '#f8f0e0');
  rect(ctx, bx+28, by+44, 20, 3,  '#ffffff');

  // MUSTACHE
  rect(ctx, bx+22, by+42, 32, 5,  '#4a2808');
  rect(ctx, bx+24, by+42, 28, 3,  '#6a4020');
  rect(ctx, bx+26, by+43, 24, 2,  '#8a5830');
  rect(ctx, bx+22, by+44, 6,  3,  '#3a1808');
  rect(ctx, bx+48, by+44, 6,  3,  '#3a1808');

  // WHITE TURBAN large
  rect(ctx, bx+8,  by,    64, 18, '#f0f0f0');
  rect(ctx, bx+10, by,    60, 8,  '#ffffff');
  rect(ctx, bx+8,  by+14, 64, 6,  '#e0e0e0');
  for (let i = 0; i < 5; i++) {
    rect(ctx, bx+10, by+i*3, 60, 1, '#d8d8d8');
  }
  rect(ctx, bx+66, by+2, 10, 14, '#ffffff');
  rect(ctx, bx+68, by+3, 8,  10, '#f0f0f0');
  rect(ctx, bx+70, by+4, 6,  8,  '#e0e0e0');

  save(canvas, 'portrait_innkeeper.png');
}

function generatePortraitMerchant() {
  const canvas = createCanvas(96, 96);
  const ctx = canvas.getContext('2d');
  goldBorder(ctx, 96, 96);

  const bx = 8, by = 8;
  rect(ctx, bx, by, 80, 80, '#201808');

  // SHOULDERS green robes
  rect(ctx, bx,    by+52, 80, 28, '#1a5020');
  rect(ctx, bx,    by+53, 40, 26, '#2a6028');
  rect(ctx, bx+42, by+53, 38, 26, '#103818');
  rect(ctx, bx+0,  by+52, 80, 3,  '#c0900c');
  rect(ctx, bx+2,  by+52, 76, 2,  '#e0b020');
  rect(ctx, bx+30, by+52, 16, 28, '#1a3818');
  rect(ctx, bx+34, by+52, 8,  28, '#c0900c');

  // NECK thin
  rect(ctx, bx+34, by+44, 12, 12, '#c8a070');
  rect(ctx, bx+35, by+45, 8,  10, '#d8b080');

  // HEAD lean angular
  rect(ctx, bx+18, by+12, 44, 42, '#c8a070');
  rect(ctx, bx+19, by+13, 22, 40, '#d8b080');
  rect(ctx, bx+42, by+13, 20, 40, '#a88050');
  rect(ctx, bx+24, by+16, 14, 16, '#e0c090');
  // gaunt cheeks
  rect(ctx, bx+18, by+34, 12, 14, '#b08050');
  rect(ctx, bx+50, by+34, 12, 14, '#b08050');
  rect(ctx, bx+18, by+35, 10, 12, '#c09060');
  rect(ctx, bx+52, by+35, 8,  12, '#c09060');

  // EYES calculating narrow
  rect(ctx, bx+22, by+26, 16, 8,  '#1a0808');
  rect(ctx, bx+23, by+27, 14, 6,  '#4a2808');
  rect(ctx, bx+24, by+27, 12, 5,  '#8a5020');
  rect(ctx, bx+26, by+28, 8,  3,  '#1a0808');
  rect(ctx, bx+28, by+27, 2,  2,  '#d0a040');
  rect(ctx, bx+42, by+26, 16, 8,  '#1a0808');
  rect(ctx, bx+43, by+27, 14, 6,  '#4a2808');
  rect(ctx, bx+44, by+27, 12, 5,  '#8a5020');
  rect(ctx, bx+46, by+28, 8,  3,  '#1a0808');
  rect(ctx, bx+50, by+27, 2,  2,  '#d0a040');
  // sharp calculating brows
  rect(ctx, bx+20, by+22, 20, 5,  '#3a2010');
  rect(ctx, bx+20, by+22, 4,  3,  '#5a3820');
  rect(ctx, bx+40, by+22, 20, 5,  '#3a2010');
  rect(ctx, bx+56, by+22, 4,  3,  '#5a3820');

  // NOSE long hooked
  rect(ctx, bx+38, by+34, 6, 14, '#b08050');
  rect(ctx, bx+39, by+35, 4, 12, '#c09060');
  rect(ctx, bx+36, by+46, 10, 4, '#a07040');

  // THIN MOUTH pursed
  rect(ctx, bx+28, by+50, 20, 4,  '#6a3818');
  rect(ctx, bx+29, by+50, 18, 3,  '#7a4828');
  rect(ctx, bx+30, by+51, 16, 2,  '#9a6040');

  // GOATEE
  rect(ctx, bx+32, by+54, 12, 6,  '#2a1808');
  rect(ctx, bx+33, by+54, 10, 5,  '#3a2010');
  rect(ctx, bx+34, by+55, 8,  4,  '#4a2818');
  rect(ctx, bx+36, by+58, 4,  4,  '#2a1000');
  rect(ctx, bx+37, by+60, 2,  4,  '#1a0800');

  // RED FEZ large
  rect(ctx, bx+18, by,    44, 16, '#cc1010');
  rect(ctx, bx+20, by,    40, 8,  '#ee2020');
  rect(ctx, bx+18, by+10, 44, 6,  '#aa0808');
  rect(ctx, bx+14, by+14, 52, 4,  '#880606');
  rect(ctx, bx+16, by+14, 48, 3,  '#aa0808');
  // tassel
  rect(ctx, bx+40, by,    6,  6,  '#1a0808');
  rect(ctx, bx+38, by+4,  10, 3,  '#1a0808');
  rect(ctx, bx+56, by,    4,  16, '#1a0808');
  rect(ctx, bx+57, by+2,  2,  14, '#2a1010');

  save(canvas, 'portrait_merchant.png');
}

function generatePortraitSeer() {
  const canvas = createCanvas(96, 96);
  const ctx = canvas.getContext('2d');
  goldBorder(ctx, 96, 96);

  const bx = 8, by = 8;
  // STARFIELD background
  rect(ctx, bx, by, 80, 80, '#030008');
  // scattered stars
  const stars = [
    [12,10],[25,14],[40,8],[55,12],[70,9],[15,22],[32,19],[48,25],[65,18],[75,22],
    [10,35],[28,30],[45,38],[60,32],[72,36],[14,48],[30,44],[50,50],[68,46],[76,40],
    [18,60],[35,55],[52,62],[70,58],[12,70],[25,65],[42,72],[60,68],[74,64],[16,78],
  ];
  stars.forEach(([sx, sy], i) => {
    const c = (i % 3 === 0) ? '#ffffff' : (i % 3 === 1) ? '#aaaacc' : '#8888aa';
    rect(ctx, bx+sx, by+sy, 1, 1, c);
  });
  rect(ctx, bx+10, by+14, 2, 2, '#ffffff');
  rect(ctx, bx+60, by+10, 2, 2, '#ddddff');
  rect(ctx, bx+72, by+55, 2, 2, '#ffffff');

  // ROBE cloak lower
  rect(ctx, bx,    by+52, 80, 28, '#1a0828');
  rect(ctx, bx,    by+53, 40, 26, '#280a38');
  rect(ctx, bx+42, by+53, 38, 26, '#100618');
  rect(ctx, bx+2,  by+54, 6,  24, '#2a0a40');
  rect(ctx, bx+70, by+54, 6,  24, '#2a0a40');
  // sigil on robe
  rect(ctx, bx+36, by+60, 4,  12, '#3090b0');
  rect(ctx, bx+32, by+66, 12, 4,  '#3090b0');
  rect(ctx, bx+34, by+62, 8,  8,  '#1a5878');

  // DEEP HOOD
  rect(ctx, bx+4,  by,    72, 58, '#150520');
  rect(ctx, bx+5,  by+2,  36, 56, '#1e0a2a');
  rect(ctx, bx+44, by+2,  30, 56, '#0a0315');
  rect(ctx, bx+4,  by,    6,  58, '#2a0a40');
  rect(ctx, bx+70, by,    6,  58, '#2a0a40');
  rect(ctx, bx+5,  by,    66, 4,  '#2a0a40');

  // face deep in shadow
  rect(ctx, bx+20, by+20, 40, 34, '#050210');
  rect(ctx, bx+22, by+22, 20, 30, '#0a0518');
  rect(ctx, bx+44, by+22, 16, 30, '#030108');
  rect(ctx, bx+26, by+26, 28, 22, '#0f0820');
  rect(ctx, bx+28, by+28, 12, 18, '#150a28');

  // GLOWING CYAN EYES dominant
  // left eye glow halo layers
  rect(ctx, bx+20, by+30, 20, 12, '#002a38');
  rect(ctx, bx+22, by+31, 16, 10, '#004a60');
  rect(ctx, bx+24, by+32, 12, 8,  '#007a9a');
  rect(ctx, bx+25, by+33, 10, 6,  '#00aac8');
  rect(ctx, bx+26, by+34, 8,  5,  '#00d0f0');
  rect(ctx, bx+27, by+35, 6,  3,  '#60f0ff');
  rect(ctx, bx+29, by+35, 2,  2,  '#c0ffff');
  rect(ctx, bx+30, by+35, 1,  1,  '#ffffff');
  // right eye
  rect(ctx, bx+46, by+30, 20, 12, '#002a38');
  rect(ctx, bx+48, by+31, 16, 10, '#004a60');
  rect(ctx, bx+50, by+32, 12, 8,  '#007a9a');
  rect(ctx, bx+51, by+33, 10, 6,  '#00aac8');
  rect(ctx, bx+52, by+34, 8,  5,  '#00d0f0');
  rect(ctx, bx+53, by+35, 6,  3,  '#60f0ff');
  rect(ctx, bx+55, by+35, 2,  2,  '#c0ffff');
  rect(ctx, bx+56, by+35, 1,  1,  '#ffffff');

  // eye light cast
  rect(ctx, bx+20, by+42, 16, 6,  '#001520');
  rect(ctx, bx+50, by+42, 16, 6,  '#001520');

  // faint nose
  rect(ctx, bx+38, by+42, 4, 8,   '#0f0818');
  rect(ctx, bx+36, by+48, 8, 3,   '#0a0615');

  // mouth hint
  rect(ctx, bx+30, by+52, 20, 2,  '#1a0a28');
  rect(ctx, bx+32, by+52, 16, 1,  '#200c30');

  // staff crystal at right edge
  rect(ctx, bx+74, by,    6, 58, '#1a0828');
  rect(ctx, bx+76, by+2,  2, 50, '#2a1838');
  rect(ctx, bx+72, by,    8, 8,  '#0090b0');
  rect(ctx, bx+73, by,    6, 6,  '#00c0e0');
  rect(ctx, bx+74, by,    4, 4,  '#60f0ff');
  rect(ctx, bx+75, by,    2, 2,  '#ffffff');

  save(canvas, 'portrait_seer.png');
}

// ─── MAIN ────────────────────────────────────────────────────────────────────

console.log('Generating sprites into', OUT);
generatePlayerWalk();
generateGuard();
generateInnkeeper();
generateMerchant();
generateSeer();
generateScorpion();
generateJackal();
generateBrigand();
generateGhoul();
generateFireElemental();
generatePortraitGuard();
generatePortraitInnkeeper();
generatePortraitMerchant();
generatePortraitSeer();
console.log('Done.');
