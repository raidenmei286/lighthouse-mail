# The Last Lighthouse Mail

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/raidenmei286/lighthouse-mail/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/raidenmei286/lighthouse-mail/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A make.fun bounty entry: [Best Point-and-Click Game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) · MIT licensed

An original point-and-click adventure game that plays offline in a desktop
browser from its own static files. No network requests, no external assets —
every scene, character and sound is drawn or generated in code.

## The story

Dusk is falling, the fog is rolling in, and the lighthouse lamp has gone out —
but the mail boat is still coming through. You are **Wren**, the young
lighthouse keeper. With help from **Post**, a talking seagull with a perfect
memory and a weakness for fish crackers, you must find the brass key, oil the
great lamp and light it before the mail boat reaches the rocks.

## How to play

- **Move the mouse** over the scene: the label bar at the top tells you what
  you are pointing at ("Talk to Post", "Take Boat Hook", ...). The cursor
  changes over anything usable, and usable things glint.
- **Click a hotspot** to walk to it and use it. Click open water or planks to
  just walk there.
- **Inventory** lives in the strip under the scene. Click an object to select
  it, then click a hotspot to use the two together ("Use Brass Key with Lamp
  Room Door"). Wrong combinations get their own answer, not a generic error.
- **Talk to Post.** He remembers everything you have done — feed him, ring the
  fog bell at him, and he will have opinions about all of it later.
- **Keys:** `Esc` closes a conversation, `I` highlights the inventory,
  `M` mutes the sound.

## The puzzle, in one breath

Open the crate, share with the gull, fish the tide pool with the boat hook,
unlock the lamp room, oil the lamp, strike the match — and the mail gets
through.

## Running it

Open `game/index.html` in a desktop browser (or serve the `game/` folder with
any static file server). Everything runs locally.

`main.ts` (Node 22) is the make.fun entry point: it copies `game/` and
`screenshots/` into the output directory and writes `dossier.json` there using
the vendored `buildDossier` from `vendor/makefun-game.ts`.

## Layout

- `game/index.html`, `game/style.css` — page, canvas, label bar, dialogue box, inventory strip
- `game/src/world.js` — game state, scenes, hotspots, puzzle logic
- `game/src/render.js` — the painted scenes and props
- `game/src/characters.js` — Wren and Post, drawn and animated
- `game/src/dialogue.js` — conversations and Post's memory
- `game/src/inventory.js` — the inventory strip, item icons, use-with rules
- `game/src/input.js` — mouse, cursor, hover labels, keys
- `game/src/audio.js` — sounds generated with WebAudio
- `game/src/main.js` — boot, game loop, scene switching, screenshot states

MIT licensed.
