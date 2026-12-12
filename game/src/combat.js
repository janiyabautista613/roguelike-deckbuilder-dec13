// combat.js — turn engine: Breath, hands, piles, intents landing, statuses ticking.
import { S, say, hasRelic, clamp } from './state.js';
import { cardDef } from './cards.js';
import { spawnEnemy, chooseIntent, encounterFor } from './enemies.js';
import { render, floater, shakeFigure, burstAt } from './render.js';
import { sfx } from './audio.js';

export function startCombat(kind) {
  const ids = encounterFor(S.floor, kind, S.rng);
  const c = {
    kind, turn: 1, energy: 3, maxEnergy: 3, block: 0, might: 0,
    venom: 0, vuln: 0, weak: 0, powers: {}, selected: -1, over: false,
    enemies: ids.map((id) => spawnEnemy(id, S.floor, S.rng)),
    drawPile: S.rng.shuffle(S.deck.map((inst) => ({ ...inst }))),
    hand: [], discard: [], exhaust: [], firstAttack: true,
  };
  S.combat = c;
  if (hasRelic('compass')) c.block += 6;
  if (hasRelic('fang')) c.might += 1;
  if (hasRelic('gill')) c.energy += 1;
  if (hasRelic('vial')) for (const e of c.enemies) e.venom += 3;
  drawCards(5 + (hasRelic('lanternR') ? 1 : 0));
  say(kind === 'boss' ? 'The Mother of Wrecks rises from the hull-field!' :
      kind === 'elite' ? 'An elite horror blocks the way down!' : 'Something moves in the green dark…');
  S.screen = 'combat';
  render();
}

export function aliveEnemies() { return S.combat.enemies.filter((e) => e.hp > 0); }

export function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = S.rng.shuffle(c.discard);
      c.discard = [];
      say('Discard shuffled back into the draw pile.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function applyStatus(target, key, amt, label) {
  if (!amt) return;
  target[key] += amt;
  floater(target, `${label} ${amt}`, 'status');
}

// Damage to an enemy, honouring Weak (attacker), Vulnerable (defender) and Block.
export function damageEnemy(enemy, base, opts = {}) {
  const c = S.combat;
  if (enemy.hp <= 0) return 0;
  let amt = base + (opts.fromCard ? c.might : 0);
  if (opts.fromCard && c.weak > 0) amt = Math.floor(amt * 0.75);
  if (enemy.vuln > 0) amt = Math.floor(amt * 1.5);
  amt = Math.max(0, amt);
  const blocked = Math.min(enemy.block, amt);
  enemy.block -= blocked;
  const dealt = amt - blocked;
  enemy.hp -= dealt;
  S.stats.damageDealt += dealt;
  floater(enemy, blocked && !dealt ? `🛡 ${blocked}` : `-${dealt}`, dealt >= 15 ? 'big' : 'dmg');
  shakeFigure(enemy);
  burstAt(enemy, '#ff7a59');
  sfx('hit');
  if (opts.fromCard && c.powers.venomOnHit && enemy.hp > 0) applyStatus(enemy, 'venom', c.powers.venomOnHit, '☠');
  if (enemy.hp <= 0) { say(`${enemy.name} sinks, defeated!`); sfx('die'); burstAt(enemy, '#ffe45e'); }
  return dealt;
}

export function damagePlayer(base, source) {
  const c = S.combat;
  let amt = base;
  if (source && source.weak > 0) amt = Math.floor(amt * 0.75);
  if (c.vuln > 0) amt = Math.floor(amt * 1.5);
  const blocked = Math.min(c.block, amt);
  c.block -= blocked;
  const dealt = amt - blocked;
  S.hp -= dealt;
  floater('player', blocked && !dealt ? `🛡 ${blocked}` : `-${dealt}`, 'hurt');
  shakeFigure('player');
  if (dealt > 0) sfx('hurt'); else sfx('block');
  return dealt;
}

function gainBlock(amt) {
  if (!amt) return;
  S.combat.block += amt;
  floater('player', `🛡 +${amt}`, 'block');
  sfx('block');
}

export function canAfford(inst) { return cardDef(inst).cost <= S.combat.energy; }

// Play hand[handIdx] at an enemy (or null for self/all/random cards).
export function playCard(handIdx, targetUid = null) {
  const c = S.combat;
  if (!c || c.over || S.busy) return false;
  const inst = c.hand[handIdx];
  if (!inst) return false;
  const def = cardDef(inst);
  if (def.cost > c.energy) { say('Not enough Breath!'); sfx('select'); return false; }
  const alive = aliveEnemies();
  let target = alive.find((e) => e.uid === targetUid) || null;
  if (def.target === 'enemy' && !target) {
    if (alive.length === 1) target = alive[0];
    else { c.selected = handIdx; render(); return false; }
  }
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  c.selected = -1;
  S.stats.cardsPlayed++;
  sfx(def.type === 'Power' ? 'power' : 'card');
  say(`Played ${def.name}${def.up ? '+' : ''}.`);

  if (def.block) gainBlock(def.block);
  if (def.energy) { c.energy += def.energy; floater('player', `🫧 +${def.energy}`, 'energy'); }
  if (def.heal) { S.hp = clamp(S.hp + def.heal, 0, S.maxHp); floater('player', `✚ +${def.heal}`, 'heal'); }
  if (def.power) {
    for (const [k, v] of Object.entries(def.power)) c.powers[k] = (c.powers[k] || 0) + v;
    if (def.power.might) c.might += def.power.might;
    if (hasRelic('bell')) gainBlock(8);
    floater('player', '✦ POWER', 'status');
  }

  const targets = def.target === 'all' ? alive : def.target === 'enemy' ? [target] : [];
  if (def.dmg || def.special) {
    const hits = def.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (def.target === 'random') {
        const pool = aliveEnemies();
        if (!pool.length) break;
        strike(S.rng.pick(pool), def);
      } else for (const e of targets) strike(e, def);
    }
  }
  for (const e of targets) {
    if (e.hp <= 0) continue;
    applyStatus(e, 'venom', def.venom, '☠ VENOM');
    applyStatus(e, 'vuln', def.vuln, '◆ VULN');
    applyStatus(e, 'weak', def.weak, '▼ WEAK');
  }
  if (def.draw) drawCards(def.draw);

  if (def.type === 'Power' || def.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);

  render();
  checkCombatEnd();
  return true;
}

