// Rinjani Ember — game state machine and input. Screens: title, map,
// combat, reward, choice (rest/shrine), shop, win/lose. A run is one
// climb: pick a road on the map, fight with a deck that grows as you
// rise, and face the Caldera Maw at the summit.

import { starterDeck, rewardChoices, CARDS } from './cards.js';
import { encounterFor } from './enemies.js';
import { generateMap, nodeById } from './map.js';
import { startCombat, beginPlayerTurn, playCard, endPlayerTurn, canPlay } from './combat.js';
import {
  renderTitle, renderMap, renderCombat, renderReward,
  renderChoice, renderShop, renderEnd,
} from './render.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const mouse = { x: -1, y: -1 };
let buttons = [];
let rand = Math.random;

const state = {
  screen: 'title',
  t: 0,
  run: null,
  combat: null,
  reachable: [],
  currentNode: null,
  choices: [],
  rewardTitle: '',
  rewardSub: '',
  afterReward: 'map',
  choiceTitle: '',
  choiceLines: [],
  choiceOptions: [],
  shopStock: [],
  best: null,
};

try {
  state.best = localStorage.getItem('rinjani-ember-best');
} catch { /* storage may be unavailable; the game plays the same */ }

function newRun() {
  state.run = {
    hp: 80, maxHp: 80, gold: 60, maxEnergy: 3,
    deck: starterDeck(),
    map: generateMap(rand),
    cleared: 0,
  };
  state.reachable = state.run.map[0].map((n) => n.id);
  state.currentNode = null;
  state.screen = 'map';
}

function saveBest(label) {
  try {
    const prev = localStorage.getItem('rinjani-ember-best');
    if (!prev || label > prev) {
      localStorage.setItem('rinjani-ember-best', label);
      state.best = label;
    }
  } catch { /* ignore */ }
}

function enterNode(node) {
  state.currentNode = node;
  const run = state.run;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const ids = node.type === 'boss'
      ? ['caldera_maw']
      : encounterFor(node.row, rand, node.type === 'elite');
    state.combat = startCombat(run, ids, rand);
    beginPlayerTurn(run, state.combat, rand);
    state.combat.log.push(node.type === 'boss'
      ? 'The Caldera Maw rises from the crater lake.'
      : 'Enemies approach through the ash.');
    state.screen = 'combat';
  } else if (node.type === 'rest') {
    state.choiceTitle = 'A Sheltered Ledge';
    state.choiceLines = [
      'Warm stone, a thin spring, and a moment to breathe',
      'above the ash line. The summit waits.',
    ];
    state.choiceOptions = [
      { label: `Rest — heal ${Math.floor(run.maxHp * 0.3)} HP`, apply: () => {
        run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
      } },
      { label: 'Meditate — +6 max HP', apply: () => { run.maxHp += 6; run.hp += 6; } },
    ];
    state.screen = 'choice';
  } else if (node.type === 'event') {
    const roll = rand();
    if (roll < 0.5) {
      state.choiceTitle = 'Shrine of the First Ember';
      state.choiceLines = [
        'An old shrine keeper tends a flame that never dies.',
        '"Leave an offering, pilgrim, and carry more fire."',
      ];
      state.choiceOptions = [
        { label: 'Offer 40 gold — gain +1 max Energy', disabled: run.gold < 40, apply: () => {
          run.gold -= 40; run.maxEnergy += 1; sfx.coin();
        } },
        { label: 'Bow and walk on', apply: () => {} },
      ];
    } else {
      state.choiceTitle = 'A Fallen Pilgrim\'s Pack';
      state.choiceLines = [
        'Half-buried in ash: a pack, a purse, and a card',
        'wrapped in oilcloth. The mountain gives, sometimes.',
      ];
      state.choiceOptions = [
        { label: 'Take the purse — +70 gold', apply: () => { run.gold += 70; sfx.coin(); } },
        { label: 'Take the card — add a rare card', apply: () => {
          state.choices = rewardChoices(rand, 3);
          state.rewardTitle = 'The Oilcloth Card';
          state.rewardSub = 'Choose one card to add to your deck';
          state.afterReward = 'map';
          state.screen = 'reward';
        } },
      ];
    }
    state.screen = 'choice';
  } else if (node.type === 'shop') {
    state.shopStock = rewardChoices(rand, 3).map((cardId) => ({
      cardId,
      price: CARDS[cardId].rarity === 'rare' ? 150 : CARDS[cardId].rarity === 'uncommon' ? 95 : 55,
      sold: false,
    }));
    state.screen = 'shop';
  }
}

function finishNode() {
  const node = state.currentNode;
  if (node) {
    node.done = true;
    state.run.cleared++;
    state.reachable = node.next.slice();
  }
  state.currentNode = null;
}

