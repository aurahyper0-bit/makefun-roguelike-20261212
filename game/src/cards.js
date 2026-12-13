// The card pool. Every card is data: cost, kind, target and a list of
// effects the combat engine applies in order. Cards combine around three
// plans — stack Ember (burning) and fan it, build Strength and hit hard,
// or turtle behind Block while Vulnerable makes every strike land deeper.

export const CARDS = {
  // --- starter deck ---
  ember_strike: {
    name: 'Ember Strike', cost: 1, kind: 'attack', target: 'enemy', rarity: 'starter',
    art: 'flame', text: 'Deal 7 damage.', effects: [{ dmg: 7 }],
  },
  ash_guard: {
    name: 'Ash Guard', cost: 1, kind: 'skill', target: 'self', rarity: 'starter',
    art: 'shield', text: 'Gain 6 Block.', effects: [{ block: 6 }],
  },
  kindle: {
    name: 'Kindle', cost: 1, kind: 'attack', target: 'enemy', rarity: 'starter',
    art: 'spark', text: 'Deal 4 damage.\nApply 2 Ember.', effects: [{ dmg: 4 }, { ember: 2 }],
  },
  // --- common rewards ---
  twin_sparks: {
    name: 'Twin Sparks', cost: 1, kind: 'attack', target: 'enemy', rarity: 'common',
    art: 'spark', text: 'Deal 4 damage twice.', effects: [{ dmg: 4, hits: 2 }],
  },
  basalt_wall: {
    name: 'Basalt Wall', cost: 2, kind: 'skill', target: 'self', rarity: 'common',
    art: 'shield', text: 'Gain 11 Block.', effects: [{ block: 11 }],
  },
  smoke_step: {
    name: 'Smoke Step', cost: 0, kind: 'skill', target: 'self', rarity: 'common',
    art: 'smoke', text: 'Gain 3 Block.\nDraw 1 card.', effects: [{ block: 3 }, { draw: 1 }],
  },
  crack_the_crust: {
    name: 'Crack Crust', cost: 1, kind: 'skill', target: 'enemy', rarity: 'common',
    art: 'crack', text: 'Apply 2 Vulnerable.', effects: [{ vulnerable: 2 }],
  },
  sulfur_veil: {
    name: 'Sulfur Veil', cost: 1, kind: 'skill', target: 'enemy', rarity: 'common',
    art: 'smoke', text: 'Apply 2 Weak.', effects: [{ weak: 2 }],
  },
  coal_toss: {
    name: 'Coal Toss', cost: 0, kind: 'attack', target: 'enemy', rarity: 'common',
    art: 'coal', text: 'Deal 3 damage.\nApply 1 Ember.', effects: [{ dmg: 3 }, { ember: 1 }],
  },
  deep_breath: {
    name: 'Deep Breath', cost: 1, kind: 'skill', target: 'self', rarity: 'common',
    art: 'wind', text: 'Draw 2 cards.', effects: [{ draw: 2 }],
  },
  // --- uncommon rewards ---
  fan_the_flames: {
    name: 'Fan Flames', cost: 1, kind: 'skill', target: 'enemy', rarity: 'uncommon',
    art: 'wind', text: 'Double the enemy\'s\nEmber. Draw 1 card.', effects: [{ fanEmber: true }, { draw: 1 }],
  },
  magma_surge: {
    name: 'Magma Surge', cost: 2, kind: 'attack', target: 'enemy', rarity: 'uncommon',
    art: 'flame', text: 'Deal 14 damage.\nApply 3 Ember.', effects: [{ dmg: 14 }, { ember: 3 }],
  },
  obsidian_edge: {
    name: 'Obsidian Edge', cost: 1, kind: 'attack', target: 'enemy', rarity: 'uncommon',
    art: 'blade', text: 'Deal 8 damage.\nIf the enemy burns,\ndeal 6 more.', effects: [{ dmg: 8 }, { dmgIfEmber: 6 }],
  },
  prayer_of_ash: {
    name: 'Ash Prayer', cost: 1, kind: 'power', target: 'self', rarity: 'uncommon',
    art: 'rune', text: 'Gain 2 Strength.', effects: [{ strength: 2 }],
  },
  caldera_heart: {
    name: 'Caldera Heart', cost: 2, kind: 'power', target: 'self', rarity: 'uncommon',
    art: 'heart', text: 'At the start of your\nturn, gain 4 Block.', effects: [{ plating: 4 }],
  },
  eruption: {
    name: 'Eruption', cost: 2, kind: 'attack', target: 'all', rarity: 'uncommon',
    art: 'erupt', text: 'Deal 9 damage to\nALL enemies.\nApply 2 Ember to all.', effects: [{ dmg: 9 }, { ember: 2 }],
  },
  second_wind: {
    name: 'Second Wind', cost: 0, kind: 'skill', target: 'self', rarity: 'uncommon',
    art: 'wind', text: 'Gain 1 Energy.\nExhaust.', effects: [{ energy: 1 }], exhaust: true,
  },
  stone_skin: {
    name: 'Stone Skin', cost: 1, kind: 'skill', target: 'self', rarity: 'uncommon',
    art: 'shield', text: 'Gain 7 Block.\nGain 1 Strength.', effects: [{ block: 7 }, { strength: 1 }],
  },
  // --- rare rewards ---
  heart_of_rinjani: {
    name: 'Rinjani Heart', cost: 3, kind: 'attack', target: 'enemy', rarity: 'rare',
    art: 'erupt', text: 'Deal 24 damage.\nApply 5 Ember.', effects: [{ dmg: 24 }, { ember: 5 }],
  },
  ash_phoenix: {
    name: 'Ash Phoenix', cost: 2, kind: 'power', target: 'self', rarity: 'rare',
    art: 'phoenix', text: 'Gain 3 Strength.\nDraw 2 cards.', effects: [{ strength: 3 }, { draw: 2 }],
  },
  obsidian_aegis: {
    name: 'Obsidian Aegis', cost: 2, kind: 'skill', target: 'self', rarity: 'rare',
    art: 'shield', text: 'Gain 16 Block.\nDraw 1 card.', effects: [{ block: 16 }, { draw: 1 }],
  },
  wildfire: {
    name: 'Wildfire', cost: 1, kind: 'skill', target: 'all', rarity: 'rare',
    art: 'flame', text: 'Apply 4 Ember to\nALL enemies.', effects: [{ ember: 4 }],
  },
};

export function starterDeck() {
  return [
    'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
    'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard',
    'kindle', 'kindle',
  ];
}

const RARITY_WEIGHT = [['common', 62], ['uncommon', 30], ['rare', 8]];

export function rewardChoices(rand, count = 3) {
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const picks = [];
  while (picks.length < count) {
    let roll = rand() * 100;
    let rarity = 'common';
    for (const [name, weight] of RARITY_WEIGHT) {
      if (roll < weight) { rarity = name; break; }
      roll -= weight;
    }
    const options = pool.filter((id) => CARDS[id].rarity === rarity && !picks.includes(id));
    if (options.length === 0) continue;
    picks.push(options[Math.floor(rand() * options.length)]);
  }
  return picks;
}

export const KIND_COLORS = {
  attack: '#c1443c',
  skill: '#2e7d74',
  power: '#7d5ba6',
};
