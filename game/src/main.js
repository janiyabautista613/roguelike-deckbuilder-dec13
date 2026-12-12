// main.js — boot, run flow between rooms, rewards, shop, rest, events, input.
import { S, say, freshStats, hasRelic, clamp } from './state.js';
import { makeRng, seedFromText } from './rng.js';
import { CARDS, STARTER_DECK, REWARD_POOL, RELICS, POTIONS, cardDef } from './cards.js';
import { generateMap } from './map.js';
import { spawnEnemy } from './enemies.js';
import { startCombat, playCard, endTurn, usePotion, aliveEnemies } from './combat.js';
import { render, fitStage, floater, closeModal, deckModal, helpModal } from './render.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
S.seed = params.get('seed') ? seedFromText(params.get('seed')) : Math.floor(Math.random() * 1e9);
S.shot = params.get('shot');

function newRun() {
  S.rng = makeRng(S.seed);
  S.hp = 72; S.maxHp = 72; S.gold = 99; S.floor = 0;
  S.deck = STARTER_DECK.map((id) => ({ id, up: false }));
  S.relics = []; S.potions = ['tonic'];
  S.map = generateMap(S.rng);
  S.currentNode = null; S.visited = new Set(); S.path = [];
  S.combat = null; S.reward = null; S.end = null; S.log = []; S.busy = false;
  S.stats = freshStats();
  S.screen = 'map';
  say('The chart is wet. The way down is glowing.');
  sfx('ping');
  render();
}

function gainGold(n) { S.gold += n; S.stats.goldEarned += n; }
function gainRelic(id) {
  if (!id || hasRelic(id)) { gainGold(40); return null; }
  S.relics.push({ id }); S.stats.relics++;
  if (id === 'anchorR') gainGold(25);
  return id;
}
function randomRelic() {
  const pool = Object.keys(RELICS).filter((id) => !hasRelic(id));
  return pool.length ? S.rng.pick(pool) : null;
}
function randomPotion() { return S.rng.pick(Object.keys(POTIONS)); }

function draftChoices(count, eliteBonus = false) {
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = S.rng.weighted(eliteBonus
      ? [['common', 34], ['uncommon', 42], ['rare', 24]]
      : [['common', 58], ['uncommon', 32], ['rare', 10]]);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !picks.includes(id));
    if (pool.length) picks.push(S.rng.pick(pool));
  }
  return picks.map((id) => ({ id, up: false }));
}

function enterNode(nodeId) {
  const node = S.map.byId[nodeId];
  if (!node) return;
  S.currentNode = nodeId;
  S.visited.add(nodeId);
  S.path.push(nodeId);
  S.floor = node.row + 1;
  S.stats.floors = Math.max(S.stats.floors, S.floor);
  sfx('select');
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'shop') openShop();
  else if (node.type === 'rest') { S.screen = 'rest'; render(); }
  else if (node.type === 'treasure') openTreasure();
  else openEvent();
}

function combatWon(kind) {
  S.stats.fights++;
  if (kind === 'elite') S.stats.elites++;
  if (kind === 'boss') {
    S.end = { won: true, text: 'Her maw closes on a mouthful of wreckage and nothing else. You surface with the salvage of a city — and a story no one at the dock will believe.' };
    S.screen = 'end'; sfx('win'); render(); return;
  }
  let healed = 0;
  if (hasRelic('pearl')) { healed = Math.min(4, S.maxHp - S.hp); S.hp += healed; }
  const gold = kind === 'elite' ? S.rng.int(38, 55) : S.rng.int(14, 26);
  gainGold(gold);
  const relic = kind === 'elite' ? gainRelic(randomRelic()) : null;
  const potion = S.potions.length < 3 && S.rng.chance(0.35) ? randomPotion() : null;
  if (potion) S.potions.push(potion);
  S.reward = {
    title: kind === 'elite' ? 'Elite slain! The wreck gives up its treasure.' : 'Victory — the water clears.',
    gold, relic, potion, healed,
    cards: draftChoices(hasRelic('mapR') ? 4 : 3, kind === 'elite'),
  };
  S.screen = 'reward';
  render();
}

