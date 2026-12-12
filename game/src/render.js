// render.js — draws every screen from state: title, descent chart, combat, rewards.
import { S, esc, clamp } from './state.js';
import { cardDef, RELICS, POTIONS } from './cards.js';
import { intentText } from './enemies.js';
import { NODE_INFO, availableNodes } from './map.js';
import { enemyArt, playerArt, cardArt } from './art.js';

const stage = () => document.getElementById('stage');
const act = (name, arg) => `data-act="${name}"${arg !== undefined ? ` data-arg="${arg}"` : ''}`;

export function hpBar(hp, max, cls = '') {
  const pct = clamp((hp / max) * 100, 0, 100);
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${Math.max(0, hp)} / ${max} HP</span></div>`;
}

function statusChips(u, isPlayer = false) {
  const chips = [];
  if (u.block) chips.push(`<span class="chip block" title="Block absorbs damage">🛡 ${u.block}</span>`);
  if (u.might) chips.push(`<span class="chip might" title="Might: +damage on attacks">▲ Might ${u.might}</span>`);
  if (u.venom) chips.push(`<span class="chip venom" title="Venom: takes this damage each turn">☠ Venom ${u.venom}</span>`);
  if (u.vuln) chips.push(`<span class="chip vuln" title="Vulnerable: takes +50% damage">◆ Vuln ${u.vuln}</span>`);
  if (u.weak) chips.push(`<span class="chip weak" title="Weak: deals -25% damage">▼ Weak ${u.weak}</span>`);
  if (isPlayer && S.combat) {
    const p = S.combat.powers;
    if (p.blockPerTurn) chips.push(`<span class="chip power">✦ Coral +${p.blockPerTurn}🛡/turn</span>`);
    if (p.drawPerTurn) chips.push(`<span class="chip power">✦ Draw +${p.drawPerTurn}/turn</span>`);
    if (p.energyPerTurn) chips.push(`<span class="chip power">✦ Breath +${p.energyPerTurn}/turn</span>`);
    if (p.venomOnHit) chips.push(`<span class="chip power">✦ Hits apply ☠${p.venomOnHit}</span>`);
  }
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '<div class="chips"></div>';
}

export function topBar() {
  const relics = S.relics.map((r) => `<span class="relic" title="${esc(RELICS[r.id].name)} — ${esc(RELICS[r.id].text)}">${RELICS[r.id].icon}</span>`).join('');
  const potions = S.potions.map((id, i) =>
    `<button class="potion" ${act('potion', i)} title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}${S.screen === 'combat' ? ' (click to use)' : ''}">${POTIONS[id].icon}</button>`).join('');
  return `<header id="topbar">
    <div class="brand">🌊 THE GLASS TIDE</div>
    <div class="top-hp">${hpBar(S.hp, S.maxHp, 'player-hp')}</div>
    <div class="top-stat" title="Salvage gold">🪙 <b>${S.gold}</b></div>
    <div class="top-stat" title="Depth">⬇ Floor <b>${S.floor}</b>/13</div>
    <div class="relics">${relics || '<span class="dim">no relics yet</span>'}</div>
    <div class="potions">${potions}</div>
    <button class="top-btn" ${act('deck')} title="View your deck">🂠 Deck ${S.deck.length}</button>
    <button class="top-btn" ${act('help')} title="How to play">? Help</button>
    <button class="top-btn" ${act('mute')} title="Toggle sound">${S.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const c = S.combat;
  const afford = !c || def.cost <= c.energy;
  const cls = ['card', def.rarity, opts.selected ? 'selected' : '', afford ? '' : 'unafford', opts.big ? 'big' : ''].join(' ');
  const key = opts.key ? `<span class="card-key">${opts.key}</span>` : '';
  const price = opts.price !== undefined ? `<span class="card-price">🪙 ${opts.price}</span>` : '';
  return `<button class="${cls}" ${opts.act ? act(opts.act, opts.arg) : ''} ${opts.disabled ? 'disabled' : ''}
      title="${esc(def.name)} — ${esc(def.text)}">
    <span class="card-cost ${afford ? '' : 'cost-red'}">${def.cost}</span>${key}${price}
    <span class="card-name">${esc(def.name)}${def.up ? '<span class="up">+</span>' : ''}</span>
    <span class="card-art">${cardArt(def.icon, def.rarity)}</span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${esc(def.text)}</span>
  </button>`;
}

function pileHtml(label, count, icon, cls) {
  return `<div class="pile ${cls}" title="${label}: ${count} cards"><div class="pile-icon">${icon}</div><b>${count}</b><small>${label}</small></div>`;
}

function combatScreen() {
  const c = S.combat;
  const enemies = c.enemies.map((e) => {
    if (e.hp <= 0) return `<div class="enemy dead"><div class="enemy-figure sunk">${enemyArt(e.art, e.hue)}</div><div class="enemy-name">${esc(e.name)} — sunk</div></div>`;
    const targeted = c.selected >= 0;
    return `<div class="enemy ${e.boss ? 'boss' : ''} ${e.elite ? 'elite' : ''}">
      <div class="intent ${e.intent.kind}" title="Intent: ${esc(e.intent.label)}">${intentText(e)}<small>${esc(e.intent.label)}</small></div>
      <button class="enemy-figure ${targeted ? 'targetable' : ''}" data-uid="${e.uid}" ${act('enemy', e.uid)} title="${esc(e.name)}">${enemyArt(e.art, e.hue)}</button>
      <div class="enemy-name">${e.elite ? '💀 ' : e.boss ? '👑 ' : ''}${esc(e.name)}</div>
      ${hpBar(e.hp, e.maxHp)}
      ${statusChips(e)}
    </div>`;
  }).join('');
  const hand = c.hand.map((inst, i) =>
    cardHtml(inst, { act: 'card', arg: i, key: i + 1, selected: c.selected === i })).join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : 'spent'}"></span>`).join('');
  const hint = c.selected >= 0 ? '<div class="target-hint">🎯 Choose a target — click an enemy (Esc to cancel)</div>' : '';
  return `${topBar()}
  <section id="arena">
    <div class="combatant player-side">
      <div class="intent player-intent">🤿 THE SALVAGER<small>that’s you</small></div>
      <div class="enemy-figure" id="player-figure">${playerArt()}</div>
      <div class="enemy-name">You · Turn ${c.turn}</div>
      ${hpBar(S.hp, S.maxHp)}
      ${statusChips(c, true)}
    </div>
    <div class="vs">⚔</div>
    <div class="enemies">${enemies}</div>
    <aside id="combat-log">${S.log.slice(0, 4).map((l) => `<div>${esc(l)}</div>`).join('')}</aside>
    ${hint}
  </section>
  <section id="hand-row">
    <div id="energy-box" title="Breath: spend it to play cards">
      <div class="orbs">${orbs}</div>
      <div class="energy-num">${c.energy}<span>/${c.maxEnergy}</span></div>
      <small>🫧 BREATH</small>
    </div>
    ${pileHtml('Draw pile', c.drawPile.length, '🂠', 'draw-pile')}
    <div id="hand">${hand || '<div class="empty-hand">No cards in hand — end your turn.</div>'}</div>
    ${pileHtml('Discard', c.discard.length, '♻️', 'discard-pile')}
    ${pileHtml('Exhaust', c.exhaust.length, '🔥', 'exhaust-pile')}
    <button id="end-turn" ${act('endTurn')} ${S.busy ? 'disabled' : ''}>END<br>TURN<small>Space</small></button>
  </section>`;
}

