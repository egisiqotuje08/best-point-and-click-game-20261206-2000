# The Last Lighthouse Cat

[![make.fun](https://img.shields.io/badge/make.fun-best--point--and--click--game-ffc456)](https://make.fun/bounties/best-point-and-click-game-20261206-2000) ![rank](https://img.shields.io/badge/rank-1%20target-2ea44f) ![reward](https://img.shields.io/badge/reward-%2420%20first%20prize-blue)

A complete point-and-click adventure in the browser. You are **Nori**, the lighthouse cat.
At dusk the great lamp dies, Keeper Bram's knees will not climb, a gull has stolen the brass
key, and a ship is coming toward the rocks. Relight the lighthouse before full dark.

## How to play

- **Click** the ground to walk; **click a glowing hotspot** to talk, take, open or look.
- The paw cursor always names what will answer back ("Talk to Bram", "Give Fish to Gull").
- **Click an inventory item**, then click a hotspot to use it.
- Keyboard: arrow keys walk, Space/Enter advances dialogue.

## The story puzzles

1. Talk to Bram — the gull stole the key, and it loves fish.
2. Take a fish from the dock bucket and trade it to the gull for the brass key.
3. Take the oil can; unlock the lamp room.
4. Fill the lamp with oil, polish the salt-fogged lens with your rag, find the matches.
5. Light the lamp. Bram remembers everything you did — and says so.

## Run it

Static files, no build step, no network requests:

```
node serve.ts   # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser.

## Structure

- `game/js/main.js` — game loop, walking, verb cursor, screenshot modes
- `game/js/scene.js` — painted scenes and characters
- `game/js/dialogue.js` — dialogue box
- `game/js/inventory.js` — inventory strip and item icons
- `game/js/npc-memory.js` — Bram's memory and recall dialogue
- `game/js/puzzles.js` — hotspots and the story puzzle chain
- `game/js/audio.js` — generated WebAudio sounds

Built for make.fun's best point and click game bounty. MIT licensed.