function strike(enemy, def) {
  const c = S.combat;
  let base = def.dmg || 0;
  if (def.special === 'venomBonus') base += enemy.venom;
  if (def.special === 'blockStrike') base = c.block;
  if (def.type === 'Attack' && c.firstAttack) {
    c.firstAttack = false;
    if (hasRelic('hook')) base += 6;
  }
  damageEnemy(enemy, base, { fromCard: true });
}

export function usePotion(index) {
  const c = S.combat;
  const id = S.potions[index];
  if (!id || !c || c.over || S.busy) return;
  S.potions.splice(index, 1);
  if (id === 'tonic') { c.energy += 2; floater('player', '🫧 +2', 'energy'); }
  if (id === 'salve') { S.hp = clamp(S.hp + 12, 0, S.maxHp); floater('player', '✚ +12', 'heal'); }
  if (id === 'blockP') gainBlock(14);
  if (id === 'bomb') for (const e of aliveEnemies()) damageEnemy(e, 14);
  if (id === 'venomP') for (const e of aliveEnemies()) applyStatus(e, 'venom', 8, '☠ VENOM');
  sfx('power');
  render();
  checkCombatEnd();
}

function checkCombatEnd() {
  const c = S.combat;
  if (!c || c.over) return;
  if (S.hp <= 0) { c.over = true; setTimeout(() => S.actions.gameOver(), S.shot ? 0 : 700); return; }
  if (!aliveEnemies().length) {
    c.over = true;
    sfx('win');
    setTimeout(() => S.actions.combatWon(c.kind), S.shot ? 0 : 800);
  }
}

// End the player turn: discard (keeping Retain), then each enemy acts on its intent.
export function endTurn() {
  const c = S.combat;
  if (!c || c.over || S.busy) return;
  S.busy = true;
  c.selected = -1;
  const kept = [];
  for (const inst of c.hand) (cardDef(inst).retain ? kept : c.discard).push(inst);
  c.hand = kept;
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  sfx('turn');
  render();

  const queue = aliveEnemies();
  let i = 0;
  const step = () => {
    if (S.hp <= 0 || !aliveEnemies().length) { S.busy = false; checkCombatEnd(); return; }
    if (i >= queue.length) { S.busy = false; startPlayerTurn(); return; }
    const enemy = queue[i++];
    if (enemy.hp > 0) enemyActs(enemy);
    render();
    setTimeout(step, S.shot ? 0 : 560);
  };
  setTimeout(step, S.shot ? 0 : 420);
}

function enemyActs(enemy) {
  const c = S.combat;
  enemy.block = 0;
  if (enemy.venom > 0) {
    enemy.hp -= enemy.venom;
    floater(enemy, `☠ -${enemy.venom}`, 'venom');
    sfx('venom');
    enemy.venom--;
    if (enemy.hp <= 0) { say(`${enemy.name} succumbs to Venom!`); sfx('die'); return; }
  }
  const m = enemy.intent;
  say(`${enemy.name}: ${m.label}.`);
  if (m.kind === 'attack') {
    for (let h = 0; h < (m.hits || 1); h++) damagePlayer(m.dmg + enemy.might, enemy);
    if (m.venom) applyStatus(c, 'venom', m.venom, '☠ VENOM');
    if (m.weak) applyStatus(c, 'weak', m.weak, '▼ WEAK');
  } else if (m.kind === 'block') {
    enemy.block += m.amt; floater(enemy, `🛡 +${m.amt}`, 'block'); sfx('block');
  } else if (m.kind === 'buff') {
    if (m.might) { enemy.might += m.might; floater(enemy, `▲ MIGHT +${m.might}`, 'status'); }
    if (m.block) { enemy.block += m.block; floater(enemy, `🛡 +${m.block}`, 'block'); }
    if (m.heal) { enemy.hp = clamp(enemy.hp + m.heal, 0, enemy.maxHp); floater(enemy, `✚ +${m.heal}`, 'heal'); }
    sfx('power');
  } else {
    if (m.venom) applyStatus(c, 'venom', m.venom, '☠ VENOM');
    if (m.weak) applyStatus(c, 'weak', m.weak, '▼ WEAK');
    if (m.vuln) applyStatus(c, 'vuln', m.vuln, '◆ VULN');
    sfx('venom');
  }
  if (enemy.vuln > 0) enemy.vuln--;
  if (enemy.weak > 0) enemy.weak--;
  enemy.intent = chooseIntent(enemy, S.rng);
}

function startPlayerTurn() {
  const c = S.combat;
  c.turn++;
  c.block = 0;
  if (c.venom > 0) {
    S.hp -= c.venom;
    floater('player', `☠ -${c.venom}`, 'venom');
    c.venom--;
    if (S.hp <= 0) { render(); checkCombatEnd(); return; }
  }
  c.energy = c.maxEnergy + (c.powers.energyPerTurn || 0);
  if (c.powers.blockPerTurn) gainBlock(c.powers.blockPerTurn);
  drawCards(5 + (c.powers.drawPerTurn || 0));
  say(`— Turn ${c.turn}. The current shifts. —`);
  sfx('ping');
  render();
}
