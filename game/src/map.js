// The climb: a branching map of rooms up the caldera wall. Every path
// ends at the same summit — the boss — but the road there is a choice:
// elites for power, rests for safety, shops for the card your deck lacks.

export const ROWS = 8; // 7 room rows + the boss row

const ROW_TYPES = [
  ['battle', 'battle', 'battle'],
  ['battle', 'battle', 'event'],
  ['battle', 'elite', 'battle', 'shop'],
  ['battle', 'rest', 'battle'],
  ['elite', 'battle', 'event', 'battle'],
  ['battle', 'shop', 'battle'],
  ['rest', 'battle', 'rest'],
];

export function generateMap(rand) {
  const rows = [];
  for (let r = 0; r < ROWS - 1; r++) {
    const types = ROW_TYPES[r].slice();
    // Shuffle the row's rooms so no two climbs offer the same road.
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    rows.push(types.map((type, i) => ({
      id: `${r}-${i}`, row: r, col: i, type,
      x: 0, y: 0, next: [], done: false,
    })));
  }
  const boss = { id: 'boss', row: ROWS - 1, col: 0, type: 'boss', x: 0, y: 0, next: [], done: false };
  rows.push([boss]);

  // Lay out: rows climb from the bottom of the screen to the summit.
  for (const row of rows) {
    row.forEach((node, i) => {
      const span = 760;
      node.x = 640 + (row.length === 1 ? 0 : -span / 2 + (span / (row.length - 1)) * i);
      node.x += (rand() - 0.5) * 36;
      node.y = 632 - node.row * 72;
    });
  }
  boss.x = 640;
  boss.y = 632 - (ROWS - 1) * 72;

  // Connect each room to the nearest one or two rooms above it.
  for (let r = 0; r < ROWS - 1; r++) {
    for (const node of rows[r]) {
      const above = rows[r + 1].slice().sort((a, b) =>
        Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(above[0].id);
      if (above[1] && rand() < 0.55) node.next.push(above[1].id);
    }
    // No orphan rooms: every room above is reachable from somewhere.
    for (const up of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(up.id))) {
        const nearest = rows[r].slice().sort((a, b) =>
          Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return rows;
}

export function nodeById(rows, id) {
  for (const row of rows) for (const node of row) if (node.id === id) return node;
  return null;
}

export const NODE_STYLE = {
  battle: { icon: '⚔', label: 'Battle', color: '#e4572e' },
  elite: { icon: '☠', label: 'Elite', color: '#e5484d' },
  rest: { icon: '☾', label: 'Rest', color: '#3ec6b8' },
  shop: { icon: '◆', label: 'Shop', color: '#f2c14e' },
  event: { icon: '?', label: 'Shrine', color: '#9b6dd6' },
  boss: { icon: '♛', label: 'The Caldera Maw', color: '#ff8c42' },
};
