// state.js — the one shared run state, plus tiny helpers every screen uses.
import { makeRng } from './rng.js';

export const S = {
  screen: 'title',        // title | map | combat | reward | shop | rest | event | treasure | end
  rng: makeRng(1),
  seed: 1,
  shot: null,             // screenshot staging mode, set from the URL
  hp: 72, maxHp: 72, gold: 99,
  deck: [],               // card instances {id, up}
  relics: [], potions: [],
  map: null, floor: 0, currentNode: null, visited: new Set(), path: [],
  combat: null, reward: null, shop: null, event: null, end: null,
  log: [], stats: null, actions: {}, muted: false, busy: false,
};

export function freshStats() {
  return { floors: 0, fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, relics: 0 };
}

export function say(line) {
  S.log.unshift(line);
  if (S.log.length > 6) S.log.pop();
}

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function hasRelic(id) { return S.relics.some((r) => r.id === id); }
