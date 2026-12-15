# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/suoyawangluo/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/suoyawangluo/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** — a spot-the-difference game of six hand-painted (in code) picture pairs: a harbor at dawn, a corner bakery, a forest camp, a night market, a coral reef and a snow observatory. Each twin hides 8–10 quiet changes — a bird gone, a price nudged, a cat slipped away. Click either picture where they differ; markers ring both twins, the counter tracks what remains, and the lantern timer keeps the pressure on.

- Six scenes with rising counts (8 → 10 differences), stars per scene, and a scene map
- Streak scoring, time bonus, wrong clicks cost 5 seconds
- Three hints per scene (a shrinking ring), a 2.1× magnifier lens
- Relaxed / Classic / Expert modes (time, click radius, score multiplier)
- Full keyboard play: arrows + Enter to mark, Tab switches panel, H hint, Z magnifier, 1–6 scenes
- Synthesised WebAudio chimes, no audio files, no network, no dependencies

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static file server and open `game/index.html` in a desktop browser.

Hand-in check (copies `game/` + `screenshots/` and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
