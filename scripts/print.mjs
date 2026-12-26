import {chromium} from 'playwright-core'
import fs from 'node:fs'
import vm from 'node:vm'
import path from 'node:path'
const {scenes,terms,chapters,vocabulary,sources}=vm.runInNewContext(fs.readFileSync('public/data.js','utf8')+'book')
const notes=sources.filter(n=>n.at)
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const art=key=>`<img src="../public/illustrations/${key}.webp" alt="" width="114" height="76">`
const pages=[]
function add(id,section,body,css=''){
 const page=String(pages.length+1).padStart(2,'0')
 pages.push(`<section id="${id}" class="${css}"><header><a href="#contents">外企英语</a><span>${section}</span></header><main>${body}</main><footer><a href="#contents">返回目录 ↗</a><b>${page}</b></footer></section>`)
}
function origin(s){
 return s.refs.map(id=>`<a href="#${id}">${id} · ${notes.find(x=>x.no===id).at}</a>`).join('　')||'原创补充'
}
const sections=[['R','B'],['E','C','A'],['D','T']]
const first=3+sections.length
const gloss=first+scenes.length
const appendix=gloss+Math.ceil(terms.length/2)
const per=5
const vocabStart=appendix+Math.ceil(notes.length/per)
const contents=(label,id,page)=>`<a class="toc" href="#${id}"><span>${label}</span><b>${page}</b></a>`
add('cover','',`${art('R')}<h1>外企英语</h1><p>${scenes.length} 个工作场景　·　${terms.length} 条缩写</p><a href="#contents">目录 →</a>`,'cover')
add('intro','同事沟通',`<h1>“说过”和“定了”</h1>
<h2>第一次听说</h2><i>This is the first I've heard of the change.</i><p>我第一次听说这项变动。</p>
<h2>谈过，还没定</h2><i>We discussed the option, but we didn't agree to it.</i><p>我们讨论过这个选项，但没有同意。</p>
<h2>双方同意了，还差批准</h2><i>Both teams agree. We're waiting for Finance to <span class="hint">sign off</span>.</i><p>两个团队都同意了，还在等财务批准。</p>`,'intro')
for (const [j,keys] of sections.entries()){
 const next=j+1===sections.length?0:j+1
 const links=sections.map((_,i)=>i===j?'':`<a href="#contents${i?i+1:''}">${['忙与开会','邮件与协作','日常与技术'][i]} ↗</a>`).join('　')
 add(j?'contents'+(j+1):'contents',`目录　0${j+1} / 0${sections.length}`,`<div class="indexhead"><h1>目 录</h1><div>${links}　<a href="#vocab">词汇表 ↗</a></div></div>`+keys.map(key=>`<h2>${key}　${chapters[key]}</h2>`+scenes.map((s,i)=>s.id[0]===key?contents(s.title,s.id,i+first):'').join('')).join('')+(next===0?contents('G　缩写速查','gloss',gloss)+contents('Y　圆乐 · 阅读笔记','appendix',appendix)+contents('词汇表','vocab',vocabStart):''),'index')
}
const line=([en,zh],hint)=>{
 const english=hint ? esc(en).replace(esc(hint),'<span class="hint">$&</span>') : esc(en)
 return `<div class="pair"><p class="english">${english}</p><p>${esc(zh)}</p></div>`
}
for(const s of scenes){
 add(s.id,chapters[s.id[0]],`<h1>${esc(s.title)}${s.id.endsWith("01")?art(s.id[0]):""}</h1>
 <blockquote>${line(s.prompt,s.hints[0])}</blockquote>
 ${s.examples.map((pair,i)=>line(pair,s.hints[i+1])).join('')}
 <aside>${esc(s.tip)}</aside><div class="source">${origin(s)}</div>`,'lesson')
}
for(let i=0;i<terms.length;i+=2){
 add(i?'gloss'+i:'gloss','缩写',terms.slice(i,i+2).map(t=>`<div class="word">
 <h2>${t.id==="G01"?art("G"):""}${esc(t.term)}　<span>${esc(t.zh)}</span></h2><i>${esc(t.full)}</i>
 ${t.examples.map((pair,i)=>line(pair,t.hints[i])).join('')}<small>${esc(t.tip)}　${origin(t)}</small></div>`).join(''),'words')
}
for(let i=0;i<notes.length;i+=per){
 add(i?'notes'+i:'appendix','圆乐 · 原帖摘记',notes.slice(i,i+per).map(s=>`<div class="entry" id="${s.no}"><b>${s.no}　·　约 ${s.at}　·　${s.likes} 赞</b>　<a href="${s.url}">${esc(s.title)} ↗</a><p>${s.summary}</p><i>${esc(s.keys)}</i></div>`).join(''),'notes')
}
// The word list follows the notes, keeping the lesson and note page numbers stable.
const destinations=new Map(scenes.map((s,i)=>[s.id,[s.id,first+i]]))
terms.forEach((t,i)=>{
 const page=Math.floor(i/2)
 destinations.set(t.id,[page?'gloss'+page*2:'gloss',gloss+page])
})
function vocabRow(word) {
 const links=new Set(word.uses.map(([id])=>{
   const [target,page]=destinations.get(id)
   return `<a href="#${target}">${page}</a>`
 }))
 return `<div class="vocab-row"><strong>${esc(word.en)}</strong><span>${esc(word.zh)}</span><b>${[...links].join('　')}</b></div>`
}
for (const [key,title] of Object.entries({...chapters,G:'缩写'})){
 const words=vocabulary.filter(w=>w.groups[0]===key)
 const count=Math.ceil(words.length/20)
 const size=Math.ceil(words.length/count)
 for (let i=0;i<count;i++) {
  const anchor=pages.length===vocabStart-1?'vocab':'vocab-'+key+i
  add(anchor,'词汇表　·　'+title,`<div class="indexhead"><h2>${title}</h2><small>例句页码</small></div>`+
    words.slice(i*size,(i+1)*size).map(vocabRow).join(''),'vocab')
 }
}
add('refs','资料与方法',`<h1>这本手册如何编写</h1><p>选题来自<a href="https://www.xiaohongshu.com/user/profile/572453e350c4b41cb36287a2">小红书 · 圆乐的公开主页 ↗</a>。2026 年 12 月 26 日在浏览器中读到 ${sources.length} 个不同的笔记编号，选取 ${notes.length} 条视频抽读配文与画面字幕。抽样间隔一至两秒，时间点供回看。含全部 ${notes.filter(s=>s.hot).length} 条主页显示至少 500 赞的笔记。未逐字听写音轨。其余 ${sources.length-notes.length} 条仅据标题分类。</p><p>原帖标题可点击。若平台要求登录或链接失效，请在作者主页按标题查找。Y 编号表示选题关联，英语对话、译文和使用建议为编者独立撰写。插图由 OpenAI ImageGen 生成。本书供个人学习，未经原作者审定。</p><h2>术语参考</h2>
<p><a href="https://dictionary.cambridge.org/dictionary/english/tbd?topic=schedules-and-agendas">Cambridge Dictionary · TBD ↗</a>　　 <a href="https://dictionary.cambridge.org/dictionary/english/tbc?topic=schedules-and-agendas">TBC ↗</a></p>
<p>GitHub　<a href="https://docs.github.com/en/pull-requests/reference/pull-request-reviews">Pull request reviews ↗</a>　　 <a href="https://docs.github.com/en/actions/get-started/continuous-integration">CI ↗</a></p>
<p>Google SRE　<a href="https://sre.google/sre-book/service-level-objectives/">Service level objectives ↗</a>　　 <a href="https://sre.google/sre-book/managing-incidents/">故障管理 ↗</a></p><p><a href="https://developer.mozilla.org/en-US/docs/Glossary/API">MDN · API ↗</a></p>`,'intro')
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>外企英语</title><style>${fs.readFileSync('book/print.css','utf8')}</style><body>${pages.join('')}</body></html>`
fs.mkdirSync('.work',{recursive:true})
fs.writeFileSync('.work/book.html',html)
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage()
 await p.goto(new URL('../.work/book.html',import.meta.url).href)
 if(!await p.evaluate(()=>[...document.images].every(img=>img.naturalWidth>0))) throw Error('Missing illustration')
 const expected=[...scenes,...terms].flatMap(item=>Object.values(item.hints))
 const hints=await p.$$eval('.english .hint',els=>els.map(el=>{
   const style=getComputedStyle(el)
   return style.fontWeight===getComputedStyle(el.parentElement).fontWeight &&
     style.textDecorationLine==='underline' ? el.textContent : null
 }))
 if(hints.length!==expected.length || expected.some((phrase,i)=>phrase!==hints[i])) throw Error('Incorrect PDF hints')
 console.log(hints.length,'underlined phrases in print exercises')
 const errors=await p.evaluate(()=>[...document.querySelectorAll('main,.word,.vocab-row')].filter(el=>
   el.scrollHeight>el.clientHeight+1 || el.scrollWidth>el.clientWidth+1 ||
   el.lastElementChild.getBoundingClientRect().bottom>el.getBoundingClientRect().bottom+1
 ).map(el=>[el.closest('section').id,el.scrollHeight-el.clientHeight]))
 if(errors.length)throw Error(JSON.stringify(errors))
 await p.pdf({path:path.resolve('public/office-english.pdf'),preferCSSPageSize:true,printBackground:true,outline:true,tagged:true})
 console.log(pages.length,'pages')
}finally{await browser.close()}
