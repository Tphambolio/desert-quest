import { CLASSES } from '../data/gameData.js';

class PlayerState {
  constructor() {
    this.reset();
  }

  reset() {
    this.name = 'Hero';
    this.className = 'fighter';
    this.level = 1;
    this.xp = 0;
    this.xpToNext = 100;
    this.gold = 30;

    this.stats = { strength: 20, agility: 15, magic: 5, vitality: 20, luck: 10 };
    this.skills = { sword: 15, dodge: 10, climbing: 5, throwing: 10 };

    this.hp = 50;
    this.maxHp = 50;
    this.mp = 20;
    this.maxMp = 20;
    this.stamina = 100;
    this.maxStamina = 100;

    this.inventory = [];
    this.equipped = { weapon: null, armor: null, accessory: null };

    this.quests = {
      mainQuest: 'none', // none, fire, air, water, earth, final
      elementalsFreed: []
    };

    this.flags = {};
    this.dayNumber = 1;
    this.timeOfDay = 'morning'; // morning, afternoon, evening, night
  }

  setClass(className) {
    const cls = CLASSES[className];
    if (!cls) return;
    this.className = className;
    this.stats = { ...cls.baseStats };
    this.skills = { ...cls.skills };
    this.maxHp = 30 + cls.baseStats.vitality;
    this.hp = this.maxHp;
    this.maxMp = 10 + cls.baseStats.magic;
    this.mp = this.maxMp;
    this.maxStamina = 80 + cls.baseStats.agility;
    this.stamina = this.maxStamina;
  }

  addItem(itemKey, itemData) {
    const existing = this.inventory.find(i => i.key === itemKey);
    if (existing && itemData.type === 'consumable') {
      existing.quantity = (existing.quantity || 1) + 1;
    } else if (!existing) {
      this.inventory.push({ key: itemKey, ...itemData, quantity: 1 });
    }
  }

  removeItem(itemKey) {
    const idx = this.inventory.findIndex(i => i.key === itemKey);
    if (idx === -1) return false;
    const item = this.inventory[idx];
    if (item.quantity > 1) {
      item.quantity--;
    } else {
      this.inventory.splice(idx, 1);
    }
    return true;
  }

  hasItem(itemKey) {
    return this.inventory.some(i => i.key === itemKey);
  }

  useItem(itemKey) {
    const item = this.inventory.find(i => i.key === itemKey);
    if (!item || item.type !== 'consumable') return null;
    const effect = item.effect || {};
    if (effect.hp) this.hp = Math.min(this.maxHp, this.hp + effect.hp);
    if (effect.mp) this.mp = Math.min(this.maxMp, this.mp + effect.mp);
    this.removeItem(itemKey);
    return effect;
  }

  gainXp(amount) {
    this.xp += amount;
    const leveled = [];
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level++;
      this.xpToNext = Math.floor(this.xpToNext * 1.5);
      this.maxHp += 5;
      this.hp = this.maxHp;
      this.maxMp += 3;
      this.mp = this.maxMp;
      this.maxStamina += 5;
      this.stamina = this.maxStamina;
      // Stat growth per level based on class
      const classGains = {
        fighter: { strength: 1, vitality: 1 },
        mage: { magic: 1, luck: 1 },
        thief: { agility: 1, luck: 1 }
      };
      const gains = classGains[this.className] || { strength: 1 };
      Object.entries(gains).forEach(([stat, val]) => {
        if (this.stats[stat] !== undefined) this.stats[stat] += val;
      });
      leveled.push(this.level);
    }
    return leveled;
  }

  get levelUpBonusText() {
    const map = {
      fighter: 'STR +1  ·  VIT +1',
      mage:    'MAG +1  ·  LUK +1',
      thief:   'AGI +1  ·  LUK +1'
    };
    return map[this.className] || 'STR +1';
  }

  getAttackBonus() {
    const weaponKey = this.equipped.weapon;
    if (!weaponKey) return 0;
    const item = this.inventory.find(i => i.key === weaponKey);
    return (item && item.attack) ? item.attack : 0;
  }

  getDefenseBonus() {
    const armorKey = this.equipped.armor;
    if (!armorKey) return 0;
    const item = this.inventory.find(i => i.key === armorKey);
    return (item && item.defense) ? item.defense : 0;
  }

  equipItem(itemKey) {
    const item = this.inventory.find(i => i.key === itemKey);
    if (!item || !item.slot) return false;
    this.equipped[item.slot] = itemKey;
    return true;
  }

  practiceSkill(skill, amount = 1) {
    if (this.skills[skill] !== undefined) {
      this.skills[skill] = Math.min(100, this.skills[skill] + amount);
    }
  }

  advanceTime() {
    const order = ['morning', 'afternoon', 'evening', 'night'];
    const idx = order.indexOf(this.timeOfDay);
    if (idx === order.length - 1) {
      this.timeOfDay = 'morning';
      this.dayNumber++;
      // Rest overnight restores some stats
      this.stamina = Math.min(this.maxStamina, this.stamina + 30);
      this.hp = Math.min(this.maxHp, this.hp + 10);
    } else {
      this.timeOfDay = order[idx + 1];
    }
  }

  rest() {
    this.hp = this.maxHp;
    this.mp = this.maxMp;
    this.stamina = this.maxStamina;
    this.advanceTime();
    if (this.timeOfDay !== 'morning') this.advanceTime();
  }

  // --- Save/Load ---
  save(sceneKey) {
    const data = {
      name: this.name, className: this.className,
      level: this.level, xp: this.xp, xpToNext: this.xpToNext, gold: this.gold,
      stats: { ...this.stats }, skills: { ...this.skills },
      hp: this.hp, maxHp: this.maxHp, mp: this.mp, maxMp: this.maxMp,
      stamina: this.stamina, maxStamina: this.maxStamina,
      inventory: JSON.parse(JSON.stringify(this.inventory)),
      equipped: { ...this.equipped },
      quests: JSON.parse(JSON.stringify(this.quests)),
      flags: { ...this.flags },
      dayNumber: this.dayNumber, timeOfDay: this.timeOfDay,
      currentScene: sceneKey
    };
    localStorage.setItem('desertquest_save', JSON.stringify(data));
  }

  load() {
    const raw = localStorage.getItem('desertquest_save');
    if (!raw) return null;
    const data = JSON.parse(raw);
    Object.assign(this, {
      name: data.name, className: data.className,
      level: data.level, xp: data.xp, xpToNext: data.xpToNext, gold: data.gold,
      stats: data.stats, skills: data.skills,
      hp: data.hp, maxHp: data.maxHp, mp: data.mp, maxMp: data.maxMp,
      stamina: data.stamina, maxStamina: data.maxStamina,
      inventory: data.inventory, equipped: data.equipped,
      quests: data.quests, flags: data.flags,
      dayNumber: data.dayNumber, timeOfDay: data.timeOfDay
    });
    return data.currentScene;
  }

  hasSave() {
    return localStorage.getItem('desertquest_save') !== null;
  }
}

// Singleton
export const playerState = new PlayerState();
