"""Compile the reviewed notebook and learning material without the private cache."""
from pathlib import Path
import json, csv, re, hashlib
from collections import Counter
def getcsv(name):
    with open('research/'+name+'.csv',encoding='utf-8-sig') as f:return list(csv.DictReader(f))
def csvout(path,header,rows):
    with open(path,'w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f)
        w.writerow(header)
        for row in rows:w.writerow(["'"+s if str(s).startswith(('=','+','-','@')) else s for s in row])
catalog=getcsv('catalog')
frames={r['no']:r for r in getcsv('frames')}
sources={r['no']:r for r in catalog}
assert len(sources)==len(catalog)==len({r['id'] for r in catalog})
read=set()
hot={r['编号'] for r in getcsv('高赞核读')}
topics=[r['主场景'] for r in getcsv('场景统计')]
index=getcsv('全量场景')
assert len(index)==len(catalog)
for item,row in zip(catalog,index):
    no=item['no']
    assert no==row['编号'] and row['主场景'] in topics
    item.update(topic=row['主场景'],likes=row['主页赞数'],rank=int(row['排序']),hot=no in hot)
    if row['时间点']:
        assert item['type']=='video' and row['阅读摘要'] and row['场景词']
        assert frames[no]['topic']==item['topic'] and frames[no]['at']==row['时间点']<frames[no]['duration']
        item.update(summary=row['阅读摘要'],keys=row['场景词'],at=row['时间点'])
        read.add(no)
assert read==frames.keys() and hot<=read
# Check the public counts against the individual source records.
for row in getcsv('场景统计'):
    group={no for no,s in sources.items() if s['topic']==row['主场景']}
    actual=[len(group),len(group&read),len(group&hot),len(group&hot&read)]
    assert actual==[int(row[k]) for k in ('总数','已抽读','500赞及以上','高赞已抽读')],row
assert {r['编号'] for r in getcsv('待核读')}==sources.keys()-read
chapters={'R':'忙碌与拒绝','B':'开会与发言','E':'邮件与即时消息','C':'进度与跟进','A':'同事间的分寸','D':'办公室日常','T':'程序员英语'}
scenes=json.loads(Path('book/scenes.json').read_text())
terms=json.loads(Path('book/terms.json').read_text())
entries=scenes+terms
assert len({s['id'] for s in entries})==len(entries)
assert list(dict.fromkeys(s['id'][0] for s in scenes))==list(chapters)
assert len({t['term'].lower() for t in terms})==len(terms)
examples=set()
for item in entries:
    assert len(set(item['refs']))==len(item['refs']),item['id']
    assert set(item['refs'])<=read and len(item['examples'])==3,item['id']
    lines=([item['prompt']] if 'prompt' in item else [])+item['examples']
    # 'focus' maps examples to the vocabulary index. Only optional hints affect typography.
    assert len(item['focus'])==len(lines),item['id']
    hints=item.setdefault('hints',{})
    if 'term' in item:
        # Some examples spell the term out. Mark just its first abbreviated use.
        term=item['term']
        for i,(en,_) in enumerate(lines):
            if re.search(r'(?<!\w)'+re.escape(term)+r'(?!\w)',en):
                hints[str(i)]=term
                break
    for i,phrase in hints.items():
        assert i in map(str,range(len(lines))), (item['id'],i)
    for i,(en,_) in enumerate(lines):
        phrases=[item['focus'][i]]
        if str(i) in hints:
            phrases.append(hints[str(i)])
        for phrase in phrases:
            assert phrase and phrase==phrase.strip() and en.count(phrase)==1 and re.search(
                r'(?<!\w)'+re.escape(phrase)+r'(?!\w)',en), (item['id'],phrase,en)
    for en,zh in item['examples']:
        assert en.strip() and zh.strip() and en[-1] in '.?!' and en not in examples,(item['id'],en)
        examples.add(en)
translations=[]
for scene in scenes:
    assert all(scene[k] for k in ['id','title','aliases','channel','key','tip'])
    assert bool(scene['refs'])==(scene['id'][0]!='T')
    for role,(en,zh) in zip(['对方','回应一','回应二','回应三'],[scene['prompt'],*scene['examples']]):
        assert en and zh
        translations.append([scene['id'],scene['title'],role,en,zh,scene['tip'],','.join(scene['refs']) or '原创'])
assert len(set(row[3] for row in translations))==len(translations)
csvout('research/双语例句.csv',['编号','情境','角色','英文','中文','提示','选题来源'],translations)
csvout('research/缩写.csv',['缩写','全称','含义','例句','译文','提示','关联选题'],
       [(t['term'],t['full'],t['zh'],en,zh,t['tip'],','.join(t['refs']) or '补充') for t in terms for en,zh in t['examples']])
csvout('research/核读笔记.csv',['编号','标题','链接','主题','约在','要点','表达'],[(r['no'],r['title'],r['url'],r['topic'],r['at'],r['summary'],r['keys'])for r in catalog if r['no'] in read])
# Index vocabulary separately so removing a hint never removes an example.
vocabulary=[]
by_focus={}
for word in json.loads(Path('book/vocabulary.json').read_text()):
    assert word['en'].strip() and word['zh'].strip() and word['focus']
    slug=re.sub('[^a-z0-9-]+','_',word['en'].lower()).strip('_')
    row=dict(id='V-'+slug,en=word['en'],zh=word['zh'],uses=[])
    vocabulary.append(row)
    for phrase in word['focus']:
        assert phrase not in by_focus,phrase
        by_focus[phrase]=row

scene_phrases={phrase for s in scenes for phrase in s['focus']}
assert by_focus.keys()<=scene_phrases,by_focus.keys()-scene_phrases
for t in terms:
    row=dict(id=t['id'],en=t['term'],zh=t['zh'],uses=[[t['id'],i] for i in range(len(t['examples']))])
    vocabulary.append(row)
    if t['term'] in scene_phrases:
        assert t['term'] not in by_focus
        by_focus[t['term']]=row
assert len({v['id'] for v in vocabulary})==len(vocabulary)
assert len({v['en'].casefold() for v in vocabulary})==len(vocabulary)
for s in scenes:
    for i,phrase in enumerate(s['focus']):
        assert phrase in by_focus,(s['id'],phrase)
        by_focus[phrase]['uses'].append([s['id'],i])

by_id={s['id']:s for s in entries}
# The existing programmer section of the abbreviation list starts at PR.
engineering_terms={t['id'] for t in terms[terms.index(by_id['G41']):]}
for word in vocabulary:
    word['groups']=list(dict.fromkeys(key[0] for key,_ in word['uses']))
    if word['id'] in engineering_terms:
        word['groups'].append('T')

def word_row(word):
    en,zh,refs=[],[],[]
    for key,i in word['uses']:
        item=by_id[key]
        pairs=[item['prompt'],*item['examples']] if 'prompt' in item else item['examples']
        en.append(pairs[i][0])
        zh.append(pairs[i][1])
        refs.append(key)
    groups=[chapters.get(code,'缩写') for code in word['groups']]
    return [word['en'],word['zh'],by_id.get(word['id'],{}).get('full',''),'、'.join(groups),
            '\n'.join(en),'\n'.join(zh),','.join(dict.fromkeys(refs))]
csvout('research/词汇表.csv',['词汇','释义','缩写全称','分类','英文例句','例句翻译','书中编号'],map(word_row,vocabulary))
print('vocabulary',len(vocabulary),'entries,',sum(len(v['uses']) for v in vocabulary),'examples')
# The English digest prevents a revised sentence from playing an old recording.
recordings=set()
for entry in entries:
    pairs=([entry['prompt']] if 'prompt' in entry else [])+entry['examples']
    for i,pair in enumerate(pairs):
        digest=hashlib.sha256(pair[0].encode()).hexdigest()[:12]
        clip=Path('public/audio')/f"{entry['id']}-{i}-{digest}.mp3"
        if clip.is_file():
            assert clip.stat().st_size>1000,clip
            recordings.add(clip)
            pair.append(clip.name)
assert recordings==set(Path('public/audio').glob('*.mp3')), 'Unmatched audio in public/audio'
print('recordings',len(recordings),'of',len(translations)+3*len(terms))
data=dict(topics=topics,chapters=chapters,scenes=scenes,terms=terms,vocabulary=vocabulary,sources=catalog)
raw=json.dumps(data,ensure_ascii=False,separators=(',',':'))
assert not re.search(r'xsec_|xhscdn|\.work/|cookie=',raw,re.I)
Path('public/data.js').write_text('const book='+raw+';\n')
print('catalog',len(catalog),'reviewed',len(read),'scenes',len(scenes),'bilingual examples',len(examples),'prompts',len(scenes),'terms',len(terms))
print('topics',Counter(r['topic']for r in catalog if r['no'] in read),'unique links in lessons',len({n for s in scenes+terms for n in s['refs']}))