function combatWon() {
  const node = state.currentNode;
  const run = state.run;
  sfx.win();
  if (node.type === 'boss') {
    finishNode();
    saveBest('Summit reached');
    state.screen = 'win';
    return;
  }
  const gold = node.type === 'elite' ? 55 + Math.floor(rand() * 30) : 18 + Math.floor(rand() * 20);
  run.gold += gold;
  state.choices = rewardChoices(rand, 3);
  state.rewardTitle = node.type === 'elite' ? 'Elite Defeated!' : 'Victory!';
  state.rewardSub = `+${gold} gold — choose a card for your deck`;
  state.afterReward = 'map';
  finishNode();
  state.screen = 'reward';
}

function tryPlayCard(handIndex) {
  const combat = state.combat;
  if (!canPlay(combat, handIndex)) return;
  const card = CARDS[combat.hand[handIndex]];
  if (card.target === 'enemy') {
    const alive = combat.enemies.filter((e) => !e.dead);
    if (alive.length === 1) {
      playCard(state.run, combat, handIndex, alive[0], rand);
      afterPlay(card);
    } else {
      combat.selected = combat.selected === handIndex ? -1 : handIndex;
      sfx.card();
    }
  } else {
    playCard(state.run, combat, handIndex, null, rand);
    afterPlay(card);
  }
}

function afterPlay(card) {
  if (card.kind === 'attack') sfx.hit();
  else if (card.effects.some((e) => e.block)) sfx.block();
  else sfx.card();
  if (state.combat.over === 'win') combatWon();
}

function handleAction(action, data) {
  const run = state.run;
  if (action === 'start' || action === 'restart') { newRun(); return; }
  if (action === 'node') {
    const node = nodeById(run.map, data);
    if (node) enterNode(node);
    return;
  }
  if (action === 'card') { tryPlayCard(data); return; }
  if (action === 'enemy') {
    const combat = state.combat;
    if (combat.selected >= 0 && !combat.enemies[data].dead) {
      const card = CARDS[combat.hand[combat.selected]];
      playCard(run, combat, combat.selected, combat.enemies[data], rand);
      afterPlay(card);
    }
    return;
  }
  if (action === 'endTurn') {
    const hpBefore = run.hp;
    endPlayerTurn(run, state.combat, rand);
    if (run.hp < hpBefore) sfx.hurt(); else sfx.turn();
    if (state.combat.over === 'lose') {
      sfx.lose();
      saveBest(`${run.cleared} rooms cleared`);
      state.screen = 'lose';
    } else if (state.combat.over === 'win') {
      combatWon();
    }
    return;
  }
  if (action === 'reward') {
    run.deck.push(state.choices[data]);
    sfx.coin();
    state.screen = state.afterReward;
    return;
  }
  if (action === 'skipReward') { state.screen = state.afterReward; return; }
  if (action === 'choice') {
    const opt = state.choiceOptions[data];
    if (opt.disabled) return;
    finishNode();
    opt.apply();
    if (state.screen === 'choice') state.screen = 'map';
    return;
  }
  if (action === 'buy') {
    const item = state.shopStock[data];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      run.deck.push(item.cardId);
      sfx.coin();
    }
    return;
  }
  if (action === 'leaveShop') { finishNode(); state.screen = 'map'; }
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
  mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
});

canvas.addEventListener('click', () => {
  // Topmost region wins: cards sit above enemy hit boxes in the list order
  // they were drawn, so search from the end.
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h) {
      handleAction(b.action, b.data);
      return;
    }
  }
  if (state.screen === 'combat' && state.combat) state.combat.selected = -1;
});

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'm') { toggleMute(); return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { newRun(); return; }
  if (state.screen !== 'combat') return;
  if (key === 'e' || key === 'enter') { handleAction('endTurn'); return; }
  const n = parseInt(key, 10);
  if (n >= 1 && n <= state.combat.hand.length) tryPlayCard(n - 1);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.t += dt;
  if (state.combat) {
    for (const enemy of state.combat.enemies) {
      enemy.flash = Math.max(0, enemy.flash - dt * 3);
      enemy.lunge = Math.max(0, enemy.lunge - dt * 2.4);
    }
    for (const f of state.combat.floaters) f.t += dt * 0.9;
    state.combat.floaters = state.combat.floaters.filter((f) => f.t < 1);
  }
  buttons = [];
  if (state.screen === 'title') renderTitle(ctx, state, buttons, mouse);
  else if (state.screen === 'map') renderMap(ctx, state, buttons, mouse);
  else if (state.screen === 'combat') renderCombat(ctx, state, buttons, mouse);
  else if (state.screen === 'reward') renderReward(ctx, state, buttons, mouse);
  else if (state.screen === 'choice') renderChoice(ctx, state, buttons, mouse);
  else if (state.screen === 'shop') renderShop(ctx, state, buttons, mouse);
  else renderEnd(ctx, state, buttons, mouse);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