function mapScreen() {
  const map = S.map;
  const avail = new Set(availableNodes(map, S.currentNode, S.visited).map((n) => n.id));
  // The chart descends: surface rooms at the top, the Mother at the bottom.
  const pos = (n) => ({
    x: 215 + n.col * 270 + (n.type === 'boss' ? 0 : ((n.row * 37 + n.col * 53) % 45) - 22),
    y: n.type === 'boss' ? 514 : 48 + n.row * 37,
  });
  const walkedPairs = new Set();
  for (let i = 0; i + 1 < (S.path || []).length; i++) walkedPairs.add(`${S.path[i]}>${S.path[i + 1]}`);
  const edges = [];
  for (const row of map.rows) for (const n of row) for (const toId of n.next) {
    const a = pos(n); const b = pos(map.byId[toId]);
    const walked = walkedPairs.has(`${n.id}>${toId}`);
    edges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${walked ? 'walked' : ''}"/>`);
  }
  const nodes = [...map.rows.flat(), map.boss].map((n) => {
    const p = pos(n); const info = NODE_INFO[n.type];
    const state = S.currentNode === n.id ? 'here' : avail.has(n.id) ? 'avail' : S.visited.has(n.id) ? 'done' : 'locked';
    const label = n.type === 'boss' ? '👑 MOTHER OF WRECKS — BOSS'
      : n.type !== 'battle' || state === 'avail' ? info.label : '';
    return `<button class="map-node ${state} ${n.type}" style="left:${p.x}px;top:${p.y}px;--node:${info.color}"
      ${state === 'avail' ? act('node', n.id) : 'disabled'} title="${info.label} — floor ${n.row + 1}">
      <span class="node-icon">${info.icon}</span>${label ? `<small>${label}</small>` : ''}
    </button>`;
  }).join('');
  const legend = Object.entries(NODE_INFO).map(([, v]) => `<span>${v.icon} ${v.label}</span>`).join('');
  return `${topBar()}
  <section id="map-screen">
    <h2 class="screen-title">🗺️ Descent Chart <small>— pick a glowing room. The Mother waits at the bottom of the world.</small></h2>
    <div id="map-board">
      <svg id="map-edges" viewBox="0 0 1280 580" preserveAspectRatio="none">${edges.join('')}</svg>
      <div class="depth-label top">THE SURFACE ↑</div>
      <div class="depth-label bottom">THE HULL-FIELD ↓</div>
      ${nodes}
    </div>
    <div id="map-legend">${legend}<span class="dim">· glowing = you can swim there next</span></div>
  </section>`;
}

