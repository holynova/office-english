const {chapters, scenes, terms, vocabulary, sources, topics} = book
const $ = selector => document.querySelector(selector)
const view = $('#view'), query = $('#q'), library = $('#library')
const route = () => location.hash.slice(1) || scenes[0].id
const illustration = code => `<img class="spot" src="illustrations/${code}.webp" width="144" height="96" alt="" decoding="async">`
const entries = [...scenes, ...terms]
const byId = new Map(entries.map(s => [s.id, s]))
const byWord = new Map(vocabulary.map(w => [w.id,w]))
const byNo = new Map(sources.map(s => [s.no, s]))
const read = sources.filter(s => s.at)
const sets = {
  all: sources,
  read,
  hot: read.filter(s => s.hot).sort((a,b) => a.rank - b.rank)
}
const labels = {all:'全部', read:'已抽读', hot:'≥ 500 赞'}
const picks = [
  ['排查问题，回应质疑', ['Y506','Y067','Y041','Y345']],
  ['谁来拍板，谁来帮忙', ['Y044','Y057','Y089','Y298']],
  ['休假前后', ['Y071','Y242','Y145','Y070']],
  ['临时找你帮忙', ['Y121','Y079','Y088','Y493']],
  ['开会没跟上', ['Y455','Y076','Y200','Y510']],
  ['回邮件', ['Y265','Y227','Y339','Y525']],
  ['催进度与被催', ['Y024','Y055','Y095','Y473']]
]
let saved = new Set()
try {
  const ids = JSON.parse(localStorage.getItem('inpractice') || '[]')
  saved = new Set(ids.filter(id => byId.has(id) || byWord.has(id)))
} catch {}

const paths = {
  menu:'M3 5h18M3 12h18M3 19h18',
  R:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3 2',
  B:'M5 5h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm11 5 5-3v10l-5-3',
  E:'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 2 9 6 9-6',
  C:'M20 12a8 8 0 1 1-8-8m-4 8 3 3L21 5',
  A:'M15 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m9-13.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM16 4a3 3 0 0 1 0 6m1 4c3 0 4 2 4 5',
  D:'M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Zm13 1h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2m4-2v2',
  T:'m7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16',
  saved:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
  vocab:'M4 18 9 5l5 13m-8-5h6m3-3h5m-5 4h5m-4 4h4',
  terms:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14',
  sources:'M9 7h11M9 12h11M9 17h11M4 7h.5M4 12h.5M4 17h.5',
  map:'M4 20v-8m8 8V4m8 16V9',
  picks:'m12 3 2.7 5.9 6.4.7-4.8 4.5 1.3 6.5-5.6-3.3-5.6 3.3 1.3-6.5-4.8-4.5 6.4-.7Z',
  guide:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v5m0-9v.5',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  share:'M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2',
  speak:'M3 9h4l5-4v14l-5-4H3zM16 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13',
  stop:'M6 6h12v12H6z',
  copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2Zm5-4V3H5Q3 3 3 5v10h1',
  prev:'m14.5 6-6 6 6 6', next:'m9.5 6 6 6-6 6', done:'m4 12 5 5L20 6', close:'M5 5l14 14M5 19 19 5'
}
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`
const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const external = (url, title) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`
const action = (label, name, attrs) => `<button aria-label="${label}" title="${label}" ${attrs}>${icon(name)}</button>`
const favorite = id => action(saved.has(id)?'取消收藏':'收藏', 'saved', `data-fav="${id}" aria-pressed="${saved.has(id)}"`)
const current = on => on ? ' aria-current="page"' : ''
const link = (href, name, glyph, selected=false) => `<a href="#${href}"${current(selected)}>${icon(glyph)}${name}</a>`

