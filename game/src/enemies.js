// Enemies of the caldera. Each has an intent pattern the player can read
// a turn ahead: the badge above an enemy always tells the truth about
// what it will do when you end your turn.

export const ENEMIES = {
  ash_imp: {
    name: 'Ash Imp', hp: [20, 26], art: 'imp', scale: 0.82,
    moves: [
      { kind: 'attack', dmg: 5, label: 'Scratch' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Scratch' },
      { kind: 'debuff', weak: 1, label: 'Ash in the Eyes' },
    ],
  },
  smoke_wraith: {
    name: 'Smoke Wraith', hp: [26, 32], art: 'wraith', scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 7, label: 'Chill Touch' },
      { kind: 'debuff', vulnerable: 2, label: 'Expose' },
      { kind: 'attack', dmg: 9, label: 'Suffocate' },
    ],
  },
  lava_golem: {
    name: 'Lava Golem', hp: [38, 46], art: 'golem', scale: 1.1,
    moves: [
      { kind: 'attack', dmg: 9, label: 'Molten Fist' },
      { kind: 'defend', block: 12, label: 'Cooling Crust' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Twin Fists' },
    ],
  },
  obsidian_brute: {
    name: 'Obsidian Brute', hp: [48, 56], art: 'brute', scale: 1.18,
    moves: [
      { kind: 'attack', dmg: 11, label: 'Glass Slam' },
      { kind: 'buff', strength: 2, label: 'Sharpen' },
      { kind: 'attack', dmg: 9, label: 'Shard Throw' },
    ],
  },
  sulfur_cultist: {
    name: 'Sulfur Cultist', hp: [30, 36], art: 'cultist', scale: 0.95,
    moves: [
      { kind: 'buff', strength: 3, label: 'Chant of Fumes' },
      { kind: 'attack', dmg: 7, label: 'Censer Swing' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Fume Lashes' },
    ],
  },
  caldera_maw: {
    name: 'The Caldera Maw', hp: [130, 130], art: 'maw', scale: 1.55, boss: true,
    moves: [
      { kind: 'attack', dmg: 14, label: 'Devour' },
      { kind: 'debuff', weak: 2, vulnerable: 1, label: 'Ashen Roar' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Magma Rain' },
      { kind: 'defend', block: 20, label: 'Crust Shell' },
      { kind: 'buff', strength: 2, label: 'Feed the Fire' },
    ],
  },
};

// Encounter tables by depth: early rooms teach, late rooms test the deck.
export function encounterFor(row, rand, elite = false) {
  const pick = (list) => list[Math.floor(rand() * list.length)];
  if (elite) return [pick(['obsidian_brute', 'lava_golem']), 'ash_imp'];
  if (row <= 1) return [pick(['ash_imp', 'smoke_wraith'])];
  if (row <= 3) return pick([
    ['ash_imp', 'ash_imp'],
    ['smoke_wraith', 'ash_imp'],
    ['lava_golem'],
    ['sulfur_cultist'],
  ]);
  return pick([
    ['lava_golem', 'ash_imp'],
    ['obsidian_brute'],
    ['sulfur_cultist', 'smoke_wraith'],
    ['lava_golem', 'smoke_wraith'],
  ]);
}

export function intentText(move, strength = 0) {
  if (move.kind === 'attack') {
    const dmg = move.dmg + strength;
    return move.hits ? `${dmg} x${move.hits}` : `${dmg}`;
  }
  if (move.kind === 'defend') return `Block ${move.block}`;
  if (move.kind === 'buff') return `+${move.strength} Str`;
  return 'Debuff';
}
