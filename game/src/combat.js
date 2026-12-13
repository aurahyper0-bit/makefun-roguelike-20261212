// Combat engine: turns, energy, a hand of cards, and enemies whose
// intents are shown before they act. Ember burns at the end of the
// enemy's turn; Vulnerable deepens damage taken; Weak dulls attacks.

import { CARDS } from './cards.js';
import { ENEMIES } from './enemies.js';
import { shuffle } from './config.js';

export function makeEnemy(id, rand) {
  const base = ENEMIES[id];
  const hp = base.hp[0] + Math.floor(rand() * (base.hp[1] - base.hp[0] + 1));
  return {
    id, name: base.name, art: base.art, scale: base.scale, boss: !!base.boss,
    hp, maxHp: hp, block: 0, strength: 0,
    ember: 0, vulnerable: 0, weak: 0,
    moves: base.moves, moveIndex: Math.floor(rand() * base.moves.length),
    flash: 0, lunge: 0, dead: false,
  };
}

export function startCombat(run, enemyIds, rand) {
  return {
    enemies: enemyIds.map((id) => makeEnemy(id, rand)),
    drawPile: shuffle(run.deck, rand),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: run.maxEnergy,
    turn: 1,
    strength: 0,
    plating: 0,
    playerBlock: 0,
    playerWeak: 0,
    playerVulnerable: 0,
    selected: -1,
    log: [],
    floaters: [],
    over: null, // 'win' | 'lose'
  };
}

export function drawCards(combat, count, rand) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = shuffle(combat.discardPile, rand);
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, combat, rand) {
  combat.energy = run.maxEnergy;
  combat.playerBlock = combat.plating;
  drawCards(combat, 5, rand);
}

function damageEnemy(combat, enemy, amount, source) {
  let dmg = amount;
  if (source === 'attack') {
    dmg += combat.strength;
    if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  }
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1;
  combat.floaters.push({ x: enemy.x || 900, y: (enemy.y || 300) - 120, text: `-${dealt}`, color: '#ffc46b', t: 0 });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    combat.log.push(`${enemy.name} crumbles to ash.`);
  }
  return dealt;
}

export function canPlay(combat, handIndex) {
  const card = CARDS[combat.hand[handIndex]];
  return card && card.cost <= combat.energy && !combat.over;
}

// Play a card. For enemy-target cards the caller passes the chosen enemy;
// 'all' and 'self' cards ignore it.
export function playCard(run, combat, handIndex, target, rand) {
  const cardId = combat.hand[handIndex];
  const card = CARDS[cardId];
  if (!card || card.cost > combat.energy || combat.over) return false;
  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  combat.selected = -1;

  const targets = card.target === 'all'
    ? combat.enemies.filter((e) => !e.dead)
    : card.target === 'enemy' ? [target] : [];

  for (const effect of card.effects) {
    if (effect.dmg) {
      for (const enemy of targets) {
        for (let h = 0; h < (effect.hits || 1); h++) {
          if (!enemy.dead) damageEnemy(combat, enemy, effect.dmg, 'attack');
        }
      }
    }
    if (effect.dmgIfEmber) {
      for (const enemy of targets) {
        if (!enemy.dead && enemy.ember > 0) damageEnemy(combat, enemy, effect.dmgIfEmber, 'attack');
      }
    }
    if (effect.ember) for (const enemy of targets) if (!enemy.dead) enemy.ember += effect.ember;
    if (effect.fanEmber) for (const enemy of targets) if (!enemy.dead) enemy.ember *= 2;
    if (effect.vulnerable) for (const enemy of targets) if (!enemy.dead) enemy.vulnerable += effect.vulnerable;
    if (effect.weak) for (const enemy of targets) if (!enemy.dead) enemy.weak += effect.weak;
    if (effect.block) combat.playerBlock += effect.block;
    if (effect.draw) drawCards(combat, effect.draw, rand);
    if (effect.energy) combat.energy += effect.energy;
    if (effect.strength) combat.strength += effect.strength;
    if (effect.plating) combat.plating += effect.plating;
  }

  combat.log.push(`You play ${card.name}.`);
  if (card.exhaust || card.kind === 'power') combat.exhaustPile.push(cardId);
  else combat.discardPile.push(cardId);

  if (combat.enemies.every((e) => e.dead)) combat.over = 'win';
  return true;
}

export function endPlayerTurn(run, combat, rand) {
  // Discard the hand, then each living enemy acts on its shown intent.
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  combat.selected = -1;

  for (const enemy of combat.enemies) {
    if (enemy.dead) continue;
    enemy.block = 0;
    const move = enemy.moves[enemy.moveIndex % enemy.moves.length];
    enemy.moveIndex++;
    enemy.lunge = 1;
    if (move.kind === 'attack') {
      for (let h = 0; h < (move.hits || 1); h++) {
        let dmg = move.dmg + enemy.strength;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (combat.playerVulnerable > 0) dmg = Math.floor(dmg * 1.5);
        const blocked = Math.min(combat.playerBlock, dmg);
        combat.playerBlock -= blocked;
        const dealt = dmg - blocked;
        run.hp -= dealt;
        combat.floaters.push({ x: 300, y: 210, text: `-${dealt}`, color: '#e5484d', t: 0 });
      }
      combat.log.push(`${enemy.name} uses ${move.label}.`);
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      combat.log.push(`${enemy.name} gains ${move.block} Block.`);
    } else if (move.kind === 'buff') {
      enemy.strength += move.strength;
      combat.log.push(`${enemy.name} gains ${move.strength} Strength.`);
    } else if (move.kind === 'debuff') {
      if (move.weak) combat.playerWeak += move.weak;
      if (move.vulnerable) combat.playerVulnerable += move.vulnerable;
      combat.log.push(`${enemy.name} uses ${move.label}.`);
    }
    // Ember burns at the end of the enemy's turn, then fades by one.
    if (enemy.ember > 0 && !enemy.dead) {
      damageEnemy(combat, enemy, enemy.ember, 'ember');
      combat.log.push(`${enemy.name} burns for ${enemy.ember}.`);
      enemy.ember = Math.max(0, enemy.ember - 1);
    }
    if (enemy.vulnerable > 0) enemy.vulnerable--;
    if (enemy.weak > 0) enemy.weak--;
  }

  if (combat.playerWeak > 0) combat.playerWeak--;
  if (combat.playerVulnerable > 0) combat.playerVulnerable--;

  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = 'lose';
    return;
  }
  if (combat.enemies.every((e) => e.dead)) {
    combat.over = 'win';
    return;
  }
  combat.turn++;
  beginPlayerTurn(run, combat, rand);
}
