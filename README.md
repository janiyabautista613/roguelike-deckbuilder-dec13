# 🌊 The Glass Tide — a deep-sea salvage deckbuilder

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/janiyabautista613/roguelike-deckbuilder-dec13/rank.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/janiyabautista613/roguelike-deckbuilder-dec13/reward.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)

Dive the drowned city. Build your deck from harpoons, venom and prayer, chart a
branching descent through battles, elites, shops, rest pockets and strange
signals — and face the **Mother of Wrecks** at the bottom of the world.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No build step, no network, no assets — every creature is inline SVG
and every sound is synthesized with WebAudio.

- **Combat:** draw 5 cards, spend 🫧 Breath (3/turn). Click a card, then its
  target. Keys `1–9` play cards, `Space` ends the turn, `D` views your deck,
  `H` opens help.
- **Intents:** the bubble above each enemy is exactly what it will do next —
  ⚔ attack, 🛡 block, ☠ venom, ▼ weak, ◆ vulnerable, ▲ buff. Plan around them.
- **Deckbuilding:** draft 1 of 3 cards after fights, buy/cut cards in salvage
  shops, heal or upgrade at rest pockets, collect relics from elites and
  treasure, and brew tonics for emergencies.
- **Combos:** Venom + Salt the Wound · Block + Glass Riposte · Barbed Line +
  Twin Hooks · Vulnerable + Anchor Slam · draw + Oxygen Rush into a huge turn.
- Add `?seed=123` to the address to replay the exact same dive.

## What's inside

- 34 cards across starter/common/uncommon/rare, all upgradeable
- 9 creatures, 2 elites and a boss, each with telegraphed intent patterns
- A 13-floor branching descent chart: battle / elite / rest / shop / event /
  treasure / boss
- 10 relics, 5 tonics, statuses (Block, Venom, Vulnerable, Weak, Might),
  powers, retain/exhaust, floating damage numbers and synthesized sound

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | page shell, ambient sea |
| `game/style.css` | the whole look: cards, intents, chart |
| `game/src/cards.js` | card / relic / tonic data |
| `game/src/enemies.js` | creatures, intent patterns, encounters |
| `game/src/map.js` | descent-chart generation |
| `game/src/combat.js` | turn engine: Breath, piles, statuses |
| `game/src/render.js` | every screen, floaters, modals |
| `game/src/art.js` | inline-SVG creatures and card icons |
| `game/src/audio.js` | WebAudio synth sound effects |
| `game/src/rng.js` | seeded deterministic RNG |
| `game/src/state.js` | shared run state |
| `game/src/main.js` | run flow, rooms, rewards, input |
| `main.ts` | hands in `game/`, `screenshots/` and `dossier.json` |

MIT licensed. Built for the make.fun roguelike deckbuilder bounty.