function titleScreen() {
  return `<section id="title-screen">
    <div class="title-art">${playerArt()}<div class="title-mother">${enemyArt('mother', 340)}</div></div>
    <h1>THE GLASS TIDE</h1>
    <p class="tagline">A deep-sea salvage deckbuilder. Dive the drowned city, build your deck
      from harpoons, venom and prayer, and face the <b>Mother of Wrecks</b> at the bottom.</p>
    <div class="title-how">
      <span>🃏 Draw 5 · spend 🫧 Breath</span><span>⚔ Read enemy intents</span>
      <span>🗺️ Chart your descent</span><span>🧰 Draft, shop, rest, upgrade</span>
    </div>
    <button id="start-btn" ${act('newRun')}>🤿 &nbsp;BEGIN THE DIVE</button>
    <p class="controls-line">Mouse: click a card, then a target &nbsp;·&nbsp; Keys: 1–9 play card · Space end turn · D deck · H help</p>
    <p class="seed-line">Seed ${S.seed} — add <b>?seed=123</b> to the address to replay a dive.</p>
  </section>`;
}

function rewardScreen() {
  const r = S.reward;
  const cards = r.cards.map((inst, i) => cardHtml(inst, { act: 'rewardCard', arg: i, big: true })).join('');
  const extras = [
    r.gold ? `<span class="reward-chip">🪙 +${r.gold} gold</span>` : '',
    r.relic ? `<span class="reward-chip" title="${esc(RELICS[r.relic].text)}">${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</span>` : '',
    r.potion ? `<span class="reward-chip">${POTIONS[r.potion].icon} ${esc(POTIONS[r.potion].name)}</span>` : '',
    r.healed ? `<span class="reward-chip">✚ healed ${r.healed} HP</span>` : '',
  ].join('');
  return `${topBar()}<section class="choice-screen">
    <h2 class="screen-title">🏆 ${esc(r.title)}</h2>
    <div class="reward-chips">${extras}</div>
    <p class="choice-sub">Choose <b>one card</b> to add to your deck (${S.deck.length} cards) — or skip and stay lean.</p>
    <div class="choice-cards">${cards}</div>
    <button class="ghost-btn" ${act('rewardSkip')}>Skip — take no card</button>
  </section>`;
}

function shopScreen() {
  const sh = S.shop;
  const cards = sh.cards.map((item, i) => item.sold
    ? '<div class="sold-slot">SOLD</div>'
    : cardHtml(item.inst, { act: 'shopCard', arg: i, price: item.price, disabled: S.gold < item.price })).join('');
  const relic = sh.relic && !sh.relic.sold
    ? `<button class="shop-item" ${act('shopRelic')} ${S.gold < sh.relic.price ? 'disabled' : ''}>
         <span class="shop-icon">${RELICS[sh.relic.id].icon}</span><b>${esc(RELICS[sh.relic.id].name)}</b>
         <small>${esc(RELICS[sh.relic.id].text)}</small><span class="card-price">🪙 ${sh.relic.price}</span></button>`
    : '<div class="sold-slot">SOLD</div>';
  const potion = sh.potion && !sh.potion.sold
    ? `<button class="shop-item" ${act('shopPotion')} ${S.gold < sh.potion.price ? 'disabled' : ''}>
         <span class="shop-icon">${POTIONS[sh.potion.id].icon}</span><b>${esc(POTIONS[sh.potion.id].name)}</b>
         <small>${esc(POTIONS[sh.potion.id].text)}</small><span class="card-price">🪙 ${sh.potion.price}</span></button>`
    : '<div class="sold-slot">SOLD</div>';
  return `${topBar()}<section class="choice-screen">
    <h2 class="screen-title">🪙 The Salvage Shop <small>— “Everything’s waterproof, friend. Everything’s priced.”</small></h2>
    <div class="choice-cards shop-cards">${cards}</div>
    <div class="shop-row">${relic}${potion}
      <button class="shop-item" ${act('shopRemove')} ${S.gold < sh.removePrice || sh.removed ? 'disabled' : ''}>
        <span class="shop-icon">✂️</span><b>Cut a Card</b><small>Remove one card from your deck, forever.</small>
        <span class="card-price">🪙 ${sh.removePrice}</span></button>
    </div>
    <button class="ghost-btn" ${act('leaveRoom')}>Leave the shop →</button>
  </section>`;
}