function gameOver() {
  S.end = { won: false, text: `The glass tide closes over floor ${S.floor}. Somewhere below, a lantern still burns for the next salvager.` };
  S.screen = 'end'; sfx('lose'); render();
}

function price(base) { return hasRelic('anchorR') ? Math.round(base * 0.8) : base; }

function openShop() {
  const cards = draftChoices(3).map((inst) => ({
    inst, sold: false,
    price: price({ common: 48, uncommon: 72, rare: 118 }[CARDS[inst.id].rarity] + S.rng.int(-6, 8)),
  }));
  const relicId = randomRelic();
  S.shop = {
    cards, removed: false, removePrice: price(75),
    relic: relicId ? { id: relicId, price: price(145), sold: false } : null,
    potion: { id: randomPotion(), price: price(42), sold: false },
  };
  S.screen = 'shop'; render();
}

function openTreasure() {
  const gold = S.rng.int(42, 68);
  gainGold(gold);
  const relic = gainRelic(randomRelic());
  const potion = S.potions.length < 3 ? randomPotion() : null;
  if (potion) S.potions.push(potion);
  S.reward = { gold, relic, potion };
  S.screen = 'treasure'; sfx('coin'); render();
}

const EVENTS = [
  { icon: '🛎️', title: 'A Bell That Should Not Ring', text: 'In a flooded chapel, a bronze bell sways with no current to move it. Each toll feels like it is counting something. Possibly you.',
    choices: [
      { icon: '🔔', label: 'Ring it back', sub: 'Gain a random relic. Lose 7 HP.', run: () => { hurt(7); gainRelic(randomRelic()); } },
      { icon: '🤿', label: 'Swim past quietly', sub: 'Heal 10 HP.', run: () => { S.hp = clamp(S.hp + 10, 0, S.maxHp); } },
    ] },
  { icon: '🦑', title: 'The Polite Squid', text: 'A glass squid extends one tentacle holding a watertight ledger. It seems to be offering a trade, and it has very good handwriting.',
    choices: [
      { icon: '🪙', label: 'Trade 40 gold', sub: 'Gain a rare card.', disabled: () => S.gold < 40,
        run: () => { S.gold -= 40; S.deck.push({ id: S.rng.pick(REWARD_POOL.filter((id) => CARDS[id].rarity === 'rare')), up: false }); } },
      { icon: '✂️', label: 'Offer a card instead', sub: 'Remove a random card, gain 55 gold.',
        run: () => { S.deck.splice(Math.floor(S.rng() * S.deck.length), 1); gainGold(55); } },
    ] },
  { icon: '🌋', title: 'Black Smoker Vent', text: 'A chimney of superheated water roars from the seabed, glittering with mineral crust. Your tools could be reforged here — if your gloves hold.',
    choices: [
      { icon: '🔨', label: 'Reforge a tool', sub: 'Upgrade a random card.', run: () => upgradeRandom() },
      { icon: '💎', label: 'Chip the crust', sub: 'Gain 65 gold. Lose 5 HP.', run: () => { gainGold(65); hurt(5); } },
    ] },
  { icon: '🐋', title: 'A Whale, Asleep', text: 'An ancient whale sleeps across the passage, barnacles like a garden on its back. Its dreams are audible: slow, green, enormous.',
    choices: [
      { icon: '🌿', label: 'Harvest the garden', sub: 'Gain 2 tonics.', run: () => { S.potions.push(randomPotion(), randomPotion()); S.potions = S.potions.slice(0, 3); } },
      { icon: '💤', label: 'Rest in its shadow', sub: 'Heal 16 HP.', run: () => { S.hp = clamp(S.hp + 16, 0, S.maxHp); } },
    ] },
];

function hurt(n) { S.hp -= n; if (S.hp <= 0) gameOver(); }
function upgradeRandom() {
  const pool = S.deck.filter((c) => !c.up);
  if (pool.length) S.rng.pick(pool).up = true;
}

function openEvent() {
  const ev = S.rng.pick(EVENTS);
  S.event = { ...ev, choices: ev.choices.map((ch) => ({ ...ch, disabled: ch.disabled ? ch.disabled() : false })) };
  S.screen = 'event'; render();
}

