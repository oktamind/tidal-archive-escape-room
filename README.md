# tidal-archive-escape-room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/oktamind/tidal-archive-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/oktamind/tidal-archive-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Tidal Archive** — an original point-and-click escape room in one flooded
room. The archive door holds three locks: a keypad, three symbol dials, and a
brass key. Chain the room's clues in order — a screwdriver in the palm pot, a
fuse behind the vent, a code hidden in plain sight in the painting under UV
light, a drawer sprung by the keypad, a crank that wakes the stopped clock —
and get out before the 12-minute tide takes the room.

- **Controls:** mouse / touch to search and use; Tab + Enter to play by
  keyboard; digits on the keypad; 1/2/3 turn the dials; H hint, P pause,
  M mute, R restart.
- **Tech:** plain static files under `game/` — vanilla canvas 2D, no
  libraries, no network requests, every surface drawn procedurally and every
  sound synthesized with the Web Audio API. `?shot=cover|keypad|dial|win`
  stages the screenshot scenes through the game's own rules.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand-in (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the vendored `vendor/makefun-game.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rrts6br6&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