function menu(id) {
  const chapter = chapters[id[0]] && byId.has(id) ? id[0] : ''
  const group = isVocab(id) ? 'vocab'
    : id.startsWith('sources') || byNo.has(id) ? 'sources'
    : id.startsWith('G') ? 'terms' : id
  const links = items => Object.entries(items).map(([key,name]) => link(key,name,key,group===key)).join('')
  const siblings = scenes.filter(s => s.id[0]===chapter)
  const items = siblings.map(s => `<a href="#${s.id}"${current(s.id===id)}>${esc(s.title)}</a>`).join('')
  const folders = Object.entries(chapters).map(([key,name]) => {
    const first = scenes.find(s => s.id[0]===key)
    return link(first.id,name,key,key===chapter) + (key===chapter ? `<nav id="topics" aria-label="本章场景"><h2>${name}</h2>${items}</nav>` : '')
  }).join('')
  library.innerHTML = `
    <div>${link('saved','收藏夹','saved',id==='saved')}${links({vocab:'词汇表',terms:'缩写'})}</div>
    <div>${folders}</div>
    <div>${links({picks:'选读',sources:'原帖',map:'场景分布'})}</div>
    <footer>
      <a href="office-english.pdf" download>${icon('download')}下载 PDF</a>
      ${action('分享外企英语','share','id="share" aria-haspopup="dialog"')}
      <div class="links">
        <a href="https://github.com/holynova/office-english" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="#guide" aria-label="关于外企英语 v0.3.7" title="关于">v0.3.7</a>
      </div>
    </footer>`
  $('#topics [aria-current]')?.scrollIntoView({block:'nearest'})
}

let playing, noticeTimer
let disclosed=false

function notify(message) {
  clearTimeout(noticeTimer)
  $('#notice').textContent=message
  noticeTimer=setTimeout(()=>{ $('#notice').textContent='' },2200)
}

function stopAudio() {
  if (!playing) return
  const {player,button}=playing
  playing=null
  player.pause()
  player.removeAttribute('src')
  player.load()
  button.innerHTML=icon('speak')
  button.setAttribute('aria-label',button.title='播放英文（AI 配音）')
  button.classList.remove('playing')
}

async function speak(button) {
  const same=playing?.button===button
  stopAudio()
  if (same) return
  const player=new Audio('audio/'+button.dataset.audio)
  playing={player,button}
  button.innerHTML=icon('stop')
  button.setAttribute('aria-label',button.title='停止播放')
  button.classList.add('playing')
  player.onended=()=>{ if (playing?.player===player) stopAudio() }
  const failed=()=>{
    if (playing?.player!==player) return
    stopAudio()
    notify('播放失败，请重试')
  }
  player.onerror=failed
  try {
    await player.play()
    if (playing?.player===player && !disclosed) {
      disclosed=true
      notify('英文由 AI 配音')
    }
  } catch { failed() }
}
window.addEventListener('pagehide',stopAudio)

function line([en,zh,clip], hint) {
  const english = hint ? esc(en).replace(esc(hint),'<span class="hint">$&</span>') : esc(en)
  return `<div class="line">
    <div><p lang="en">${english}</p><p class="zh">${esc(zh)}</p></div>
    <div class="line-tools">
      ${clip?action('播放英文（AI 配音）','speak',`data-audio="${esc(clip)}"`):''}
      ${action('复制英文','copy',`data-copy="${esc(en)}"`)}
    </div>
  </div>`
}

function details(item) {
  const refs = item.refs.map(id => {
    const s = byNo.get(id)
    return `<a href="#${id}">${esc(s.title)} · ${s.at}</a>`
  }).join('')
  return `<details><summary>${refs?'用法与出处':'用法'}</summary>
    <p>${esc(item.tip)}</p>${refs}</details>`
}

function scene(s) {
  const i = scenes.indexOf(s)
  const prev = scenes[i-1], next = scenes[i+1]
  return `<article class="lesson" data-id="${s.id}">
    <div class="title"><h1>${esc(s.title)}</h1>${illustration(s.id[0])}${favorite(s.id)}</div>
    <blockquote aria-label="对方说">${line(s.prompt,s.hints[0])}</blockquote>
    <ol aria-label="回应">${s.examples.map((pair,i) => `<li>${line(pair,s.hints[i+1])}</li>`).join('')}</ol>
    ${details(s)}
    <nav class="pager" aria-label="翻页">
      ${prev?link(prev.id,prev.title,'prev'):''}
      <a href="#${next?.id || 'terms'}">${next?.title || '缩写'}${icon('next')}</a>
    </nav>
  </article>`
}

function term(t) {
  return `<article class="term" id="term-${t.id}">
    <div class="title"><h2><a href="#${t.id}">${esc(t.term)}</a> <span>${t.zh}</span></h2>${favorite(t.id)}</div>
    <p lang="en" class="full">${esc(t.full)}</p>
    ${t.examples.map((pair,i) => line(pair,t.hints[i])).join('')}${details(t)}
  </article>`
}