function backToMap() { S.screen = 'map'; sfx('ping'); render(); }

// ---- actions wired to every button via data-act ----
S.actions = {
  newRun: () => { S.seed = params.get('seed') ? S.seed : Math.floor(Math.random() * 1e9); newRun(); },
  node: (id) => enterNode(id),
  card: (i) => { const idx = Number(i); const inst = S.combat.hand[idx];
    if (inst && cardDef(inst).target === 'enemy' && aliveEnemies().length > 1) {
      S.combat.selected = S.combat.selected === idx ? -1 : idx; sfx('select'); render();
    } else playCard(idx); },
  enemy: (uid) => { if (S.combat.selected >= 0) playCard(S.combat.selected, Number(uid)); },
  endTurn: () => endTurn(),
  potion: (i) => { if (S.screen === 'combat') usePotion(Number(i)); },
  rewardCard: (i) => { S.deck.push(S.reward.cards[Number(i)]); sfx('power'); backToMap(); },
  rewardSkip: () => backToMap(),
  shopCard: (i) => { const item = S.shop.cards[Number(i)];
    if (S.gold >= item.price && !item.sold) { S.gold -= item.price; item.sold = true; S.deck.push(item.inst); sfx('coin'); render(); } },
  shopRelic: () => { const r = S.shop.relic;
    if (r && S.gold >= r.price && !r.sold) { S.gold -= r.price; r.sold = true; gainRelic(r.id); sfx('coin'); render(); } },
  shopPotion: () => { const p = S.shop.potion;
    if (p && S.gold >= p.price && !p.sold && S.potions.length < 3) { S.gold -= p.price; p.sold = true; S.potions.push(p.id); sfx('coin'); render(); } },
  shopRemove: () => { if (S.gold >= S.shop.removePrice && !S.shop.removed) deckModal('shopRemovePick', '✂️ Cut which card?'); },
  shopRemovePick: (i) => { S.gold -= S.shop.removePrice; S.shop.removed = true;
    S.deck.splice(Number(i), 1); closeModal(); sfx('coin'); render(); },
  restHeal: () => { S.hp = clamp(S.hp + Math.round(S.maxHp * 0.3), 0, S.maxHp); sfx('power'); backToMap(); },
  restUpgrade: () => deckModal('restUpgradePick', '🔨 Upgrade which card?'),
  restUpgradePick: (i) => { S.deck[Number(i)].up = true; closeModal(); sfx('power'); backToMap(); },
  eventChoice: (i) => { S.event.choices[Number(i)].run(); if (S.screen !== 'end') backToMap(); },
  leaveRoom: () => backToMap(),
  deck: () => deckModal(),
  help: () => helpModal(),
  mute: () => { S.muted = !S.muted; render(); },
  closeModal: () => closeModal(),
  combatWon, gameOver,
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  if (el.dataset.act === 'closeModal' && e.target !== el && !e.target.closest('button')) return;
  const fn = S.actions[el.dataset.act];
  if (fn) fn(el.dataset.arg);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    if (S.combat && S.combat.selected >= 0) { S.combat.selected = -1; render(); }
    return;
  }
  if (document.querySelector('.modal-backdrop')) return;
  if (S.screen === 'combat') {
    if (e.key >= '1' && e.key <= '9') S.actions.card(Number(e.key) - 1);
    else if (e.key === ' ' || e.key.toLowerCase() === 'e') { e.preventDefault(); endTurn(); }
  }
  if (e.key.toLowerCase() === 'd' && S.screen !== 'title') deckModal();
  if (e.key.toLowerCase() === 'h') helpModal();
  if (e.key === 'Enter' && (S.screen === 'title' || S.screen === 'end')) S.actions.newRun();
});

window.addEventListener('resize', fitStage);

// Ambient bubbles drifting up through the whole game.
function spawnBubbles() {
  const layer = document.getElementById('bubbles');
  for (let i = 0; i < 26; i++) {
    const b = document.createElement('span');
    b.className = 'bubble';
    const size = 4 + Math.random() * 16;
    b.style.width = b.style.height = `${size}px`;
    b.style.left = `${Math.random() * 100}%`;
    b.style.animationDuration = `${9 + Math.random() * 14}s`;
    b.style.animationDelay = `${-Math.random() * 16}s`;
    layer.appendChild(b);
  }
}

