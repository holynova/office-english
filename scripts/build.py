"""Compile the reviewed notebook and learning material without the private cache."""
from pathlib import Path
import json, csv, re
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
        assert frames[no]['topic']==item['topic'] and frames[no]['at']==row['时间点']<frames[no]['duration']
        item.update(summary=row['阅读摘要'],keys=row['场景词'],at=row['时间点'])
        read.add(no)
assert read==frames.keys() and hot<=read
chapters={'R':'忙碌与拒绝','B':'开会与发言','E':'邮件与即时消息','C':'进度与跟进','A':'同事间的分寸','D':'办公室日常','T':'程序员英语'}
scenes=json.loads(Path('book/scenes.json').read_text())
terms=json.loads(Path('book/terms.json').read_text())
entries=scenes+terms
assert len({s['id'] for s in entries})==len(entries)
assert list(dict.fromkeys(s['id'][0] for s in scenes))==list(chapters)
assert len({t['term'].lower() for t in terms})==len(terms)
examples=set()
for item in entries:
    assert set(item['refs'])<=read and len(item['examples'])==3,item['id']
    lines=([item['prompt']] if 'prompt' in item else [])+item['examples']
    assert len(item['focus'])==len(lines),item['id']
    for (en,_),phrase in zip(lines,item['focus']):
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
data=dict(topics=topics,chapters=chapters,scenes=scenes,terms=terms,sources=catalog)
raw=json.dumps(data,ensure_ascii=False,separators=(',',':'))
assert not re.search(r'xsec_|xhscdn|\.work/|cookie=',raw,re.I)
Path('public/data.js').write_text('const book='+raw+';\n')
print('catalog',len(catalog),'reviewed',len(read),'scenes',len(scenes),'bilingual examples',len(examples),'prompts',len(scenes),'terms',len(terms))
print('topics',Counter(r['topic']for r in catalog if r['no'] in read),'unique links in lessons',len({n for s in scenes+terms for n in s['refs']}))