function source(s) {
  const links = entries.filter(x => x.refs.includes(s.no))
    .map(x => `<a href="#${x.id}">${esc(x.term || x.title)}</a>`).join('')
  return `<article class="source">
    <h2><a href="#${s.no}">${esc(s.title)}</a></h2>
    <small>${s.no} · ${s.topic} · ${s.likes} 赞 · ${s.at || '仅题名'}</small>
    ${s.at?`<p>${esc(s.summary)}</p><p class="full" lang="en">${esc(s.keys)}</p><div class="refs">${links}</div>`:''}
    <footer>${external(s.url,'原帖')}${action('复制原帖标题','copy',`data-copy="${esc(s.title)}"`)}</footer>
  </article>`
}

const result = (id,title,extra) => `<a class="result" href="#${id}">${esc(title)}<small>${esc(extra)}</small></a>`
const original = s => result(s.no,s.title,`${s.likes} 赞 · ${s.at || '仅题名'}`)
const normalize = s => s.toLowerCase().replace(/[’‘]/g,"'").replace(/[\s、，。？！,.?!：-]+/gu,'')
const searchText = ({focus,hints,...fields}) => Object.values(fields).flat(2).join(' ')
const isVocab = id => id==='vocab' || id.startsWith('vocab-')
const groups = {...chapters,G:'缩写'}
let hideMeanings = false
const wordIndex = vocabulary.map(w => {
  const phrases = w.uses.map(([id,i])=>byId.get(id).focus[i])
  return normalize([w.en,w.zh,byId.get(w.id)?.full,...phrases].join(' | '))
})

function wordRow(w) {
  return `<div class="vocab-row">
    <details data-word="${w.id}"><summary>
      <strong lang="en">${esc(w.en)}</strong><span>${esc(w.zh)}</span>
    </summary></details>
    ${favorite(w.id)}
  </div>`
}

// Only render the sentences the reader opens. The examples stay in the book.
view.addEventListener('toggle',e => {
  const d=e.target
  if (!d.open && playing && d.contains(playing.button)) stopAudio()
  if (!d.open || !d.dataset.word || d.children.length>1) return
  const w=byWord.get(d.dataset.word), full=byId.get(w.id)?.full
  const examples=w.uses.map(([id,i]) => {
    const item=byId.get(id)
    const pair=item.prompt ? (i===0 ? item.prompt : item.examples[i-1]) : item.examples[i]
    return line(pair,item.hints[i])
  }).join('')
  const ids=new Set(w.uses.map(([id])=>id))
  const links=[...ids].map(id => {
    const item=byId.get(id)
    return `<a href="#${id}">${esc(item.title || item.term+' 的用法')}${icon('next')}</a>`
  }).join('')
  d.insertAdjacentHTML('beforeend',`<div class="usage">${full?'<p lang="en">'+esc(full)+'</p>':''}${examples}<nav>${links}</nav></div>`)
},true)

function wordList(id,key) {
  const group=id.split('-')[1]
  const k=normalize(key)
  const items=vocabulary.filter((w,i) => {
    if (k && !wordIndex[i].includes(k)) return false
    if (group==='saved') return saved.has(w.id)
    return !Object.hasOwn(groups,group) || w.groups.includes(group)
  })
  // Put an exact match (especially a short acronym like PR) before partial matches.
  const rank=w => w.en.toLowerCase()===key.toLowerCase() ? 0 : w.groups[0]===group ? 1 : 2
  if (group || key) items.sort((a,b)=>rank(a)-rank(b))
  const options=Object.entries({saved:'已收藏',...groups}).map(([code,name])=>
    `<option value="#vocab-${code}" ${code===group?'selected':''}>${name}</option>`).join('')
  return `<div class="vocabulary${hideMeanings?' recall':''}">
    <div class="word-tools">
      <h1>词汇表</h1><span aria-live="polite">${items.length}</span>
      <select id="word-group" aria-label="筛选词汇"><option value="#vocab">全部分类</option>${options}</select>
      <button id="recall">${hideMeanings?'显示释义':'隐藏释义'}</button>
    </div>
    ${items.map(wordRow).join('') || '<p class="empty">'+(key?'没有找到相关词汇':'暂无收藏')+'</p>'}
  </div>`
}

