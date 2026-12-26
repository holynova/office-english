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
assert len(doc)==app+math.ceil(len(notes)/5)+1
anchors={s['no']:app+i//5 for i,s in enumerate(notes)}
nav=set()
links=0
def compact(text):
    return re.sub(r'\s+', '',text.replace('’', "'").replace('ﬁ','fi').replace('ﬂ','fl'))
def check_pairs(pairs,words):
    for pair in pairs:
        for text in pair:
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
    if app<=i<len(doc)-1:
        urls=set(l['uri']for l in page_links if 'uri' in l)
        for s in notes[(i-app)*5:(i-app+1)*5]:
            assert s['url']in urls and s['no']in words,(i,s['no'])
    if i in [0,2,3,5,gloss-1,gloss,app,len(doc)-2,len(doc)-1]:
        p.get_pixmap(matrix=pdf.Matrix(1,1)).save('.work/pdf%d.png'%(i+1))
assert set(range(start,gloss+1))|{app}<=nav
print('PASS',len(doc),'pages,',links,'links,',len(scenes),'lessons,',len(notes),'source URLs,',len(data['terms']),'terms, all TOC and lesson reference targets')
