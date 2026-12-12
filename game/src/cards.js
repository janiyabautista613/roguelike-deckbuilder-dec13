// cards.js — every card, relic and tonic in the Glass Tide, as plain data.
// Effect fields are read by combat.js: dmg, hits, block, draw, energy, venom,
// vuln (takes +50% damage), weak (deals -25% damage), might (+damage), heal.
export const CARDS = {
  jab:      { name: 'Harpoon Jab', cost: 1, type: 'Attack', rarity: 'starter', icon: 'harpoon', target: 'enemy', dmg: 6,
              text: 'Deal 6 damage.', up: { dmg: 9, text: 'Deal 9 damage.' } },
  plate:    { name: 'Brass Plate', cost: 1, type: 'Skill', rarity: 'starter', icon: 'plate', target: 'self', block: 5,
              text: 'Gain 5 Block.', up: { block: 8, text: 'Gain 8 Block.' } },
  ballast:  { name: 'Ballast Drop', cost: 2, type: 'Attack', rarity: 'starter', icon: 'anchor', target: 'enemy', dmg: 11, weak: 1,
              text: 'Deal 11 damage. Apply 1 Weak.', up: { dmg: 15, weak: 2, text: 'Deal 15 damage. Apply 2 Weak.' } },

  net:      { name: 'Net Toss', cost: 1, type: 'Attack', rarity: 'common', icon: 'net', target: 'enemy', dmg: 4, weak: 2,
              text: 'Deal 4 damage. Apply 2 Weak.', up: { dmg: 6, weak: 3, text: 'Deal 6 damage. Apply 3 Weak.' } },
  chum:     { name: 'Chum Bucket', cost: 1, type: 'Skill', rarity: 'common', icon: 'bucket', target: 'enemy', venom: 4,
              text: 'Apply 4 Venom.', up: { venom: 6, text: 'Apply 6 Venom.' } },
  patch:    { name: 'Patch Kit', cost: 1, type: 'Skill', rarity: 'common', icon: 'patch', target: 'self', block: 7, draw: 1,
              text: 'Gain 7 Block. Draw 1 card.', up: { block: 10, text: 'Gain 10 Block. Draw 1 card.' } },
  fin:      { name: 'Quick Fin', cost: 0, type: 'Attack', rarity: 'common', icon: 'fin', target: 'enemy', dmg: 4,
              text: 'Deal 4 damage.', up: { dmg: 6, text: 'Deal 6 damage.' } },
  valve:    { name: 'Pressure Valve', cost: 0, type: 'Skill', rarity: 'common', icon: 'valve', target: 'self', energy: 1, exhaust: true,
              text: 'Gain 1 Breath. Exhaust.', up: { energy: 2, text: 'Gain 2 Breath. Exhaust.' } },
  hooks:    { name: 'Twin Hooks', cost: 1, type: 'Attack', rarity: 'common', icon: 'hook', target: 'enemy', dmg: 3, hits: 2,
              text: 'Deal 3 damage twice.', up: { dmg: 4, text: 'Deal 4 damage twice.' } },
  slam:     { name: 'Anchor Slam', cost: 2, type: 'Attack', rarity: 'common', icon: 'anchor', target: 'enemy', dmg: 14,
              text: 'Deal 14 damage.', up: { dmg: 19, text: 'Deal 19 damage.' } },
  ink:      { name: 'Ink Veil', cost: 1, type: 'Skill', rarity: 'common', icon: 'ink', target: 'all', block: 6, weak: 1,
              text: 'Gain 6 Block. ALL enemies gain 1 Weak.', up: { block: 9, weak: 2, text: 'Gain 9 Block. ALL enemies gain 2 Weak.' } },
  current:  { name: 'Ride the Current', cost: 1, type: 'Skill', rarity: 'common', icon: 'wave', target: 'self', draw: 2,
              text: 'Draw 2 cards.', up: { draw: 3, text: 'Draw 3 cards.' } },
  scraper:  { name: 'Rust Scraper', cost: 1, type: 'Attack', rarity: 'common', icon: 'blade', target: 'enemy', dmg: 5, vuln: 1,
              text: 'Deal 5 damage. Apply 1 Vulnerable.', up: { dmg: 7, vuln: 2, text: 'Deal 7 damage. Apply 2 Vulnerable.' } },
  lantern:  { name: 'Signal Lantern', cost: 1, type: 'Skill', rarity: 'common', icon: 'lantern', target: 'self', block: 4, draw: 1, retain: true,
              text: 'Retain. Gain 4 Block. Draw 1 card.', up: { block: 7, text: 'Retain. Gain 7 Block. Draw 1 card.' } },
  siphon:   { name: 'Siphon Hose', cost: 1, type: 'Attack', rarity: 'common', icon: 'hose', target: 'enemy', dmg: 6, heal: 2,
              text: 'Deal 6 damage. Heal 2 HP.', up: { dmg: 8, heal: 3, text: 'Deal 8 damage. Heal 3 HP.' } },

  bait:     { name: 'Leviathan Bait', cost: 1, type: 'Skill', rarity: 'uncommon', icon: 'bait', target: 'all', venom: 3,
              text: 'Apply 3 Venom to ALL enemies.', up: { venom: 5, text: 'Apply 5 Venom to ALL enemies.' } },
  sonar:    { name: 'Sonar Ping', cost: 1, type: 'Skill', rarity: 'uncommon', icon: 'sonar', target: 'self', draw: 2, energy: 1, exhaust: true,
              text: 'Draw 2 cards. Gain 1 Breath. Exhaust.', up: { cost: 0, text: 'Draw 2 cards. Gain 1 Breath. Exhaust.' } },
  coral:    { name: 'Coral Carapace', cost: 1, type: 'Power', rarity: 'uncommon', icon: 'coral', target: 'self', power: { blockPerTurn: 3 },
              text: 'At the start of your turn, gain 3 Block.', up: { power: { blockPerTurn: 5 }, text: 'At the start of your turn, gain 5 Block.' } },
  oxygen:   { name: 'Oxygen Rush', cost: 0, type: 'Skill', rarity: 'uncommon', icon: 'tank', target: 'self', energy: 2, draw: 1, exhaust: true,
              text: 'Gain 2 Breath. Draw 1 card. Exhaust.', up: { draw: 2, text: 'Gain 2 Breath. Draw 2 cards. Exhaust.' } },
  charge:   { name: 'Depth Charge', cost: 3, type: 'Attack', rarity: 'uncommon', icon: 'charge', target: 'all', dmg: 15,
              text: 'Deal 15 damage to ALL enemies.', up: { dmg: 20, text: 'Deal 20 damage to ALL enemies.' } },
  barbed:   { name: 'Barbed Line', cost: 1, type: 'Power', rarity: 'uncommon', icon: 'hook', target: 'self', power: { venomOnHit: 1 },
              text: 'Whenever you deal Attack damage, apply 1 Venom.', up: { power: { venomOnHit: 2 }, text: 'Whenever you deal Attack damage, apply 2 Venom.' } },
  salt:     { name: 'Salt the Wound', cost: 1, type: 'Attack', rarity: 'uncommon', icon: 'salt', target: 'enemy', dmg: 4, special: 'venomBonus',
              text: 'Deal 4 damage, plus damage equal to its Venom.', up: { dmg: 7, text: 'Deal 7 damage, plus damage equal to its Venom.' } },
  bulwark:  { name: 'Wreck Bulwark', cost: 2, type: 'Skill', rarity: 'uncommon', icon: 'plate', target: 'self', block: 16,
              text: 'Gain 16 Block.', up: { block: 22, text: 'Gain 22 Block.' } },
  flurry:   { name: 'Spear Flurry', cost: 2, type: 'Attack', rarity: 'uncommon', icon: 'harpoon', target: 'random', dmg: 5, hits: 3,
              text: 'Deal 5 damage to a random enemy 3 times.', up: { hits: 4, text: 'Deal 5 damage to a random enemy 4 times.' } },
  tidecall: { name: 'Tidecaller Hymn', cost: 1, type: 'Power', rarity: 'uncommon', icon: 'wave', target: 'self', power: { drawPerTurn: 1 },
              text: 'At the start of your turn, draw 1 extra card.', up: { cost: 0, text: 'At the start of your turn, draw 1 extra card.' } },
  riposte:  { name: 'Glass Riposte', cost: 1, type: 'Attack', rarity: 'uncommon', icon: 'blade', target: 'enemy', special: 'blockStrike', block: 5,
              text: 'Gain 5 Block. Deal damage equal to your Block.', up: { block: 8, text: 'Gain 8 Block. Deal damage equal to your Block.' } },
  medkit:   { name: 'Ship Surgeon', cost: 1, type: 'Skill', rarity: 'uncommon', icon: 'patch', target: 'self', heal: 7, exhaust: true,
              text: 'Heal 7 HP. Exhaust.', up: { heal: 11, text: 'Heal 11 HP. Exhaust.' } },

  lullaby:  { name: "Mother's Lullaby", cost: 2, type: 'Skill', rarity: 'rare', icon: 'bell', target: 'all', weak: 3, vuln: 2,
              text: 'ALL enemies gain 3 Weak and 2 Vulnerable.', up: { cost: 1, text: 'ALL enemies gain 3 Weak and 2 Vulnerable.' } },
  grasp:    { name: "Kraken's Grasp", cost: 2, type: 'Attack', rarity: 'rare', icon: 'tentacle', target: 'enemy', dmg: 18, venom: 4,
              text: 'Deal 18 damage. Apply 4 Venom.', up: { dmg: 24, venom: 6, text: 'Deal 24 damage. Apply 6 Venom.' } },
  bloom:    { name: 'Abyssal Bloom', cost: 2, type: 'Power', rarity: 'rare', icon: 'bloom', target: 'self', power: { might: 2, drawPerTurn: 1 },
              text: 'Gain 2 Might. Draw 1 extra card each turn.', up: { cost: 1, text: 'Gain 2 Might. Draw 1 extra card each turn.' } },
  shatter:  { name: 'Shatter the Deep', cost: 2, type: 'Attack', rarity: 'rare', icon: 'shatter', target: 'all', dmg: 10, vuln: 2,
              text: 'Deal 10 damage and apply 2 Vulnerable to ALL enemies.', up: { dmg: 14, text: 'Deal 14 damage and apply 2 Vulnerable to ALL enemies.' } },
  broadside:{ name: 'Full Broadside', cost: 3, type: 'Attack', rarity: 'rare', icon: 'cannon', target: 'random', dmg: 7, hits: 4,
              text: 'Deal 7 damage to a random enemy 4 times.', up: { dmg: 9, text: 'Deal 9 damage to a random enemy 4 times.' } },
  heart:    { name: 'Second Heart', cost: 1, type: 'Power', rarity: 'rare', icon: 'heart', target: 'self', power: { energyPerTurn: 1 },
              text: 'Gain 1 extra Breath each turn.', up: { cost: 0, text: 'Gain 1 extra Breath each turn.' } },
  whirl:    { name: 'Whirlpool', cost: 2, type: 'Attack', rarity: 'rare', icon: 'wave', target: 'all', dmg: 8, draw: 2,
              text: 'Deal 8 damage to ALL enemies. Draw 2 cards.', up: { dmg: 11, text: 'Deal 11 damage to ALL enemies. Draw 2 cards.' } },
};