function results(key) {
  const k = normalize(key)
  const match = item => {
    if (!key) return saved.has(item.id)
    const text = searchText(item)+' '+(chapters[item.id?.[0]] || '')
    return normalize(text).includes(k)
  }
  const exact = key && terms.find(t => t.term.toLowerCase()===key.toLowerCase())
  const lessons = scenes.filter(s => exact ?
    searchText(s).toLowerCase().split(/[^a-z0-9;&/:]+/).includes(exact.term.toLowerCase()) : match(s))
  const words = exact ? [exact] : terms.filter(match)
  const phrases = vocabulary.filter((w,i) => !byId.has(w.id) &&
    (key ? !exact && k && wordIndex[i].includes(k) : saved.has(w.id)))
  const notes = key ? sources.filter(s => exact ? s.keys?.toLowerCase().split(' / ').includes(exact.term.toLowerCase()) : match(s)) : []
  const section = (name,items,render) => items.length ? `<section><h2>${name}</h2>${items.map(render).join('')}</section>` : ''
  return `<div class="title"><h1>${key ? '搜索结果' : '收藏夹'}</h1>${action('返回阅读','close','data-reset')}</div>`+
    (exact ? term(exact) : '') + section('场景',lessons,s => result(s.id,s.title,s.key)) +
    section('词汇',phrases,wordRow) + (exact ? '' : section('缩写',words,term)) + section('原帖',notes,original) +
    (!lessons.length && !phrases.length && !words.length && !notes.length ? `<p class="empty">${key?'没有找到相关内容':'暂无收藏'}</p>` : '')
}

const filterTopic = (items,name) => name ? items.filter(s => s.topic===name) : items
const indexHref = (mode,i) => '#sources-'+mode+(i===undefined ? '' : '-'+i)

function distribution() {
  const rows = [...topics,'合计'].map((name,i) => {
    const cells = Object.entries(sets).map(([mode,list]) => {
      const n = filterTopic(list, topics[i]).length
      const href = indexHref(mode, topics[i] ? i : undefined)
      return `<td>${n?`<a href="${href}" aria-label="${name} ${labels[mode]} ${n} 条">${n}</a>`:'—'}</td>`
    }).join('')
    return `<tr><th scope="row">${name}</th>${cells}</tr>`
  }).join('')
  return `<div class="title"><h1>场景分布</h1><a href="#picks">日常选读</a></div>
    <table><thead><tr><th>场景</th><th>全部</th><th>抽读</th><th>≥ 500 赞</th></tr></thead><tbody>${rows}</tbody></table>`
}

function indexView(id) {
  const [,kind,part] = id.split('-')
  const mode = Object.hasOwn(sets,kind) ? kind : 'read'
  const name = topics[part]
  const items = filterTopic(sets[mode],name)
  const tabs = Object.entries(sets).map(([key,rows]) =>
    `<a href="${indexHref(key,part)}"${current(key===mode)}>${labels[key]} ${filterTopic(rows,name).length}</a>`).join('')
  const options = topics.map((t,i) =>
    `<option value="${indexHref(mode,i)}" ${t===name?'selected':''}>${t}</option>`).join('')
  return `<div class="title"><h1>原帖</h1><a href="#map">场景分布</a></div>
    <select id="filter" aria-label="选择场景"><option value="${indexHref(mode)}">所有场景</option>${options}</select>
    <nav class="tabs">${tabs}</nav>`+
    (items.length ? items.map(mode==='all'?original:source).join('') : '<p class="empty">没有符合条件的笔记</p>')
}

function guide() {
  return `<article class="about"><h1>关于外企英语</h1>
    <p>例句和翻译由编者独立编写。工作情境参考${external('https://www.xiaohongshu.com/user/profile/572453e350c4b41cb36287a2','圆乐的公开主页')}，程序员专题为原创。原帖可能需要登录。</p>
    <p>2026 年 12 月 26 日收录 ${sources.length} 条题名，抽读 ${read.length} 条配文和画面字幕，包括 ${sets.hot.length} 条至少 500 赞的笔记。原帖时间点为估算，未听写音轨。其余 ${sources.length-read.length} 条仅按标题分类。</p>
    <p>术语参考 ${external('https://dictionary.cambridge.org/dictionary/english/tbd?topic=schedules-and-agendas','Cambridge Dictionary')}、${external('https://docs.github.com/en/pull-requests/reference/pull-request-reviews','GitHub')} 和 ${external('https://sre.google/sre-book/service-level-objectives/','Google SRE')}。</p>
    <p>英文配音由 OpenAI Sound 生成，插图由 OpenAI ImageGen 生成。本站用 Umami 统计访问和分享操作，搜索词与收藏只留在当前浏览器。按 / 搜索，Esc 退出，左右方向键翻页。</p></article>`
}

