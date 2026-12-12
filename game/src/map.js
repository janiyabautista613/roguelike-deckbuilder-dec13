// map.js — the descent chart: branching rooms from the surface to the Mother of Wrecks.
export const NODE_INFO = {
  battle:   { icon: '⚔️', label: 'Battle',   color: '#ff7a59' },
  elite:    { icon: '💀', label: 'Elite',    color: '#ff4d6d' },
  rest:     { icon: '🔥', label: 'Rest',     color: '#ffb347' },
  shop:     { icon: '🪙', label: 'Salvage Shop', color: '#ffd166' },
  event:    { icon: '❓', label: 'Strange Signal', color: '#c792ff' },
  treasure: { icon: '🧰', label: 'Treasure', color: '#ffe45e' },
  boss:     { icon: '👑', label: 'Mother of Wrecks', color: '#ff3860' },
};

export const MAP_ROWS = 12; // rows 0..11, then the boss row

// Build a chart where every room can reach the boss and paths braid together.
export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const cols = r === 0 ? [1, 2] : shuffledCols(rng);
    rows.push(cols.map((col) => ({ row: r, col, type: 'battle', next: [], id: `n${r}-${col}` })));
  }
  // Braid: each room links to 1-2 rooms in the next row near its column.
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    for (const node of rows[r]) {
      const near = rows[r + 1].filter((n) => Math.abs(n.col - node.col) <= 1);
      const targets = near.length ? near : rows[r + 1];
      node.next.push(rng.pick(targets).id);
      if (targets.length > 1 && rng.chance(0.45)) {
        const extra = rng.pick(targets).id;
        if (!node.next.includes(extra)) node.next.push(extra);
      }
    }
    // No orphan rooms: every room in the next row gets at least one path in.
    for (const node of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(node.id))) {
        const from = rows[r].reduce((a, b) => (Math.abs(b.col - node.col) < Math.abs(a.col - node.col) ? b : a));
        from.next.push(node.id);
      }
    }
  }
  const boss = { row: MAP_ROWS, col: 1.5, type: 'boss', next: [], id: 'boss' };
  for (const node of rows[MAP_ROWS - 1]) node.next = ['boss'];

  // Room types, with the classic rhythm: calm before the boss, treasure mid-dive.
  for (let r = 1; r < MAP_ROWS; r++) {
    for (const node of rows[r]) {
      if (r === MAP_ROWS - 1) node.type = 'rest';
      else if (r === 5) node.type = rng.chance(0.55) ? 'treasure' : 'battle';
      else if (r <= 2) node.type = rng.weighted([['battle', 7], ['event', 2], ['shop', 1]]);
      else node.type = rng.weighted([['battle', 5], ['elite', 2], ['rest', 2], ['shop', 2], ['event', 2], ['treasure', 1]]);
    }
    // Guarantee at least one shop and one rest in the back half of the dive.
    if (r === 7 && !rows[r].some((n) => n.type === 'shop')) rows[r][0].type = 'shop';
    if (r === 9 && !rows[r].some((n) => n.type === 'rest')) rows[r][rows[r].length - 1].type = 'rest';
    if (r === 6 && !rows[r].some((n) => n.type === 'elite')) rows[r][0].type = 'elite';
  }
  const all = [...rows.flat(), boss];
  return { rows, boss, byId: Object.fromEntries(all.map((n) => [n.id, n])) };
}

function shuffledCols(rng) {
  const cols = [0, 1, 2, 3].filter(() => rng.chance(0.78));
  if (cols.length < 3) return [0, 1, 3].filter((c) => c !== undefined).slice(0, 3).map((c, i) => [0, 2, 3][i]);
  return cols;
}

// Rooms the diver may swim to next from where they are (or the chart's mouth).
export function availableNodes(map, currentId, visited) {
  if (!currentId) return map.rows[0];
  const cur = map.byId[currentId];
  return cur.next.map((id) => map.byId[id]).filter((n) => !visited.has(n.id) || n.type === 'boss');
}
