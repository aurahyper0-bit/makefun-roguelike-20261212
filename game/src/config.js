// Shared layout and palette for Rinjani Ember. The canvas is a fixed
// 1280x720 stage; every screen draws into the same coordinate space so
// hit regions and art line up wherever the game is shown.

export const W = 1280;
export const H = 720;

export const PALETTE = {
  skyTop: '#1b1430',
  skyMid: '#3a1f3d',
  skyLow: '#7a2e35',
  ember: '#ff8c42',
  emberHot: '#ffc46b',
  lava: '#e4572e',
  rock: '#2a2233',
  rockLight: '#453a52',
  ash: '#8d8296',
  parchment: '#f4e3c2',
  parchmentDark: '#d9bc8a',
  ink: '#2b1d16',
  teal: '#3ec6b8',
  tealDark: '#1f7a72',
  violet: '#9b6dd6',
  red: '#e5484d',
  green: '#7bc96f',
  gold: '#f2c14e',
  panel: 'rgba(24,17,36,0.88)',
  panelLine: 'rgba(255,196,107,0.35)',
};

export const FONT = {
  title: '700 64px Georgia, "Times New Roman", serif',
  heading: '700 34px Georgia, "Times New Roman", serif',
  cardName: '700 15px Georgia, "Times New Roman", serif',
  cardText: '15px Verdana, Geneva, sans-serif',
  hud: '700 20px Verdana, Geneva, sans-serif',
  small: '14px Verdana, Geneva, sans-serif',
  tiny: '12px Verdana, Geneva, sans-serif',
};

// Card geometry: a hand fans along the bottom of the combat screen.
export const CARD_W = 168;
export const CARD_H = 236;
export const HAND_Y = 468;

export function handX(index, count) {
  const spread = count <= 1 ? 0 : Math.min(176, 860 / (count - 1));
  const total = spread * (count - 1);
  return W / 2 - total / 2 + index * spread - CARD_W / 2;
}

// Deterministic-ish helpers shared by map and combat generation.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