function content(id) {
  const entry = byId.get(id)
  if (entry?.term) return '<a class="back" href="#terms">全部缩写</a>'+term(entry)
  if (entry) return scene(entry)
  if (byNo.has(id)) return '<a class="back" href="#sources-all">全部原帖</a>'+source(byNo.get(id))
  if (id==='terms') return '<div class="title"><h1>缩写</h1>'+illustration('G')+'</div><nav class="tabs"><a href="#term-G01">邮件与会议</a><a href="#term-G53">在线协作</a><a href="#term-G41">程序员</a></nav>'+terms.map(term).join('')
  if (id==='picks') return '<div class="title"><h1>日常选读</h1><a href="#T01">程序员英语</a></div>'+picks.map(([label,ids]) =>
    `<section><h2>${label}</h2>${ids.map(no => source(byNo.get(no))).join('')}</section>`).join('')
  if (id==='map') return distribution()
  if (id==='sources'||id.startsWith('sources-')) return indexView(id)
  if (id==='saved') return results('')
  return id==='guide' ? guide() : scene(scenes[0])
}

function toggleMenu(open) {
  if (open) stopAudio()
  document.body.classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',String(open))
  $('#menu').innerHTML = icon(open?'close':'menu')
  if (open) library.querySelector('#topics [aria-current]')?.scrollIntoView({block:'nearest'})
}

function render() {
  stopAudio()
  const id = route(), key = query.value.trim(), where = id.startsWith('term-')?'terms':id
  toggleMenu(false)
  const learning = isVocab(where)
  query.placeholder = learning ? '搜索词汇' : '搜索'
  query.setAttribute('aria-label',learning ? '搜索词汇' : '搜索全书')
  menu(key && !learning ? 'search' : where)
  view.innerHTML = learning ? wordList(where,key) : key ? results(key) : content(where)
  document.title = (view.querySelector('h1,h2')?.textContent || '外企英语')+' · 外企英语'
  window.scrollTo(0,0)
  if (!key && where!==id) document.getElementById(id)?.scrollIntoView()
}

function navigate() {
  query.value = ''
  query.blur()
  render()
}
window.addEventListener('hashchange',e => {
  if (isVocab(route()) && isVocab(new URL(e.oldURL).hash.slice(1))) {
    render()
    $('#word-group').focus({preventScroll:true})
    return
  }
  const back=isVocab(route()) && history.state?.vocab
  if (!back) return navigate()
  query.value=back.key
  render()
  const row=view.querySelector(`[data-word="${CSS.escape(back.id)}"]`)
  if (row) {
    row.open=true
    row.scrollIntoView({block:'center'})
    row.querySelector('summary').focus({preventScroll:true})
  }
  history.replaceState(null,'')
})
query.addEventListener('input',render)
view.addEventListener('change',e => { if(['filter','word-group'].includes(e.target.id)) location.hash=e.target.value })
$('#menu').onclick = () => toggleMenu(!document.body.classList.contains('open'))

