// All drawing: the caldera backdrop, the room map, combat with its hand
// of cards and enemy intent badges, and the between-room screens.
// render() also returns the clickable regions for the frame, so input
// always matches what is on screen.

import { W, H, PALETTE as P, FONT, CARD_W, CARD_H, HAND_Y, handX } from './config.js';
import { CARDS, KIND_COLORS } from './cards.js';
import { intentText } from './enemies.js';
import { NODE_STYLE } from './map.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackdrop(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(0.55, P.skyMid);
  sky.addColorStop(1, P.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Ash motes drifting up from the caldera.
  ctx.fillStyle = 'rgba(255,196,107,0.5)';
  for (let i = 0; i < 46; i++) {
    const x = ((i * 173 + t * (8 + (i % 5) * 3)) % (W + 40)) - 20;
    const y = H - ((i * 97 + t * (14 + (i % 7) * 4)) % (H + 40));
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // The volcano: two ridges and a glowing crater lake.
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(0, 470); ctx.lineTo(300, 330); ctx.lineTo(520, 210);
  ctx.lineTo(760, 210); ctx.lineTo(980, 330); ctx.lineTo(W, 460); ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  const glow = ctx.createRadialGradient(640, 215, 10, 640, 215, 190);
  glow.addColorStop(0, 'rgba(255,160,70,0.95)');
  glow.addColorStop(0.4, 'rgba(228,87,46,0.55)');
  glow.addColorStop(1, 'rgba(228,87,46,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.ellipse(640, 215, 150, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb35c';
  ctx.beginPath(); ctx.ellipse(640, 212, 92, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8c42';
  ctx.beginPath(); ctx.ellipse(640, 212, 58, 13, 0, 0, Math.PI * 2); ctx.fill();

  // Lava river down the near slope, and the dark foreground ledge.
  ctx.strokeStyle = 'rgba(255,140,66,0.85)';
  ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(640, 228); ctx.quadraticCurveTo(600, 330, 660, 430);
  ctx.quadraticCurveTo(710, 520, 680, 640);
  ctx.stroke();
  ctx.fillStyle = '#191222';
  ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(0, 640); ctx.quadraticCurveTo(400, 585, 760, 625);
  ctx.quadraticCurveTo(1050, 655, W, 630); ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
}

function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = P.panel; ctx.fill();
  ctx.strokeStyle = P.panelLine; ctx.lineWidth = 1.5; ctx.stroke();
}

function button(ctx, buttons, x, y, w, h, label, action, data, mouse, accent = P.ember) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = hover ? accent : 'rgba(42,34,51,0.92)';
  ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, FONT.hud, hover ? '#241a12' : P.parchment);
  buttons.push({ x, y, w, h, action, data });
}

