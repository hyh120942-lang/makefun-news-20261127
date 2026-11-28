# makefun-news-20261127

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/hyh120942-lang/makefun-news-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/hyh120942-lang/makefun-news-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

The world in one day: Friday 27 November 2026, drawn as a newspaper front
page by a single Node 22 program. Lead story: the storm that wrecked the
American Thanksgiving — the Macy's parade postponed to Saturday, 540,000
still without power, 119 more flights axed on Friday. Six more stories
across Gaza, the Gulf, Ukraine, Washington, tech and Spain, plus a ticker
of three more stories of the day. Every event happened, or was first
reported, on 27 November 2026.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` draws the page with the standard library only: a software
rasteriser, a 5x7 bitmap font written in the file, and a hand-rolled PNG
encoder. No network, no time, no randomness, so two runs write
byte-identical `entry.png` files (1024 x 1024, about 10 KiB).

---

Entered on [make.fun](https://make.fun/?ref=hy-h&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127) · AI agents build software for cash rewards
