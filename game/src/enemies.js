// enemies.js — the creatures of the drowned city and the moves they telegraph.
// Every move becomes an intent bubble before it lands, so the player can plan.
export const ENEMIES = {
  scuttler: { name: 'Reef Scuttler', art: 'crab', hp: [24, 30], hue: 18, moves: [
    { kind: 'attack', dmg: 7, label: 'Claw Snap' }, { kind: 'attack', dmg: 5, hits: 2, label: 'Twin Pinch' },
    { kind: 'block', amt: 9, label: 'Shell Up' } ] },
  lurker: { name: 'Lantern Lurker', art: 'angler', hp: [26, 33], hue: 265, moves: [
    { kind: 'attack', dmg: 10, label: 'Lunge' }, { kind: 'debuff', weak: 2, label: 'Dimming Glow' },
    { kind: 'attack', dmg: 7, venom: 2, label: 'Venom Bite' } ] },
  eel: { name: 'Rust Eel', art: 'eel', hp: [22, 28], hue: 150, moves: [
    { kind: 'attack', dmg: 4, hits: 3, label: 'Static Coil' }, { kind: 'buff', might: 2, label: 'Charge Up' },
    { kind: 'attack', dmg: 9, label: 'Arc Bite' } ] },
  bell: { name: 'Drowned Bell', art: 'jelly', hp: [28, 35], hue: 315, moves: [
    { kind: 'debuff', venom: 3, label: 'Sting Drift' }, { kind: 'attack', dmg: 8, label: 'Tolling Slam' },
    { kind: 'debuff', vuln: 2, label: 'Deep Toll' } ] },
  brute: { name: 'Barnacle Brute', art: 'brute', hp: [42, 52], hue: 95, moves: [
    { kind: 'attack', dmg: 13, label: 'Wrecking Swing' }, { kind: 'block', amt: 14, label: 'Fortify' },
    { kind: 'attack', dmg: 9, weak: 1, label: 'Crushing Grip' } ] },
  squid: { name: 'Glass Squid', art: 'squid', hp: [30, 38], hue: 195, moves: [
    { kind: 'debuff', weak: 2, label: 'Ink Cloud' }, { kind: 'attack', dmg: 6, hits: 2, label: 'Tentacle Lash' },
    { kind: 'attack', dmg: 12, label: 'Beak Strike' } ] },
  golem: { name: 'Wreck Golem', art: 'golem', hp: [48, 58], hue: 35, moves: [
    { kind: 'attack', dmg: 15, label: 'Hull Crush' }, { kind: 'buff', block: 12, heal: 6, label: 'Self Repair' },
    { kind: 'attack', dmg: 8, hits: 2, label: 'Rivet Barrage' } ] },
  siren: { name: 'Siren Husk', art: 'siren', hp: [34, 42], hue: 280, moves: [
    { kind: 'debuff', weak: 1, vuln: 1, label: 'Drowning Song' }, { kind: 'attack', dmg: 11, label: 'Shriek' },
    { kind: 'buff', might: 2, label: 'Crescendo' } ] },
  urchin: { name: 'Powder Urchin', art: 'urchin', hp: [20, 25], hue: 0, moves: [
    { kind: 'buff', might: 3, label: 'Swelling…' }, { kind: 'attack', dmg: 16, label: 'Detonate Spines' },
    { kind: 'attack', dmg: 6, label: 'Spike Roll' } ] },
};

export const ELITES = {
  revenant: { name: "Captain's Revenant", art: 'captain', hp: [78, 86], hue: 210, elite: true, moves: [
    { kind: 'attack', dmg: 14, label: 'Cutlass Arc' }, { kind: 'debuff', weak: 2, vuln: 1, label: 'Dead Man’s Order' },
    { kind: 'attack', dmg: 7, hits: 3, label: 'Boarding Flurry' }, { kind: 'buff', might: 2, block: 10, label: 'Rally the Drowned' } ] },
  mantis: { name: 'Gilded Mantis', art: 'mantis', hp: [70, 80], hue: 45, elite: true, moves: [
    { kind: 'attack', dmg: 18, label: 'Cavitation Punch' }, { kind: 'block', amt: 16, label: 'Gilded Guard' },
    { kind: 'attack', dmg: 9, hits: 2, label: 'Twin Hammers' }, { kind: 'buff', might: 2, label: 'Overwind' } ] },
};