// --- card art: a small emblem per card, drawn with shapes only ---
function drawCardArt(ctx, art, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  const flame = (col, hgt, wid) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -hgt);
    ctx.quadraticCurveTo(wid, -hgt * 0.2, wid * 0.55, hgt * 0.55);
    ctx.quadraticCurveTo(0, hgt, -wid * 0.55, hgt * 0.55);
    ctx.quadraticCurveTo(-wid, -hgt * 0.2, 0, -hgt);
    ctx.fill();
  };
  if (art === 'flame' || art === 'erupt') {
    flame('#e4572e', 34, 24); flame('#ff8c42', 24, 16); flame('#ffc46b', 14, 9);
    if (art === 'erupt') { flame('#e4572e', 20, 12); }
  } else if (art === 'shield') {
    ctx.fillStyle = '#3ec6b8';
    ctx.beginPath();
    ctx.moveTo(0, -32); ctx.lineTo(26, -20); ctx.lineTo(26, 8);
    ctx.quadraticCurveTo(26, 28, 0, 38);
    ctx.quadraticCurveTo(-26, 28, -26, 8); ctx.lineTo(-26, -20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1f7a72';
    ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(26, -20); ctx.lineTo(26, 8);
    ctx.quadraticCurveTo(26, 28, 0, 38); ctx.closePath(); ctx.fill();
  } else if (art === 'spark') {
    ctx.fillStyle = '#ffc46b';
    for (const [dx, dy, r] of [[-14, 8, 7], [12, -12, 9], [14, 16, 6], [-8, -22, 5]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    flame('#ff8c42', 16, 10);
  } else if (art === 'smoke' || art === 'wind') {
    ctx.strokeStyle = art === 'wind' ? '#a8e6df' : '#b8aec4';
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const dy of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.moveTo(-30, dy);
      ctx.quadraticCurveTo(0, dy - 14, 30, dy);
      ctx.stroke();
    }
  } else if (art === 'blade') {
    ctx.fillStyle = '#241a33';
    ctx.beginPath();
    ctx.moveTo(6, -38); ctx.lineTo(16, 18); ctx.lineTo(2, 26); ctx.lineTo(-10, -6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-4, 24, 10, 16);
  } else if (art === 'crack') {
    ctx.strokeStyle = '#ffb35c'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -36); ctx.lineTo(8, -12); ctx.lineTo(-10, 2); ctx.lineTo(6, 20); ctx.lineTo(-2, 38);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(8, -12); ctx.lineTo(28, -4); ctx.moveTo(-10, 2); ctx.lineTo(-30, 10); ctx.stroke();
  } else if (art === 'coal') {
    ctx.fillStyle = '#33272e';
    ctx.beginPath(); ctx.ellipse(0, 4, 26, 20, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff8c42'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(2, 6); ctx.lineTo(16, -2); ctx.stroke();
    flame('#ff8c42', 18, 11);
  } else if (art === 'heart') {
    ctx.fillStyle = '#e5484d';
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.bezierCurveTo(-38, 2, -24, -30, 0, -14);
    ctx.bezierCurveTo(24, -30, 38, 2, 0, 30);
    ctx.fill();
    flame('#ffc46b', 14, 8);
  } else if (art === 'rune') {
    ctx.strokeStyle = '#9b6dd6'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -26); ctx.lineTo(22, 14); ctx.lineTo(-22, 14); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#ffc46b';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
  } else if (art === 'phoenix') {
    flame('#e4572e', 36, 20); flame('#ffc46b', 24, 13);
    ctx.strokeStyle = '#ff8c42'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, 6); ctx.quadraticCurveTo(-38, -8, -42, -30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 6); ctx.quadraticCurveTo(38, -8, 42, -30); ctx.stroke();
  }
  ctx.restore();
}

export function drawCard(ctx, x, y, cardId, opts = {}) {
  const card = CARDS[cardId];
  const w = CARD_W * (opts.scale || 1);
  const h = CARD_H * (opts.scale || 1);
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.lift ? 22 : 10;
  ctx.shadowOffsetY = opts.lift ? 10 : 4;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = P.parchment; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? P.emberHot : KIND_COLORS[card.kind];
  ctx.lineWidth = opts.selected ? 4 : 3;
  ctx.stroke();
  // Header band in the kind colour, name on top.
  roundRect(ctx, x + 6, y + 6, w - 12, 34, 8);
  ctx.fillStyle = KIND_COLORS[card.kind]; ctx.fill();
  text(ctx, card.name, x + w / 2 + 16, y + 24, FONT.cardName, '#fff7e8');
  // Art window.
  roundRect(ctx, x + 10, y + 46, w - 20, 92, 8);
  const grad = ctx.createLinearGradient(0, y + 46, 0, y + 138);
  grad.addColorStop(0, '#3a1f3d'); grad.addColorStop(1, '#7a2e35');
  ctx.fillStyle = grad; ctx.fill();
  drawCardArt(ctx, card.art, x + w / 2, y + 92, (opts.scale || 1));
  // Kind + rarity line, then rules text.
  text(ctx, `${card.kind.toUpperCase()} · ${card.rarity}`, x + w / 2, y + 150, FONT.tiny, '#8a6a4a');
  const lines = card.text.split('\n');
  lines.forEach((line, i) => {
    text(ctx, line, x + w / 2, y + 172 + i * 19, FONT.cardText, P.ink);
  });
  // Cost orb.
  ctx.beginPath(); ctx.arc(x + 22, y + 22, 19, 0, Math.PI * 2);
  ctx.fillStyle = '#1f7a72'; ctx.fill();
  ctx.strokeStyle = P.emberHot; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, String(card.cost), x + 22, y + 23, '700 22px Verdana, sans-serif', '#ffffff');
  ctx.restore();
}