function restScreen() {
  const heal = Math.round(S.maxHp * 0.3);
  return `${topBar()}<section class="choice-screen">
    <h2 class="screen-title">🔥 A Quiet Air Pocket</h2>
    <p class="choice-sub">Bubbles rise past the wreckage. You can breathe here — properly breathe.</p>
    <div class="big-choices">
      <button class="big-choice" ${act('restHeal')}><span>🛌</span><b>Rest</b><small>Heal ${heal} HP<br>(${S.hp} → ${Math.min(S.maxHp, S.hp + heal)})</small></button>
      <button class="big-choice" ${act('restUpgrade')}><span>🔨</span><b>Refit</b><small>Upgrade one card<br>in your deck, forever</small></button>
    </div>
  </section>`;
}

function eventScreen() {
  const ev = S.event;
  return `${topBar()}<section class="choice-screen">
    <h2 class="screen-title">${ev.icon} ${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    <div class="big-choices">
      ${ev.choices.map((ch, i) => `<button class="big-choice" ${act('eventChoice', i)} ${ch.disabled ? 'disabled' : ''}>
        <span>${ch.icon}</span><b>${esc(ch.label)}</b><small>${esc(ch.sub)}</small></button>`).join('')}
    </div>
  </section>`;
}

function treasureScreen() {
  const r = S.reward;
  return `${topBar()}<section class="choice-screen">
    <h2 class="screen-title">🧰 A Sealed Salvage Chest</h2>
    <div class="treasure-art">🧰</div>
    <div class="reward-chips">
      <span class="reward-chip">🪙 +${r.gold} gold</span>
      ${r.relic ? `<span class="reward-chip" title="${esc(RELICS[r.relic].text)}">${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</span>` : ''}
      ${r.potion ? `<span class="reward-chip">${POTIONS[r.potion].icon} ${esc(POTIONS[r.potion].name)}</span>` : ''}
    </div>
    <button id="start-btn" ${act('leaveRoom')}>Pocket it and swim on →</button>
  </section>`;
}

function endScreen() {
  const e = S.end; const st = S.stats;
  return `<section id="title-screen" class="end-screen">
    <div class="title-art">${e.won ? playerArt() : enemyArt('mother', 340)}</div>
    <h1 class="${e.won ? 'win-title' : 'lose-title'}">${e.won ? '🌅 THE TIDE GIVES YOU BACK' : '🌊 THE DEEP KEEPS YOU'}</h1>
    <p class="tagline">${esc(e.text)}</p>
    <div class="run-stats">
      <span>⬇ Floors <b>${st.floors}</b></span><span>⚔ Fights won <b>${st.fights}</b></span>
      <span>💀 Elites <b>${st.elites}</b></span><span>🃏 Cards played <b>${st.cardsPlayed}</b></span>
      <span>💥 Damage dealt <b>${st.damageDealt}</b></span><span>🂠 Final deck <b>${S.deck.length}</b></span>
      <span>✦ Relics <b>${S.relics.length}</b></span><span>🪙 Gold earned <b>${st.goldEarned}</b></span>
    </div>
    <button id="start-btn" ${act('newRun')}>🤿 &nbsp;DIVE AGAIN</button>
    <p class="controls-line">Every dive draws differently. Seed ${S.seed}.</p>
  </section>`;
}

export function render() {
  const el = stage();
  if (!el) return;
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    shop: shopScreen, rest: restScreen, event: eventScreen, treasure: treasureScreen, end: endScreen,
  };
  el.innerHTML = (screens[S.screen] || titleScreen)();
  fitStage();
}