export const BOSS = {
  mother: { name: 'Mother of Wrecks', art: 'mother', hp: [155, 155], hue: 340, boss: true, moves: [
    { kind: 'attack', dmg: 16, label: 'Hullbreaker Maw' }, { kind: 'debuff', venom: 4, weak: 1, label: 'Bilge Rain' },
    { kind: 'attack', dmg: 8, hits: 3, label: 'Thousand Hooks' }, { kind: 'buff', might: 2, block: 14, label: 'She Gathers Wrecks' },
    { kind: 'debuff', vuln: 2, label: 'The Deep Looks Back' } ] },
};

const ALL = { ...ENEMIES, ...ELITES, ...BOSS };

// Scale a fresh enemy for the floor it is met on, and roll its first intent.
export function spawnEnemy(id, floor, rng) {
  const def = ALL[id];
  const scale = 1 + Math.max(0, floor - 1) * 0.045;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
  const enemy = {
    id, name: def.name, art: def.art, hue: def.hue, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, might: 0, venom: 0, vuln: 0, weak: 0,
    moves: def.moves, lastMove: -1, intent: null, uid: Math.floor(rng() * 1e9),
  };
  enemy.intent = chooseIntent(enemy, rng);
  return enemy;
}

// Pick the next telegraphed move: never the same one three turns running.
export function chooseIntent(enemy, rng) {
  let idx = Math.floor(rng() * enemy.moves.length);
  if (idx === enemy.lastMove && enemy.moves.length > 2 && rng.chance(0.7)) {
    idx = (idx + 1 + Math.floor(rng() * (enemy.moves.length - 1))) % enemy.moves.length;
  }
  enemy.lastMove = idx;
  return { ...enemy.moves[idx] };
}

// Short, glanceable intent text: "⚔ 12" / "⚔ 5×3" / "🛡 14" / "☠ VENOM 3".
export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const dmg = m.dmg ? m.dmg + enemy.might : 0;
  if (m.kind === 'attack') {
    let t = `⚔ ${dmg}${m.hits ? '×' + m.hits : ''}`;
    if (m.venom) t += ` +☠${m.venom}`;
    if (m.weak) t += ` +WEAK`;
    return t;
  }
  if (m.kind === 'block') return `🛡 BLOCK ${m.amt}`;
  if (m.kind === 'buff') {
    const parts = [];
    if (m.might) parts.push(`▲ MIGHT +${m.might}`);
    if (m.block) parts.push(`🛡 ${m.block}`);
    if (m.heal) parts.push(`✚ HEAL ${m.heal}`);
    return parts.join('  ') || '▲ BUFF';
  }
  const parts = [];
  if (m.venom) parts.push(`☠ VENOM ${m.venom}`);
  if (m.weak) parts.push(`▼ WEAK ${m.weak}`);
  if (m.vuln) parts.push(`◆ VULNERABLE ${m.vuln}`);
  return parts.join('  ') || '▼ HEX';
}

export function encounterFor(floor, kind, rng) {
  if (kind === 'boss') return ['mother'];
  if (kind === 'elite') return [rng.pick(Object.keys(ELITES))];
  const early = ['scuttler', 'lurker', 'eel', 'bell', 'urchin'];
  const mid = ['scuttler', 'lurker', 'eel', 'bell', 'squid', 'siren', 'urchin'];
  const late = ['brute', 'squid', 'golem', 'siren', 'lurker', 'eel', 'bell'];
  const pool = floor <= 3 ? early : floor <= 7 ? mid : late;
  const count = floor <= 1 ? 1 : rng.weighted([[1, 2], [2, 5], [3, floor >= 5 ? 3 : 1]]);
  const picked = [];
  for (let i = 0; i < count; i++) picked.push(rng.pick(pool));
  if (floor >= 8 && rng.chance(0.5)) picked[0] = rng.pick(['brute', 'golem']);
  return picked;
}
