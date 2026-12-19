from pathlib import Path
import json,re,os
os.chdir(Path(__file__).resolve().parent)
data={}
for p in sorted(Path('notes').rglob('*.md')):
    s=p.read_text(encoding='utf-8')
    meta,*parts=re.split(r'^## ',s,flags=re.M)
    d=json.loads(meta)
    if d.get('status')!='public':continue
    k=p.stem
    assert k not in data and re.fullmatch('[a-z0-9-]+',k),p
    for f in ['title','group','summary','tags','source','related']:assert f in d,p
    assert d['source'].startswith('https://')
    d['sections']={}
    for part in parts:
        h,body=part.strip().split('\n',1)
        d['sections'][h]=[line.removeprefix('- ').strip() for line in body.splitlines() if line.strip()]
    if 'pins' in d:
        assert len(d['ends'])==2 and all(len(row)==3 for row in d['pins']) and d['pins'],p
    data[k]=d
assert 'rs485' in data
for d in data.values():assert set(d['related'])<=data.keys(),d
html=Path('src/template.html').read_text(encoding='utf8').replace('/*DATA*/',json.dumps(data,ensure_ascii=False).replace('<',r'\u003c'))
html=html.replace('/*LABCSS*/',Path('src/lab.css').read_text(encoding='utf8'))
html=html.replace('/*LABJS*/','\n'.join(Path('src',name).read_text(encoding='utf8') for name in ['modbus.js','lab.js']))
Path('docs').mkdir(exist_ok=True)
Path('docs/index.html').write_text(html,encoding='utf8')
Path('docs/.nojekyll').touch()
print(len(data),'public notes')
