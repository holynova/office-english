# 外企英语

[English](README.en.md) · [在线阅读](https://office-english.xiaosang.cc/) · [PDF 全书](public/office-english.pdf) · [GitHub](https://github.com/holynova/office-english)

同事问你有没有空，你想晚点聊，还是希望他先把问题写下来？这本中英对照手册把同一句开场白放进三种不同的回应里。在电脑上，把鼠标移到例句上，部分常用说法和技术词会浮现细下划线。触屏和 PDF 中会直接显示浅色细线。

![忙碌与拒绝，三种回应和中文翻译](assets/screenshot.png)

[手机阅读效果](assets/mobile.png) · [词汇表示例](assets/vocabulary.png)

![扫码阅读外企英语](assets/qr.png)

## 从一句话开始

> I'm in the middle of something. Can I call you back at three?
>
> 我手上正忙。三点给你回电话行吗？

> Yes. Could you focus on the retry logic? The rest is mostly renaming.
>
> 可以。能重点看一下重试逻辑吗？剩下的主要是改名。

68 个日常场景覆盖会议、邮件、跟进、拒绝和同事协作。12 个技术场景练习代码评审、发布和故障沟通。另有 52 条缩写，每条配三个完整例句，共 396 组双语例句和 80 句开场白。插图版 PDF 共 226 页。

[词汇表](https://office-english.xiaosang.cc/#vocab)收录 359 个词条，能查到全部 476 句英文。选[程序员英语](https://office-english.xiaosang.cc/#vocab-T)，藏起释义，试着解释 flaky。展开就能读原句，也可以收藏后集中复习。[下载词汇表 CSV](research/词汇表.csv) 可离线使用。

点句旁的扬声器，听[如何约回电](https://office-english.xiaosang.cc/#R01)或[请同事看 PR](https://office-english.xiaosang.cc/#T04)。全部 476 条英文都有 OpenAI Sound 生成的配音，展开词条也能听。书面缩写按口语习惯读，如 1:1 读作 one-on-one。保存整个 `public` 目录即可离线播放。

[日常选读](https://office-english.xiaosang.cc/#picks)收录 28 条笔记。从[权限开了却登不进去](https://office-english.xiaosang.cc/#Y506)开始，点进练习听三种回应。

按 `/` 搜「没听懂」「催进度」或 PR。用方向键翻页。收藏只保存在当前浏览器和站点内，离线版与在线版各自保存。

## 本机阅读与维护

可直接打开 [public/index.html](public/index.html)。重新构建需要 Python 3、Node.js、pnpm、Chrome 和中文字体。

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm start
```

预览端口为 48761。[场景](book/scenes.json)里的 `hints` 只填写需要提示的短语，0 对应开场，1 至 3 对应三句回应。[缩写](book/terms.json)只在每组首次出现缩写时提示。`focus` 负责把原句关联到[词汇表](book/vocabulary.json)，删掉提示不会移除例句。修改时保留编号和旧标题搜索词，构建会同步网页、CSV 与 PDF。

## 选题与署名

参考[圆乐的公开主页](https://www.xiaohongshu.com/user/profile/572453e350c4b41cb36287a2)，整理 535 条标题，抽读其中 457 条的配文和画面，覆盖当时全部 110 条显示至少 500 赞的笔记。其余 78 条仅按标题分类。对话、译文和技术篇独立编写，原帖权利归原作者。本项目供个人学习。

[选题分析](research/圆乐内容分析.md) · [核读方法](research/方法与验收.md) · [双语例句](research/双语例句.csv) · [缩写表](research/缩写.csv) · [插图说明](design/illustrations.md) · [使用范围](LICENSE)