document.addEventListener('click',async event => {
  const el = event.target.closest('button,a')
  if (!el) return
  if (el.id==='recall') {
    hideMeanings=$('.vocabulary').classList.toggle('recall')
    if (hideMeanings) view.querySelectorAll('details[open]').forEach(d=>d.open=false)
    el.textContent=hideMeanings?'显示释义':'隐藏释义'
    return
  }
  const word=el.closest('details[data-word]')
  if (word && el.hash && isVocab(route()) && !event.metaKey && !event.ctrlKey) {
    history.replaceState({vocab:{id:word.dataset.word,key:query.value}},'')
  }
  if (el.hasAttribute('data-reset')) {
    if (query.value) navigate()
    else location.hash=scenes[0].id
    return
  }
  if (el.dataset.audio) return speak(el)
  if (el.dataset.copy) {
    try {
      await navigator.clipboard.writeText(el.dataset.copy)
      el.innerHTML=icon('done')
      notify('已复制')
      setTimeout(() => { el.innerHTML=icon('copy') },1200)
    } catch { window.prompt('复制',el.dataset.copy) }
    return
  }
  const id = el.dataset.fav
  if (id) {
    if (saved.has(id)) saved.delete(id)
    else saved.add(id)
    try { localStorage.setItem('inpractice',JSON.stringify([...saved])) }
    catch { $('#notice').textContent='浏览器未允许保存，收藏仅在本页有效' }
    if (route()==='vocab-saved' && !saved.has(id)) {
      const row=el.closest('.vocab-row')
      if (playing && row.contains(playing.button)) stopAudio()
      row.remove()
      const count=view.querySelectorAll('.vocab-row').length
      if (count) $('.word-tools span').textContent=count
      else render()
    } else if (route()==='saved' && !query.value) render()
    else {
      el.setAttribute('aria-pressed',String(saved.has(id)))
      el.title=saved.has(id)?'取消收藏':'收藏'
      el.setAttribute('aria-label',el.title)
    }
  }
  if (el.hash==='#'+route() && !el.target) navigate()
})

window.addEventListener('keydown',e => {
  if (dialog.open) return
  if (e.key==='Escape') {
    if (document.body.classList.contains('open')) toggleMenu(false)
    else if (query.value || e.target===query) navigate()
    return
  }
  if (e.target===query || e.target.tagName==='SELECT' || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key==='/') { e.preventDefault(); toggleMenu(false); query.focus(); return }
  if (query.value || document.body.classList.contains('open') || !['ArrowRight','ArrowLeft'].includes(e.key)) return
  const i = scenes.indexOf(byId.get(route()))
  const next = scenes[i+(e.key==='ArrowRight'?1:-1)]
  if (i>=0 && next) location.hash=next.id
})
const dialog = $('dialog')
const shareUrl = $('link[rel=canonical]').href
const statusLine = $('dialog [role=status]')
const preview = $('dialog img'), download = $('dialog a[download]'), native = $('#native-share')
const track = name => window.umami?.track?.(name, {scope:'site'})
library.addEventListener('click',async event => {
  if (!event.target.closest('#share')) return
  dialog.showModal()
  track('share_card_open')
  statusLine.textContent='正在加载图片…'
  preview.hidden = download.hidden = native.hidden = true
  preview.src = download.href
  try {
    await preview.decode()
  } catch {
    statusLine.textContent='图片加载失败，可以复制链接或重新打开。'
    return
  }
  preview.hidden = download.hidden = false
  statusLine.textContent='图片已就绪'
  if (!navigator.share || !navigator.canShare || location.protocol==='file:') return
  try {
    const response = await fetch(download.href)
    if (!response.ok) return
    const files = [new File([await response.blob()],download.download,{type:'image/png'})]
    if (!navigator.canShare({files})) return
    native.hidden = false
    native.onclick = async () => {
      try {
        await navigator.share({title:'外企英语',text:scenes.length+' 个工作场景与 '+terms.length+' 条缩写',url:shareUrl,files})
        track('share_card_native')
        statusLine.textContent='已分享'
      } catch (error) {
        statusLine.textContent=error.name==='AbortError'?'已取消':'分享失败，请下载图片。'
      }
    }
  } catch { /* The downloaded card and link work without native sharing. */ }
})
download.onclick = () => {
  statusLine.textContent='已开始下载'
  track('share_card_download')
}
$('#copy-url').onclick = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl)
    statusLine.textContent='已复制链接'
    track('share_link_copy')
  } catch { window.prompt('复制链接',shareUrl) }
}
$('#dismiss').onclick = () => dialog.close()
dialog.onclick = event => {
  if (event.target!==dialog) return
  const rect = dialog.getBoundingClientRect()
  if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close()
}
render()

if (location.hostname === 'office-english.xiaosang.cc') {
  const tracker = document.createElement('script')
  tracker.src = 'https://cloud.umami.is/script.js'
  tracker.defer = true
  tracker.setAttribute('data-website-id','e01c9f78-4607-4e60-b01c-77c8190b12b4')
  tracker.setAttribute('data-domains',location.hostname)
  tracker.setAttribute('data-exclude-search','true')
  tracker.setAttribute('data-exclude-hash','true')
  document.head.append(tracker)
}
