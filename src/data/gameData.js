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
        },
        {
          text: 'Go — the Fire Elemental awaits in the eastern caves. Return when it is defeated!',
          action: 'advanceQuest',
          quest: 'fire'
        }
      ],
      quest_fire: [
        { text: 'The Fire Elemental awaits in the eastern caves. Use the fire ward I gave you!' }
      ],
      quest_air: [
        { text: 'One elemental freed! The Air spirit corrupts the winds above the cliffs north of the city gate.' },
        { text: 'The cliffs are treacherous — powerful gusts can knock you off your feet. You will need protection.' },
        {
          text: 'Take this air ward charm. It will shield you from the elemental\'s worst gales.',
          action: 'giveItem',
          item: 'airWard'
        }
      ],
      quest_water: [
        { text: 'Two elementals freed! You are remarkable, my friend.' },
        { text: 'The Water spirit has poisoned the oasis springs to the west of the desert. Leave through the left passage in the dunes.' },
        { text: 'The corrupted waters will drain your life if unprotected. Take this water ward talisman.', action: 'giveItem', item: 'waterWard' }
      ],
      quest_earth: [
        { text: 'Three elementals freed! The Earth spirit slumbers in the depths below the eastern caves.' },
        { text: 'Descend through the caves and press deeper eastward to reach the earth\'s very heart.' },
        { text: 'It will shake the ground to crush you. Wear this earth ward stone for protection.', action: 'giveItem', item: 'earthWard' }
      ],
      quest_final: [
        { text: 'YOU HAVE DONE IT! All four elemental spirits are freed from corruption!' },
        { text: 'The desert breathes easy. The springs run clear. The winds blow gentle. The earth stands still.' },
        { text: 'Shapeera is saved. Your name will be sung by bards for generations to come, brave adventurer!' }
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
      rations: { name: 'Travel Rations', price: 5, type: 'consumable', effect: { hp: 10 } },
      dagger: { name: 'Fine Dagger', price: 50, type: 'weapon', attack: 8, slot: 'weapon', description: '+8 ATK' },
      scimitar: { name: 'Desert Scimitar', price: 120, type: 'weapon', attack: 16, slot: 'weapon', description: '+16 ATK' },
      leatherArmor: { name: 'Leather Armor', price: 40, type: 'armor', defense: 6, slot: 'armor', description: '+6 DEF' },
      chainMail: { name: 'Chain Mail', price: 100, type: 'armor', defense: 14, slot: 'armor', description: '+14 DEF' },
      rope: { name: 'Silk Rope', price: 25, type: 'tool' }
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
      ],
      quest_none: [
        { text: 'The threads of fate are tangled, stranger. You carry the weight of this city without knowing it.' },
        { text: 'Seek the innkeeper. He alone knows the shape of the darkness that stirs beneath the sands.' }
      ],
      quest_fire: [
        { text: 'Flames devour what does not yield. The fire ward Abdulla gave you is your shield — wear it into the eastern caves.' },
        { text: 'The Fire Elemental is proud and wrathful. Make it feel the sting of cold calculation.' }
      ],
      quest_air: [
        { text: 'The wind does not fight you — it simply ignores you. To strike the Air Elemental, you must be faster than thought.' },
        { text: 'The cliffs to the east of the gate howl with stolen wind. Take the air ward and ascend.' }
      ],
      quest_water: [
        { text: 'The oasis runs black with sorrow. The Water Elemental grieves and rages in equal measure.' },
        { text: 'Head west through the desert dunes. The water ward will guard you from the corrupted springs.' }
      ],
      quest_earth: [
        { text: 'Deep beneath the eastern caves, the earth itself has gone mad. Ancient stone remembers ancient pain.' },
        { text: 'The Earth Elemental is the most powerful — and the most patient. It will wait for you to tire. Do not tire.' }
      ],
      quest_final: [
        { text: 'I see the darkness lifting... the balance restored. You have done what I dared not hope for.' },
        { text: 'Return to Abdulla. He will want to hear this news before anyone else. You have earned that moment.' }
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
  },
  airElemental: {
    name: 'Air Elemental',
    spriteKey: 'enemy_air',
    hp: 90, maxHp: 90,
    attack: 20, defense: 6, speed: 12,
    xpReward: 80, goldReward: 40,
    color: 0x88CCFF,
    boss: true,
    specialAttack: { name: 'Gale Blast', baseDamage: 18, message: 'The Air Elemental unleashes a Gale Blast!' }
  },
  waterElemental: {
    name: 'Water Elemental',
    spriteKey: 'enemy_water',
    hp: 100, maxHp: 100,
    attack: 22, defense: 8, speed: 9,
    xpReward: 90, goldReward: 45,
    color: 0x0088FF,
    boss: true,
    specialAttack: { name: 'Tidal Wave', baseDamage: 24, message: 'The Water Elemental unleashes a Tidal Wave!' }
  },
  earthElemental: {
    name: 'Earth Elemental',
    spriteKey: 'enemy_earth',
    hp: 150, maxHp: 150,
    attack: 28, defense: 15, speed: 3,
    xpReward: 110, goldReward: 60,
    color: 0xA0522D,
    boss: true,
    specialAttack: { name: 'Earthquake', baseDamage: 30, message: 'The Earth Elemental shakes the ground violently!' }
  }
};

// Items
export const ITEMS = {
  fireWard: { name: 'Fire Ward Amulet', type: 'quest', description: 'Protects against fire damage' },
  healingPotion: { name: 'Healing Potion', type: 'consumable', effect: { hp: 30 } },
  manaPotion: { name: 'Mana Potion', type: 'consumable', effect: { mp: 25 } },
  dagger: { name: 'Fine Dagger', type: 'weapon', attack: 8, slot: 'weapon', description: '+8 ATK' },
  scimitar: { name: 'Desert Scimitar', type: 'weapon', attack: 16, slot: 'weapon', description: '+16 ATK' },
  leatherArmor: { name: 'Leather Armor', type: 'armor', defense: 6, slot: 'armor', description: '+6 DEF' },
  chainMail: { name: 'Chain Mail', type: 'armor', defense: 14, slot: 'armor', description: '+14 DEF' },
  rope: { name: 'Silk Rope', type: 'tool', description: 'Useful for climbing' },
  rations: { name: 'Travel Rations', type: 'consumable', effect: { hp: 10 } },
  fireGem: { name: 'Fire Gem', type: 'quest', description: 'The essence of the freed Fire Elemental' },
  airWard: { name: 'Air Ward Charm', type: 'quest', description: 'Protects against wind attacks' },
  airGem: { name: 'Air Gem', type: 'quest', description: 'The essence of the freed Air Elemental' },
  waterWard: { name: 'Water Ward Talisman', type: 'quest', description: 'Protects against water attacks' },
  waterGem: { name: 'Water Gem', type: 'quest', description: 'The essence of the freed Water Elemental' },
  earthWard: { name: 'Earth Ward Stone', type: 'quest', description: 'Protects against earth attacks' },
  earthGem: { name: 'Earth Gem', type: 'quest', description: 'The essence of the freed Earth Elemental' }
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
