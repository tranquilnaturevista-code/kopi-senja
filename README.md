[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tranquilnaturevista-code/kopi-senja/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tranquilnaturevista-code/kopi-senja/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# Kopi Senja — Point and Click

A complete point-and-click adventure, painted in code: you are **Nara**, a young
vendor at a night-market coffee stall in Tanjung Jati. Once a year the great moth
spirit **Nyai Kupu** visits and orders a cup of **Kopi Senja** — black, thick, still
steaming — before dawn. One hour of night is left. Brew it, serve it, and the
market's lanterns will burn for another year.

**Entry for the [make.fun bounty "Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000)** ($100, 50 places, closes 2026-12-07 20:00 UTC).

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open http://localhost:8080). No network, no install, no build step.

- **Click a hotspot** — Nara walks over and uses it. Hotspots wear a dashed gold ring and a name tag: the water jar, the brass kettle, the clay stove, the hanging lantern, the old radio, the warung cat, and Nyai Kupu herself.
- **The puzzle, in story order:** take water from the kendi, pour it into the kettle, borrow a flame from the hanging lantern, light the stove, brew the coffee beans, and serve the cup to Nyai Kupu. Each step follows from the last — no combining everything with everything.
- **Nyai Kupu remembers:** her greeting changes with every step — she knew Nara's mother, a hundred years ago.
- **Inventory:** click a slot (or press 1–5) to pick an item up, then click a hotspot to use it there. The strip always shows what Nara carries.
- **Sideshows:** feed the silver coin to the old radio and a keroncong tune plays — the moth sways, and even the cat dances. Pet the cat. It is the real keeper of the stall.
- **Keyboard:** Tab cycles hotspots, Enter uses the focused one, 1–5 pick inventory items, P pauses, M mutes, R restarts after the dawn ending.
- **Win:** serve the coffee before dawn. Nyai Kupu thanks you with a glowing Sayap Kunang (Firefly Wing). The ending rates your run in stars — three stars for 9 steps or fewer.

## The scene

One painted night: a big low moon, festival string lights over distant rooftops, a striped awning, drifting fireflies, and the moth's glowing dust. Everything is drawn in canvas code — no image, sound, or font files, no network request at all. Sound is synthesized WebAudio: clicks, pours, chimes, and the radio's keroncong loop.

## Structure

- `game/src/config.js` — every number, colour, hotspot, and item in one place
- `game/src/story.js` — every line the game speaks, including the moth's memory
- `game/src/world.js` — the puzzle chain, inventory, and win condition (no drawing)
- `game/src/input.js` — mouse and keyboard, hover labels, item pickup
- `game/src/paint.js` — the painted backdrop: sky, stall, props
- `game/src/characters.js` — Nara, Nyai Kupu, and the warung cat, by silhouette
- `game/src/particles.js` — steam, fireflies, moth dust, sparkles
- `game/src/sound.js` — synthesized sound, no audio files
- `game/src/render.js` — the frame: scene, hotspot rings, dialogue bar, inventory
- `game/src/shots.js` — the four staged screenshot scenes (`?shot=`)
- `game/src/main.js` — boot and the one loop
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