// Scale the fixed 1280×720 stage to whatever window it is in.
export function fitStage() {
  const el = stage();
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  el.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

// Floating combat numbers, anchored to a figure ('player' or an enemy object).
export function floater(target, text, cls = 'dmg') {
  const key = target === 'player' ? null : target.uid;
  const anchor = key ? document.querySelector(`[data-uid="${key}"]`) : document.getElementById('player-figure');
  const layer = document.getElementById('floaters');
  if (!anchor || !layer) return;
  const r = anchor.getBoundingClientRect();
  const span = document.createElement('span');
  span.className = `floater ${cls}${S.shot ? ' static' : ''}`;
  span.textContent = text;
  span.style.left = `${r.left + r.width / 2 + (Math.random() * 36 - 18)}px`;
  span.style.top = `${r.top + r.height * 0.28}px`;
  layer.appendChild(span);
  if (!S.shot) setTimeout(() => span.remove(), 1250);
}

export function shakeFigure(target) {
  const key = target === 'player' ? null : target.uid;
  const el = key ? document.querySelector(`[data-uid="${key}"]`) : document.getElementById('player-figure');
  if (!el) return;
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}

export function burstAt(target, color) {
  const key = target === 'player' ? null : target.uid;
  const anchor = key ? document.querySelector(`[data-uid="${key}"]`) : document.getElementById('player-figure');
  const layer = document.getElementById('floaters');
  if (!anchor || !layer || S.shot) return;
  const r = anchor.getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const dot = document.createElement('span');
    dot.className = 'burst-dot';
    dot.style.background = color;
    dot.style.left = `${r.left + r.width / 2}px`;
    dot.style.top = `${r.top + r.height / 2}px`;
    dot.style.setProperty('--dx', `${(Math.random() - 0.5) * 150}px`);
    dot.style.setProperty('--dy', `${(Math.random() - 0.7) * 150}px`);
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 650);
  }
}

export function showModal(html) {
  document.getElementById('modal-root').innerHTML =
    `<div class="modal-backdrop" data-act="closeModal"><div class="modal">${html}</div></div>`;
}
export function closeModal() { document.getElementById('modal-root').innerHTML = ''; }

export function deckModal(onPickAct = null, title = 'Your Deck') {
  const sorted = [...S.deck].sort((a, b) => cardDef(a).cost - cardDef(b).cost || cardDef(a).name.localeCompare(cardDef(b).name));
  const cards = sorted.map((inst) => {
    const realIdx = S.deck.indexOf(inst);
    return cardHtml(inst, onPickAct ? { act: onPickAct, arg: realIdx } : {});
  }).join('');
  showModal(`<h2>${esc(title)} <small>(${S.deck.length} cards)</small></h2>
    <div class="deck-grid">${cards}</div>
    <button class="ghost-btn" data-act="closeModal">Close (Esc)</button>`);
}

export function helpModal() {
  showModal(`<h2>🤿 How to dive</h2><div class="help-text">
    <p><b>Goal:</b> cross 12 floors of the drowned city and kill the <b>Mother of Wrecks</b> on floor 13.</p>
    <p><b>Combat:</b> draw 5 cards, spend <b>🫧 Breath</b> (3/turn) to play them. Click a card, then click its target.
    Keys <b>1–9</b> play cards, <b>Space</b> ends the turn. Unplayed cards are discarded (Retain cards stay).</p>
    <p><b>Intents:</b> the bubble above each enemy is exactly what it will do next — ⚔ attack, 🛡 block,
    ☠ venom, ▼ weak, ◆ vulnerable, ▲ buff. Plan around them.</p>
    <p><b>Statuses:</b> 🛡 Block absorbs damage and fades each turn. ☠ Venom deals damage every turn, then fades by 1.
    ◆ Vulnerable = takes +50% damage. ▼ Weak = deals −25% damage. ▲ Might = +damage on every hit.</p>
    <p><b>Deckbuilding:</b> after fights draft 1 of 3 cards (or skip). Shops sell cards, relics and tonics, and cut cards.
    Rest stops heal or upgrade. Elites 💀 guard relics. Powers ✦ last the whole fight.</p>
    <p><b>Combos to hunt:</b> Venom + Salt the Wound · Block + Glass Riposte · Barbed Line + Twin Hooks ·
    Vulnerable + Anchor Slam · draw + Oxygen Rush into a huge turn.</p>
  </div><button class="ghost-btn" data-act="closeModal">Back to the dive (Esc)</button>`);
}