// --- creatures ---
function drawPlayer(ctx, x, y, t) {
  const bob = Math.sin(t * 2) * 4;
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 118 - bob, 62, 14, 0, 0, Math.PI * 2); ctx.fill();
  // Cloak.
  ctx.fillStyle = '#274b5c';
  ctx.beginPath();
  ctx.moveTo(0, -92); ctx.quadraticCurveTo(52, -60, 58, 30);
  ctx.quadraticCurveTo(60, 96, 44, 116); ctx.lineTo(-44, 116);
  ctx.quadraticCurveTo(-60, 60, -50, -10); ctx.quadraticCurveTo(-44, -72, 0, -92);
  ctx.fill();
  ctx.fillStyle = '#1d3a47';
  ctx.beginPath();
  ctx.moveTo(0, -92); ctx.quadraticCurveTo(52, -60, 58, 30);
  ctx.quadraticCurveTo(60, 96, 44, 116); ctx.lineTo(6, 116);
  ctx.quadraticCurveTo(26, 20, 12, -70); ctx.closePath(); ctx.fill();
  // Hood and face in shadow, ember eyes.
  ctx.fillStyle = '#17303c';
  ctx.beginPath(); ctx.arc(0, -64, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f2129';
  ctx.beginPath(); ctx.arc(2, -60, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.emberHot;
  ctx.beginPath(); ctx.arc(-6, -62, 3.4, 0, Math.PI * 2); ctx.arc(12, -62, 3.4, 0, Math.PI * 2); ctx.fill();
  // Scarf and the ember lantern staff.
  ctx.fillStyle = P.ember;
  ctx.fillRect(-26, -38, 54, 13);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(52, 112); ctx.lineTo(66, -96); ctx.stroke();
  const glow = ctx.createRadialGradient(68, -112, 2, 68, -112, 42);
  glow.addColorStop(0, 'rgba(255,196,107,0.95)');
  glow.addColorStop(1, 'rgba(255,140,66,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(68, -112, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc46b';
  ctx.beginPath(); ctx.arc(68, -112, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx, enemy, x, y, t) {
  const s = enemy.scale;
  const bob = Math.sin(t * 2.2 + x) * 4;
  const lunge = enemy.lunge > 0 ? -Math.sin(enemy.lunge * Math.PI) * 34 : 0;
  ctx.save();
  ctx.translate(x + lunge, y + bob);
  ctx.scale(s, s);
  if (enemy.flash > 0) ctx.globalAlpha = 0.65 + 0.35 * Math.sin(enemy.flash * 20);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 104 - bob / s, 58, 13, 0, 0, Math.PI * 2); ctx.fill();

  if (enemy.art === 'imp') {
    ctx.fillStyle = '#5c2e35';
    ctx.beginPath(); ctx.ellipse(0, 30, 44, 52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a3b3a';
    ctx.beginPath(); ctx.arc(0, -38, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a1f2a';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 26, -62); ctx.lineTo(dir * 52, -96); ctx.lineTo(dir * 40, -48);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = P.emberHot;
    ctx.beginPath(); ctx.arc(-13, -42, 5, 0, Math.PI * 2); ctx.arc(13, -42, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b1d16'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -24, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#fff7e8';
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath(); ctx.moveTo(dx - 4, -16); ctx.lineTo(dx + 4, -16); ctx.lineTo(dx, -4); ctx.closePath(); ctx.fill();
    }
  } else if (enemy.art === 'wraith') {
    ctx.fillStyle = 'rgba(155,180,220,0.75)';
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.quadraticCurveTo(48, -70, 44, 10);
    ctx.quadraticCurveTo(40, 70, 26, 96); ctx.lineTo(10, 72); ctx.lineTo(-4, 100);
    ctx.lineTo(-18, 70); ctx.lineTo(-34, 94);
    ctx.quadraticCurveTo(-48, 30, -42, -30);
    ctx.quadraticCurveTo(-36, -84, 0, -96);
    ctx.fill();
    ctx.fillStyle = '#14101d';
    ctx.beginPath(); ctx.arc(-14, -52, 7, 0, Math.PI * 2); ctx.arc(14, -52, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -26, 9, 15, 0, 0, Math.PI * 2); ctx.fill();
  } else if (enemy.art === 'golem' || enemy.art === 'brute') {
    const body = enemy.art === 'golem' ? '#4a3348' : '#2e2a3d';
    ctx.fillStyle = body;
    roundRect(ctx, -52, -46, 104, 128, 26); ctx.fill();
    ctx.fillStyle = enemy.art === 'golem' ? '#5c4055' : '#3d3852';
    roundRect(ctx, -34, -96, 68, 58, 18); ctx.fill();
    // Glowing cracks.
    ctx.strokeStyle = P.ember; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, -20); ctx.lineTo(-8, 8); ctx.lineTo(-26, 38); ctx.lineTo(2, 66);
    ctx.moveTo(34, -6); ctx.lineTo(16, 26); ctx.lineTo(36, 54);
    ctx.stroke();
    ctx.fillStyle = P.emberHot;
    ctx.beginPath(); ctx.arc(-14, -70, 5.5, 0, Math.PI * 2); ctx.arc(14, -70, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body;
    roundRect(ctx, -86, -30, 34, 92, 16); ctx.fill();
    roundRect(ctx, 52, -30, 34, 92, 16); ctx.fill();
    if (enemy.art === 'brute') {
      ctx.fillStyle = '#17131f';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 30, -92); ctx.lineTo(dir * 62, -138); ctx.lineTo(dir * 48, -82);
        ctx.closePath(); ctx.fill();
      }
    }
  } else if (enemy.art === 'cultist') {
    ctx.fillStyle = '#6b4a1f';
    ctx.beginPath();
    ctx.moveTo(0, -98); ctx.quadraticCurveTo(46, -64, 50, 40);
    ctx.quadraticCurveTo(52, 92, 40, 108); ctx.lineTo(-40, 108);
    ctx.quadraticCurveTo(-52, 40, -46, -30); ctx.quadraticCurveTo(-40, -86, 0, -98);
    ctx.fill();
    ctx.fillStyle = '#0f2129';
    ctx.beginPath(); ctx.arc(0, -62, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(-8, -64, 3.6, 0, Math.PI * 2); ctx.arc(8, -64, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(44, 60); ctx.lineTo(70, -30); ctx.stroke();
    ctx.fillStyle = '#d9bc8a';
    ctx.beginPath(); ctx.arc(72, -42, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(242,193,78,0.8)';
    ctx.beginPath(); ctx.arc(72, -58, 8, 0, Math.PI * 2); ctx.fill();
  } else if (enemy.art === 'maw') {
    ctx.fillStyle = '#4a2c3d';
    ctx.beginPath(); ctx.ellipse(0, 6, 92, 96, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5f3a4a';
    ctx.beginPath(); ctx.ellipse(0, -34, 70, 56, 0, 0, Math.PI * 2); ctx.fill();
    // The mouth: a furnace ringed with obsidian teeth.
    const mouth = ctx.createRadialGradient(0, 34, 4, 0, 34, 56);
    mouth.addColorStop(0, '#ffc46b'); mouth.addColorStop(0.55, '#e4572e'); mouth.addColorStop(1, '#5c1f16');
    ctx.fillStyle = mouth;
    ctx.beginPath(); ctx.ellipse(0, 34, 56, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#17131f';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const tx = Math.cos(a) * 56, ty = 34 + Math.sin(a) * 44;
      ctx.beginPath();
      ctx.moveTo(tx - 8, ty); ctx.lineTo(tx + 8, ty); ctx.lineTo(tx * 0.72, 34 + (ty - 34) * 0.6);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = P.emberHot;
    ctx.beginPath(); ctx.arc(-30, -58, 7, 0, Math.PI * 2); ctx.arc(30, -58, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a33';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 62, -70); ctx.lineTo(dir * 108, -128); ctx.lineTo(dir * 88, -52);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function hpBar(ctx, x, y, w, hp, maxHp, block) {
  roundRect(ctx, x - w / 2, y, w, 17, 8);
  ctx.fillStyle = 'rgba(10,8,16,0.75)'; ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    roundRect(ctx, x - w / 2 + 2, y + 2, (w - 4) * frac, 13, 6);
    ctx.fillStyle = frac > 0.35 ? P.red : '#ff7847'; ctx.fill();
  }
  text(ctx, `${hp} / ${maxHp}`, x, y + 9, '700 13px Verdana, sans-serif', '#ffffff');
  if (block > 0) {
    ctx.beginPath(); ctx.arc(x - w / 2 - 4, y + 8, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#5b7fa6'; ctx.fill();
    ctx.strokeStyle = '#cfe3f5'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, String(block), x - w / 2 - 4, y + 9, '700 14px Verdana, sans-serif', '#ffffff');
  }
}

function statusPips(ctx, x, y, statuses) {
  let cx = x;
  for (const [label, value, color] of statuses) {
    if (!value) continue;
    const w = 58;
    roundRect(ctx, cx, y, w, 22, 11);
    ctx.fillStyle = color; ctx.fill();
    text(ctx, `${label} ${value}`, cx + w / 2, y + 12, '700 12px Verdana, sans-serif', '#1c1420');
    cx += w + 6;
  }
}

function intentBadge(ctx, enemy, x, y) {
  const move = enemy.moves[enemy.moveIndex % enemy.moves.length];
  const label = intentText(move, enemy.strength);
  const icon = move.kind === 'attack' ? '⚔' : move.kind === 'defend' ? '🛡' : move.kind === 'buff' ? '▲' : '▼';
  const w = 104;
  roundRect(ctx, x - w / 2, y, w, 34, 17);
  ctx.fillStyle = move.kind === 'attack' ? 'rgba(120,26,32,0.92)' : 'rgba(36,52,80,0.92)';
  ctx.fill();
  ctx.strokeStyle = P.emberHot; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, `${icon} ${label}`, x, y + 18, '700 17px Verdana, sans-serif', '#fff7e8');
  text(ctx, move.label, x, y - 13, FONT.tiny, 'rgba(244,227,194,0.85)');
}

// --- screens ---
export function renderTitle(ctx, state, buttons, mouse) {
  drawBackdrop(ctx, state.t);
  text(ctx, 'RINJANI EMBER', W / 2, 150, FONT.title, P.parchment);
  text(ctx, 'Deck of the Caldera', W / 2, 202, 'italic 700 30px Georgia, serif', P.emberHot);
  panel(ctx, 340, 248, 600, 168);
  const lines = [
    'Climb the caldera wall room by room, building',
    'your deck as you go. Read each enemy\'s intent,',
    'spend your energy wisely, stack Ember — and',
    'face the Caldera Maw at the summit.',
    '',
    'Click cards to play them · E ends the turn · M mutes',
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 282 + i * 24, FONT.small, P.parchment));
  button(ctx, buttons, W / 2 - 130, 448, 260, 58, 'Begin the Climb', 'start', null, mouse);
  if (state.best) {
    text(ctx, `Best climb: ${state.best}`, W / 2, 545, FONT.small, 'rgba(244,227,194,0.8)');
  }
}

function hud(ctx, run) {
  panel(ctx, 18, 14, 430, 46);
  text(ctx, `♥ ${run.hp} / ${run.maxHp}`, 44, 38, FONT.hud, '#ff9d9d', 'left');
  text(ctx, `◈ ${run.gold} gold`, 190, 38, FONT.hud, P.gold, 'left');
  text(ctx, `Deck ${run.deck.length}`, 330, 38, FONT.hud, P.parchment, 'left');
}

export function renderMap(ctx, state, buttons, mouse) {
  drawBackdrop(ctx, state.t);
  hud(ctx, state.run);
  text(ctx, 'Choose your road up the caldera', 830, 40, FONT.heading, P.parchment);
  const rows = state.run.map;
  // Roads first, then rooms.
  ctx.lineWidth = 3;
  for (const row of rows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const up = rows.flat().find((n) => n.id === nextId);
        const reachable = state.reachable.includes(node.id) || node.done;
        ctx.strokeStyle = reachable ? 'rgba(255,196,107,0.75)' : 'rgba(141,130,150,0.4)';
        ctx.setLineDash(node.done ? [] : [6, 7]);
        ctx.beginPath(); ctx.moveTo(node.x, node.y); ctx.lineTo(up.x, up.y); ctx.stroke();
      }
    }
  }
  ctx.setLineDash([]);
  for (const row of rows) {
    for (const node of row) {
      const style = NODE_STYLE[node.type];
      const isNext = state.reachable.includes(node.id);
      const r = node.type === 'boss' ? 40 : 27;
      const hover = isNext && Math.hypot(mouse.x - node.x, mouse.y - node.y) < r + 6;
      if (isNext) {
        ctx.beginPath(); ctx.arc(node.x, node.y, r + 9 + Math.sin(state.t * 4) * 3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,196,107,0.8)'; ctx.lineWidth = 3; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
      ctx.fillStyle = node.done ? '#3a3145' : hover ? style.color : '#241a33';
      ctx.fill();
      ctx.strokeStyle = style.color; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, node.done ? '✓' : style.icon, node.x, node.y + 1, `${node.type === 'boss' ? 34 : 24}px Verdana, sans-serif`,
        node.done ? P.ash : hover ? '#241a12' : style.color);
      if (isNext || node.type === 'boss') {
        text(ctx, style.label, node.x, node.y + r + 16, FONT.tiny, P.parchment);
      }
      if (isNext) {
        buttons.push({ x: node.x - r, y: node.y - r, w: r * 2, h: r * 2, action: 'node', data: node.id });
      }
    }
  }
}

export function renderCombat(ctx, state, buttons, mouse) {
  drawBackdrop(ctx, state.t);
  const { run, combat } = state;
  hud(ctx, run);
  text(ctx, `Turn ${combat.turn}`, 1210, 38, FONT.hud, P.parchment, 'right');

  // Player.
  drawPlayer(ctx, 290, 292, state.t);
  text(ctx, 'Ember Pilgrim', 290, 404, '700 17px Georgia, serif', P.parchment);
  hpBar(ctx, 290, 416, 190, run.hp, run.maxHp, combat.playerBlock);
  statusPips(ctx, 196, 442, [
    ['Str', combat.strength, P.gold],
    ['Plate', combat.plating, '#a8c8e6'],
    ['Weak', combat.playerWeak, '#b8aec4'],
    ['Vuln', combat.playerVulnerable, '#e5484d'],
  ]);

  // Enemies, spread across the right of the stage.
  const alive = combat.enemies;
  alive.forEach((enemy, i) => {
    const x = alive.length === 1 ? 920 : 760 + i * 300;
    const y = enemy.boss ? 312 : 292;
    enemy.x = x; enemy.y = y;
    if (enemy.dead) {
      ctx.globalAlpha = 0.25;
      drawEnemy(ctx, enemy, x, y + 26, state.t);
      ctx.globalAlpha = 1;
      text(ctx, 'ash', x, y + 60, FONT.small, P.ash);
      return;
    }
    intentBadge(ctx, enemy, x, y - 168 * enemy.scale);
    drawEnemy(ctx, enemy, x, y, state.t);
    text(ctx, enemy.name, x, y + 112, '700 17px Georgia, serif', P.parchment);
    hpBar(ctx, x, y + 124, 180, enemy.hp, enemy.maxHp, enemy.block);
    statusPips(ctx, x - 92, y + 148, [
      ['Ember', enemy.ember, P.ember],
      ['Vuln', enemy.vulnerable, '#e5484d'],
      ['Weak', enemy.weak, '#b8aec4'],
      ['Str', enemy.strength, P.gold],
    ]);
    buttons.push({ x: x - 95, y: y - 130, w: 190, h: 250, action: 'enemy', data: i });
  });

  // Energy orb and piles.
  ctx.beginPath(); ctx.arc(108, 596, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#1f7a72'; ctx.fill();
  ctx.strokeStyle = P.emberHot; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, `${combat.energy}/${run.maxEnergy}`, 108, 590, '700 30px Verdana, sans-serif', '#ffffff');
  text(ctx, 'ENERGY', 108, 620, FONT.tiny, '#c9f2ec');
  panel(ctx, 18, 648, 150, 56);
  text(ctx, `Draw pile ${combat.drawPile.length}`, 93, 668, FONT.small, P.parchment);
  text(ctx, `Discard ${combat.discardPile.length}`, 93, 690, FONT.small, P.ash);

  // The hand.
  combat.hand.forEach((cardId, i) => {
    const card = CARDS[cardId];
    const x = handX(i, combat.hand.length);
    const hover = mouse.x >= x && mouse.x <= x + CARD_W && mouse.y >= HAND_Y && mouse.y <= HAND_Y + CARD_H;
    const lift = hover || combat.selected === i;
    drawCard(ctx, x, HAND_Y - (lift ? 34 : 0), cardId, {
      dim: card.cost > combat.energy,
      selected: combat.selected === i,
      lift,
    });
    text(ctx, String(i + 1), x + CARD_W - 16, HAND_Y - (lift ? 34 : 0) + 20, FONT.tiny, 'rgba(43,29,22,0.6)');
    buttons.push({ x, y: HAND_Y - 34, w: CARD_W, h: CARD_H + 34, action: 'card', data: i });
  });
  if (combat.selected >= 0) {
    text(ctx, 'Choose a target', W / 2, 440, '700 22px Georgia, serif', P.emberHot);
  }

  button(ctx, buttons, 1078, 560, 178, 58, 'End Turn ⏎', 'endTurn', null, mouse);

  // Recent log lines, top right under the turn counter.
  combat.log.slice(-3).forEach((line, i) => {
    text(ctx, line, 1252, 78 + i * 20, FONT.tiny, 'rgba(244,227,194,0.75)', 'right');
  });

  // Floating damage numbers.
  for (const f of combat.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t);
    text(ctx, f.text, f.x, f.y - f.t * 56, '700 30px Verdana, sans-serif', f.color);
    ctx.globalAlpha = 1;
  }
}

export function renderReward(ctx, state, buttons, mouse) {
  drawBackdrop(ctx, state.t);
  hud(ctx, state.run);
  text(ctx, state.rewardTitle, W / 2, 120, FONT.heading, P.parchment);
  text(ctx, state.rewardSub, W / 2, 162, FONT.small, P.emberHot);
  state.choices.forEach((cardId, i) => {
    const x = W / 2 - 300 + i * 216;
    const hover = mouse.x >= x && mouse.x <= x + CARD_W && mouse.y >= 220 && mouse.y <= 220 + CARD_H;
    drawCard(ctx, x, 220 - (hover ? 14 : 0), cardId, { lift: hover });
    buttons.push({ x, y: 206, w: CARD_W, h: CARD_H + 14, action: 'reward', data: i });
  });
  button(ctx, buttons, W / 2 - 110, 520, 220, 52, 'Skip', 'skipReward', null, mouse, P.teal);
}

export function renderChoice(ctx, state, buttons, mouse) {
  drawBackdrop(ctx, state.t);
  hud(ctx, state.run);
  panel(ctx, 290, 150, 700, 400);
  text(ctx, state.choiceTitle, W / 2, 205, FONT.heading, P.parchment);
  state.choiceLines.forEach((line, i) => {
    text(ctx, line, W / 2, 252 + i * 26, FONT.small, P.parchment);
  });
  state.choiceOptions.forEach((opt, i) => {
    button(ctx, buttons, W / 2 - 240, 360 + i * 68, 480, 54, opt.label, 'choice', i, mouse,
      opt.disabled ? '#5c5266' : P.ember);
  });
}

export function renderShop(ctx, state, buttons, mouse) {
  drawBackdrop(ctx, state.t);
  hud(ctx, state.run);
  text(ctx, 'The Ash Merchant', W / 2, 104, FONT.heading, P.parchment);
  text(ctx, '"Cards for gold, pilgrim. The mountain provides."', W / 2, 142, 'italic 16px Georgia, serif', P.emberHot);
  state.shopStock.forEach((item, i) => {
    const x = W / 2 - 300 + i * 216;
    const afford = state.run.gold >= item.price && !item.sold;
    drawCard(ctx, x, 196, item.cardId, { dim: !afford });
    text(ctx, item.sold ? 'SOLD' : `◈ ${item.price} gold`, x + CARD_W / 2, 462, FONT.hud,
      item.sold ? P.ash : afford ? P.gold : '#e5484d');
    if (afford) buttons.push({ x, y: 196, w: CARD_W, h: CARD_H + 44, action: 'buy', data: i });
  });
  button(ctx, buttons, W / 2 - 110, 540, 220, 52, 'Leave', 'leaveShop', null, mouse, P.teal);
}

export function renderEnd(ctx, state, buttons, mouse) {
  drawBackdrop(ctx, state.t);
  const won = state.screen === 'win';
  text(ctx, won ? 'THE SUMMIT IS YOURS' : 'THE MOUNTAIN KEEPS YOU', W / 2, 190, FONT.title,
    won ? P.emberHot : '#c9b8d9');
  panel(ctx, 390, 250, 500, 190);
  const lines = won
    ? ['The Caldera Maw crumbles into the crater lake.',
       'Dawn breaks over Lombok, and the ember you',
       'carried up becomes a lantern for the next pilgrim.']
    : ['Ash settles over the path. Your deck scatters',
       'on the wind — but every climb teaches the road.'];
  lines.forEach((line, i) => text(ctx, line, W / 2, 300 + i * 28, FONT.small, P.parchment));
  text(ctx, `Rooms cleared: ${state.run.cleared}   ·   Deck: ${state.run.deck.length} cards   ·   Gold: ${state.run.gold}`,
    W / 2, 408, FONT.hud, P.gold);
  button(ctx, buttons, W / 2 - 140, 486, 280, 58, 'Climb Again', 'restart', null, mouse);
}