export const STARTER_DECK = ['jab', 'jab', 'jab', 'jab', 'jab', 'plate', 'plate', 'plate', 'plate', 'ballast'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export function cardDef(inst) {
  const base = CARDS[inst.id];
  return inst.up && base.up ? { ...base, ...base.up, id: inst.id, up: true } : { ...base, id: inst.id, up: false };
}

export const RELICS = {
  compass:  { name: 'Brass Compass', icon: '🧭', text: 'Start each fight with 6 Block.' },
  pearl:    { name: 'Diver’s Pearl', icon: '🦪', text: 'Heal 4 HP after each fight.' },
  gill:     { name: 'Extra Gill', icon: '🫧', text: 'Gain 1 extra Breath on turn 1.' },
  hook:     { name: 'Captain’s Hook', icon: '🪝', text: 'Your first Attack each fight deals +6.' },
  lanternR: { name: 'Storm Lantern', icon: '🏮', text: 'Draw 1 extra card on turn 1.' },
  anchorR:  { name: 'Pocket Anchor', icon: '⚓', text: 'Gain 25 gold now. Shops cost 20% less.' },
  fang:     { name: 'Leviathan Fang', icon: '🦷', text: 'Start each fight with 1 Might.' },
  vial:     { name: 'Venom Vial', icon: '🧪', text: 'Enemies start each fight with 3 Venom.' },
  bell:     { name: 'Sunken Bell', icon: '🔔', text: 'Gain 8 Block whenever you play a Power.' },
  mapR:     { name: 'Torn Chart', icon: '🗺️', text: 'Card rewards offer 4 choices.' },
};

export const POTIONS = {
  tonic:  { name: 'Breath Tonic', icon: '🫧', text: 'Gain 2 Breath.' },
  salve:  { name: 'Kelp Salve', icon: '🌿', text: 'Heal 12 HP.' },
  bomb:   { name: 'Powder Flask', icon: '💥', text: 'Deal 14 damage to ALL enemies.' },
  venomP: { name: 'Sting Phial', icon: '☠️', text: 'Apply 8 Venom to ALL enemies.' },
  blockP: { name: 'Shell Draught', icon: '🐚', text: 'Gain 14 Block.' },
};
