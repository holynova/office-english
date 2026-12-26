from pathlib import Path
import pymupdf as pdf
import re,json,math
doc=pdf.open('public/office-english.pdf')
data=json.loads(Path('public/data.js').read_text().split('=',1)[1].strip().rstrip(';'))
scenes=data['scenes']
notes=[n for n in data['sources'] if n.get('at')]
start=5
gloss=start+len(scenes)
app=gloss+math.ceil(len(data['terms'])/2)
vocab_start=app+math.ceil(len(notes)/5)
assert len(doc)>vocab_start+1
dest={s['id']:start+i for i,s in enumerate(scenes)}
dest.update({t['id']:gloss+i//2 for i,t in enumerate(data['terms'])})
seen=set()
anchors={s['no']:app+i//5 for i,s in enumerate(notes)}
nav=set()
links=0
def compact(text):
    return re.sub(r'\s+', '',text.replace('’', "'").replace('ﬁ','fi').replace('ﬂ','fl'))
def check_pairs(pairs,words):
    for pair in pairs:
        for text in pair[:2]:
            assert compact(text) in compact(words),(i+1,text)
for i,p in enumerate(doc):
    words=p.get_text()
    if i==0:
        assert '外企英语'in words and f"{len(scenes)} 个工作场景"in words and f"{len(data['terms'])} 条缩写"in words
    else:
        assert len(words)>50,i+1
    assert '\ufffd' not in words and not 'xsec_' in words
    page_links=p.get_links()
    links+=len(page_links)
    targets=set(l['page']for l in page_links if 'page'in l)
    assert all(isinstance(j,int)and 0<=j<len(doc) for j in targets),(i,targets)
    if i in (2,3,4):nav.update(targets)
    if start<=i<gloss:
        s=scenes[i-start]
        check_pairs([s['prompt'],*s['examples']], words)
        assert set(anchors[r] for r in s['refs'])|{2}==targets,(i,s['id'],targets)
    if gloss<=i<app:
        for t in data['terms'][(i-gloss)*2:(i-gloss+1)*2]:
            check_pairs(t['examples'],words)
            assert t['term']in words and set(anchors[r] for r in t['refs'])<=targets,(i,t['term'])
    if app<=i<vocab_start:
        urls=set(l['uri']for l in page_links if 'uri' in l)
        for s in notes[(i-app)*5:(i-app+1)*5]:
            assert s['url']in urls and s['no']in words and compact(s['at']) in compact(words),(i,s['no'])
    if vocab_start<=i<len(doc)-1:
        assert '词汇表' in words
        expected={2}
        for v in data['vocabulary']:
            if compact(v['en']+v['zh']) in compact(words):
                assert v['id'] not in seen,v['id']
                seen.add(v['id'])
                expected.update(dest[key] for key,_ in v['uses'])
        assert expected==targets,(i,expected,targets)
    if i in [0,2,3,4,5,gloss-1,gloss,app,vocab_start,vocab_start+1,len(doc)-2,len(doc)-1]:
        p.get_pixmap(matrix=pdf.Matrix(1,1)).save('.work/pdf%d.png'%(i+1))
assert set(range(start,gloss+1))|{app,vocab_start}<=nav
assert seen=={v['id'] for v in data['vocabulary']},[v['en'] for v in data['vocabulary'] if v['id'] not in seen]
print('PASS',len(seen),'vocabulary entries with page links, starting at',vocab_start+1)
print('PASS',len(doc),'pages,',links,'links,',len(scenes),'lessons,',len(notes),'source URLs,',len(data['terms']),'terms, all TOC and lesson reference targets')
