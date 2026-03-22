// Player class definitions
export const CLASSES = {
  fighter: {
    name: 'Fighter',
    description: 'Strong in combat, skilled with weapons',
    baseStats: { strength: 25, agility: 15, magic: 5, vitality: 25, luck: 10 },
    skills: { sword: 20, dodge: 10, climbing: 10, throwing: 15 }
  },
  mage: {
    name: 'Magic User',
    description: 'Wields arcane power, clever and resourceful',
    baseStats: { strength: 10, agility: 10, magic: 30, vitality: 15, luck: 15 },
    skills: { sword: 5, dodge: 5, climbing: 5, throwing: 5, flameDart: 20, fetch: 15, detect: 15 }
  },
  thief: {
    name: 'Thief',
    description: 'Quick and cunning, master of stealth',
    baseStats: { strength: 15, agility: 25, magic: 5, vitality: 15, luck: 20 },
    skills: { sword: 10, dodge: 20, climbing: 20, throwing: 20, stealth: 25, lockpick: 20 }
  }
};

// NPC definitions
export const NPCS = {
  gateGuard: {
    name: 'Hassan',
    portrait: 'guard',
    dialogues: {
      default: [
        { text: 'Welcome to Shapeera, traveler. The desert sun is merciless — stay within the walls if you value your life.' },
        { text: 'The Sultan grows worried. Strange creatures have been seen in the dunes at night.' },
        { text: 'If you seek adventure, speak with Abdulla at the inn. He knows much of the troubles plaguing our city.' }
      ],
      quest_active: [
        { text: 'You are brave to face the desert. May the winds guide you safely back.' }
      ]
    }
  },
  innkeeper: {
    name: 'Abdulla al-Rashid',
    portrait: 'innkeeper',
    dialogues: {
      default: [
        { text: 'Ah, a traveler! Come, sit. I am Abdulla, keeper of the Oasis Inn.' },
        { text: 'These are dark times. An ancient evil stirs beneath the sands.' },
        { text: 'Four elemental spirits have been corrupted. Fire, Air, Water, Earth — each must be freed.' },
        { text: 'Start with the Fire Elemental. It lurks in the caves east of the city. But beware — you will need protection.' },
        {
          text: 'Take this fire ward amulet. It will shield you from the worst of the flames.',
          action: 'giveItem',
          item: 'fireWard'
        }
      ],
      quest_fire: [
        { text: 'The Fire Elemental awaits in the eastern caves. Use the fire ward I gave you!' }
      ],
      quest_air: [
        { text: 'One elemental freed! The Air spirit corrupts the winds above the cliffs to the north.' }
      ]
    }
  },
  merchant: {
    name: 'Tarik the Merchant',
    portrait: 'merchant',
    dialogues: {
      default: [
        { text: 'Fine goods! The best in all of Shapeera!' },
        { text: 'I have healing potions, daggers, and rope. What catches your eye?' }
      ]
    },
    shop: {
      healingPotion: { name: 'Healing Potion', price: 15, type: 'consumable', effect: { hp: 30 } },
      manaPotion: { name: 'Mana Potion', price: 20, type: 'consumable', effect: { mp: 25 } },
      dagger: { name: 'Fine Dagger', price: 50, type: 'weapon', attack: 8 },
      rope: { name: 'Silk Rope', price: 25, type: 'tool' },
      rations: { name: 'Travel Rations', price: 5, type: 'consumable', effect: { hp: 10 } }
    }
  },
  fortuneTeller: {
    name: 'Zayida the Seer',
    portrait: 'seer',
    dialogues: {
      default: [
        { text: 'I see great destiny in your eyes, stranger...' },
        { text: 'The stars speak of four trials. Each element must be tamed, or the city will fall to darkness.' },
        { text: 'Beware the one who whispers in shadows. Not all who smile are friends in Shapeera.' }
      ]
    }
  }
};

// Enemy definitions
export const ENEMIES = {
  scorpion: {
    name: 'Giant Scorpion',
    spriteKey: 'enemy_scorpion',
    hp: 30, maxHp: 30,
    attack: 8, defense: 4, speed: 6,
    xpReward: 15, goldReward: 5,
    color: 0x8B4513
  },
  jackal: {
    name: 'Desert Jackal',
    spriteKey: 'enemy_jackal',
    hp: 25, maxHp: 25,
    attack: 10, defense: 3, speed: 8,
    xpReward: 12, goldReward: 3,
    color: 0xC4A35A
  },
  brigand: {
    name: 'Desert Brigand',
    spriteKey: 'enemy_brigand',
    hp: 45, maxHp: 45,
    attack: 14, defense: 7, speed: 5,
    xpReward: 25, goldReward: 20,
    color: 0x8B0000
  },
  ghoul: {
    name: 'Sand Ghoul',
    spriteKey: 'enemy_ghoul',
    hp: 60, maxHp: 60,
    attack: 18, defense: 5, speed: 4,
    xpReward: 35, goldReward: 10,
    color: 0x556B2F
  },
  fireElemental: {
    name: 'Fire Elemental',
    spriteKey: 'enemy_fire',
    hp: 120, maxHp: 120,
    attack: 25, defense: 10, speed: 7,
    xpReward: 100, goldReward: 50,
    color: 0xFF4500,
    boss: true
  }
};

// Items
export const ITEMS = {
  fireWard: { name: 'Fire Ward Amulet', type: 'quest', description: 'Protects against fire damage' },
  healingPotion: { name: 'Healing Potion', type: 'consumable', effect: { hp: 30 } },
  manaPotion: { name: 'Mana Potion', type: 'consumable', effect: { mp: 25 } },
  dagger: { name: 'Fine Dagger', type: 'weapon', attack: 8 },
  rope: { name: 'Silk Rope', type: 'tool', description: 'Useful for climbing' },
  rations: { name: 'Travel Rations', type: 'consumable', effect: { hp: 10 } },
  fireGem: { name: 'Fire Gem', type: 'quest', description: 'The essence of the freed Fire Elemental' }
};

// Color palettes for procedural art
export const PALETTE = {
  sand: [0xF4D03F, 0xE8C840, 0xD4AC0D, 0xC19A00],
  sandstone: [0xD4A574, 0xC4956A, 0xB08550, 0x9A7040],
  sky: [0x5DADE2, 0x3498DB, 0x2E86C1, 0x1A5276],
  night: [0x1a0a2e, 0x16213E, 0x0F3460, 0x533483],
  palm: [0x27AE60, 0x229954, 0x1E8449, 0x196F3D],
  shadow: [0x2C3E50, 0x1B2631, 0x17202A, 0x0D1117],
  fire: [0xFF6B35, 0xFF4500, 0xCC3700, 0x991F00],
  ui: {
    panel: 0x1a0a2e,
    border: 0xD4A574,
    text: 0xF4D03F,
    textLight: 0xFAE5A0,
    health: 0xE74C3C,
    mana: 0x3498DB,
    stamina: 0x2ECC71
  }
};