// ---- screenshot staging: real game states, arranged richly (?shot=combat|map|reward|boss) ----
function stageShot(kind) {
  newRun();
  S.deck.push(...['grasp', 'coral', 'bait', 'hooks', 'current', 'salt'].map((id) => ({ id, up: id === 'hooks' })));
  S.relics = [{ id: 'compass' }, { id: 'hook' }, { id: 'vial' }, { id: 'lanternR' }];
  S.potions = ['bomb', 'salve', 'tonic'];
  S.gold = 214; S.hp = 54;
  if (kind === 'map') {
    // Walk a plausible path halfway down so the chart shows progress + choices.
    let node = S.map.rows[0][0];
    for (let r = 0; r < 6; r++) {
      S.visited.add(node.id); S.currentNode = node.id; S.path.push(node.id);
      node = S.map.byId[node.next[0]];
    }
    S.floor = 6; S.screen = 'map'; render(); return;
  }
  if (kind === 'reward') {
    S.floor = 7;
    S.reward = { title: 'Elite slain! The wreck gives up its treasure.', gold: 47, relic: 'fang',
      potion: 'venomP', healed: 4,
      cards: [{ id: 'grasp', up: false }, { id: 'bloom', up: false }, { id: 'shatter', up: false }] };
    S.screen = 'reward'; render(); return;
  }
  if (kind === 'boss') {
    S.floor = 13; S.hp = 47;
    startCombat('boss');
    const c = S.combat; const boss = c.enemies[0];
    boss.hp = 112; boss.venom = 6; boss.vuln = 2;
    boss.intent = { kind: 'attack', dmg: 8, hits: 3, label: 'Thousand Hooks' };
    c.hand = ['grasp', 'plate', 'salt', 'oxygen', 'shatter'].map((id) => ({ id, up: id === 'plate' }));
    c.block = 11; c.might = 2; c.turn = 4; c.energy = 3;
    c.discard = [{ id: 'jab' }, { id: 'net' }, { id: 'current' }, { id: 'hooks' }];
    S.log = ['Mother of Wrecks: She Gathers Wrecks.', 'Played Coral Carapace.', '☠ Venom ticks for 7.'];
    render();
    floater(boss, '-18', 'big');
    return;
  }
  // Default: a rich mid-run fight against three creatures.
  S.floor = 6;
  startCombat('battle');
  const c = S.combat;
  // Force the staged trio regardless of the encounter roll.
  {
    c.enemies = ['squid', 'brute', 'bell'].map((id) => spawnEnemy(id, 6, S.rng));
    const [squid, brute, bell] = c.enemies;
    squid.hp = 24; squid.venom = 4;
    squid.intent = { kind: 'debuff', weak: 2, label: 'Ink Cloud' };
    brute.hp = 41; brute.block = 9; brute.might = 1;
    brute.intent = { kind: 'attack', dmg: 13, label: 'Wrecking Swing' };
    bell.hp = 19; bell.vuln = 2;
    bell.intent = { kind: 'attack', dmg: 8, label: 'Tolling Slam' };
    c.hand = ['grasp', 'ink', 'hooks', 'salt', 'current'].map((id) => ({ id, up: id === 'hooks' }));
    c.block = 8; c.turn = 3; c.energy = 3;
    c.drawPile = c.drawPile.slice(0, 9);
    c.discard = [{ id: 'jab' }, { id: 'plate' }, { id: 'net' }];
    c.exhaust = [{ id: 'valve' }];
    S.log = ['Barnacle Brute: Fortify. 🛡 +9', 'Played Twin Hooks+.', 'Glass Squid takes ☠ 4 Venom.'];
    render();
    floater(brute, '-14', 'big');
    floater(squid, '☠ -4', 'venom');
  }
}

spawnBubbles();
if (S.shot) stageShot(S.shot);
else { S.screen = 'title'; render(); }
