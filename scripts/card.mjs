import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
const browser = await chromium.launch({ channel:'chrome' })
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}})
  await page.goto(new URL('../public/index.html',import.meta.url).href)
  const card = await page.evaluate(()=>({
    title:document.querySelector('.brand').textContent.trim(),
    quote:document.querySelector('li [lang=en]').innerHTML,
    translation:document.querySelector('li .zh').textContent,
    url:document.querySelector('link[rel=canonical]').href,
    description:book.scenes.length+' 个工作场景　·　'+book.terms.length+' 条缩写'
  }))
  const art = new URL('../public/illustrations/R.webp',import.meta.url)
  const qr = new URL('../assets/qr.png',import.meta.url)
  for (const share of [false,true]) {
    if (share && !existsSync(qr)) continue
    await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
    <style>
    body {margin:0;background:white;color:#232225;font:500 30px/1.45 system-ui,sans-serif}
    main {padding:70px 80px;max-width:1040px}
    h1 {letter-spacing:-3px;font-size:78px;line-height:1.1;margin:0 0 20px}
    .art {position:absolute;right:56px;top:86px;width:475px}
    p {line-height:1.4;max-width:535px;font-size:42px;letter-spacing:-1px;margin:50px 0 12px;text-wrap:balance}
    .hint {font:inherit;color:inherit;text-decoration:underline #c4b69f 2px;text-underline-offset:.2em}
    span {font-size:27px;color:#67656a}
    footer {position:absolute;bottom:0;right:0;left:0;background:#fff4d9;padding:23px 80px;font-size:25px;letter-spacing:.02em}
    .qr {position:absolute;width:156px;bottom:31px;right:70px}
    </style>
    <main><h1>${card.title}</h1><span>${card.description}</span><img src="${art}" class="art" alt="">
    <p>${card.quote}</p><span>${card.translation}</span></main>
    <footer>${card.url}</footer>${share?`<img class="qr" src="${qr}" alt="二维码">`:''}</html>`)
    await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
    await page.screenshot({path:share?'public/share-card.png':'public/cover.png'})
  }
} finally { await browser.close() }
