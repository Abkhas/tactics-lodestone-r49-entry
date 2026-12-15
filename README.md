# LODESTONE — flip the poles, iron obeys, wood does not

[![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/Abkhas/tactics-lodestone-r49-entry/rank.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/Abkhas/tactics-lodestone-r49-entry/reward.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)

Turn-based tactics where the board itself is a magnet. Two lodestones
(North and South poles) drag every **iron** unit across the isometric
forge floor — pull distance is exactly `7 − mass`, crash damage is
exactly `tiles × 4` into spike pits and walls. **Wooden** units are
immune, wooden crates block pull paths, copper plates conduct, and
charge spent on anchors and pushes is charge you cannot spend on the
next flip. Every forecast, intent and price is printed exact before
you confirm: no dice, no hit%.

The decision on the cover: flip NORTH and the Iron Maw (62 HP, mass 3)
drags 4 tiles into the spikes for −16 — but your iron knight Bram
(mass 4) drags 3 into the hound's overwatch for −9. Push SOUTH for
2 charge, or anchor Bram for 1 and let the Maw land beside your
wooden archer. Blind END TURN lets the Maw magnetise first: Bram
26→12, then overwatch −9.

## Scale

8 forges · 96 maps · 28 classes (every iron class has a wooden twin)
· 144 skills · 72 relics · 20 bosses · 28 terrains · 264 stars.
Counts are array lengths in `game/src/data.js`.

## Play

Open `game/index.html` in a desktop browser (works offline, file://).
Keys: `1`/`2`/`3` choose a priced option, `E` end turn, `R` reset,
`C` codex, `L` forge map. Mouse clicks the option cards.

## Layout

- `game/` — the static game (classic scripts, no build step)
- `screenshots/` — 1024×640 cover / resolved / codex / forge shots
- `main.ts` — dossier hand-in for the make.fun kit

MIT licensed; see `LICENSE`.
