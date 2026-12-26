from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json
version=json.loads(Path('package.json').read_text())['version']
out=Path('output')
out.mkdir(exist_ok=True)
file=out/('office-english-v'+version+'.zip')
include=['book/scenes.json','book/terms.json','public/index.html','public/style.css','public/app.js','public/data.js','public/office-english.pdf','research/双语例句.csv','research/缩写.csv','research/核读笔记.csv','research/catalog.csv','research/全量场景.csv','research/场景统计.csv','research/高赞核读.csv','research/方法与验收.md','research/frames.csv','research/待核读.csv','research/圆乐内容分析.md']
include+=['book/vocabulary.json','research/词汇表.csv']
include+=sorted(str(p) for p in Path('public/illustrations').glob('*.webp'))
include+=sorted(str(p) for p in Path('public/audio').glob('*.mp3'))
include+=['public/cover.png','public/share-card.png','LICENSE']
with ZipFile(file,'w',ZIP_DEFLATED)as z:
 for p in include:
    data=Path(p).read_bytes()
    assert all(k not in data for k in [b'xsec_token',b'xhscdn.com',b'/Users/',b'file:///']),p
    z.writestr('office-english/'+p,data)
 z.writestr('office-english/先读我.txt','打开 public/index.html 阅读网页或 public/office-english.pdf 阅读电子书。book 存放双语书稿，research/词汇表.csv 可单独复习词汇和例句。英文例句独立编写。仅供个人学习。点击句子旁的扬声器可离线播放 OpenAI 生成的英文配音。未收录原帖音视频，访问原帖需联网及登录。')
with ZipFile(file)as z:
 assert z.testzip()==None
 print(len(z.namelist()),'files,',file.stat().st_size,'bytes')
