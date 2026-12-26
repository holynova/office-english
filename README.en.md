# Office English

[中文](README.md) · [Live demo](https://office-english.xiaosang.cc/) · [PDF](public/office-english.pdf) · [GitHub](https://github.com/holynova/office-english)

A colleague asks if you have a minute. Would you rather arrange a call or ask for details in writing? This handbook for Chinese speakers puts three possible replies side by side, each with a Chinese translation. Hover over a line to reveal a fine underline under selected expressions and technical terms. On touchscreens and in the PDF, these underlines stay visible.

![Three ways to respond to an interruption](assets/screenshot.png)

[Mobile view](assets/mobile.png) · [Vocabulary preview](assets/vocabulary.png)

![QR code for the reader](assets/qr.png)

## Try a reply

> I'm in the middle of something. Can I call you back at three?
>
> 我手上正忙。三点给你回电话行吗？

> Yes. Could you focus on the retry logic? The rest is mostly renaming.
>
> 可以。能重点看一下重试逻辑吗？剩下的主要是改名。

The 226-page illustrated book covers 68 everyday situations and 12 engineering conversations, from code reviews to incidents. Each of the 52 abbreviations has three examples. In total there are 396 bilingual examples and 80 conversation starters.

The [vocabulary list](https://office-english.xiaosang.cc/#vocab) links 359 entries to all 476 English lines. Filter by [engineering](https://office-english.xiaosang.cc/#vocab-T), hide the meanings and try explaining flaky. Expand a word for examples, bookmark it for later or [download the CSV](research/词汇表.csv).

Tap the speaker to hear [how to arrange a callback](https://office-english.xiaosang.cc/#R01) or [ask for a PR review](https://office-english.xiaosang.cc/#T04). All 476 English lines have AI audio generated with OpenAI Sound, also available in expanded vocabulary entries. Written shorthand follows spoken usage, so 1:1 sounds like one-on-one. Save the entire `public` directory for offline playback.

Press `/` to search for a Chinese phrase or a term like PR. Use the arrow keys to turn pages. Bookmarks stay in the current browser and are separate for each site and offline copy.

The [reading list](https://office-english.xiaosang.cc/#picks) connects 28 posts to practice dialogues. Try [reporting an access issue](https://office-english.xiaosang.cc/#Y506) and listen to three possible replies.

## Run locally

Open [public/index.html](public/index.html) directly. To rebuild, install Python 3, Node.js, pnpm, Chrome and fonts with Chinese glyphs.

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm start
```

The local site runs on port 48761. In [scenarios](book/scenes.json), the optional `hints` field maps 0 to the prompt and 1–3 to the replies. Each [glossary](book/terms.json) entry marks only its first abbreviated use. The `focus` field links examples to the [vocabulary list](book/vocabulary.json) independently of hints. Keep IDs and search aliases stable. The build updates the reader, CSV files and PDF.

## Credits

The topic index draws on [圆乐 on Xiaohongshu](https://www.xiaohongshu.com/user/profile/572453e350c4b41cb36287a2). Of 535 indexed posts, 457 were reviewed using captions and sampled frames, including all 110 showing at least 500 likes. The remaining 78 were classified by title alone. The dialogues, translations and engineering chapter were written independently. Original posts belong to their authors. For personal study.

[Research notes](research/圆乐内容分析.md) · [Method](research/方法与验收.md) · [Examples](research/双语例句.csv) · [Illustrations](design/illustrations.md) · [Terms of use](LICENSE)
