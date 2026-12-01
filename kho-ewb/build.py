#!/usr/bin/env python3
"""Ghép mã nguồn trong src/ thành 1 file HTML duy nhất: dist/kho-ewb.html (bản được publish lên artifact).
Chạy:  python3 build.py
"""
import json,pathlib
R=pathlib.Path(__file__).resolve().parent
src=R/'src'
tpl=(src/'index.html').read_text(encoding='utf-8')
css=(src/'styles.css').read_text(encoding='utf-8').rstrip('\n')
items=json.dumps(json.loads((src/'items.json').read_text(encoding='utf-8')),ensure_ascii=False)
js=''.join(p.read_text(encoding='utf-8') for p in sorted((src/'js').glob('*.js'))).rstrip('\n')
out=tpl.replace('/*@CSS*/',css,1).replace('/*@ITEMS*/',items,1).replace('\n/*@JS*/\n',js+'\n',1)
(R/'dist').mkdir(exist_ok=True)
(R/'dist'/'kho-ewb.html').write_text(out,encoding='utf-8')
print('dist/kho-ewb.html',len(out.encode()),'bytes')

# Bản website riêng (Firebase): dist-web/index.html + config.js
FB='https://www.gstatic.com/firebasejs/10.12.2/'
web=R/'web'
head=''.join(f'<script src="{FB}firebase-{m}-compat.js"></script>\n' for m in ('app','auth','firestore'))
head+='<script src="config.js"></script>\n<script>\n'+(web/'shim.js').read_text(encoding='utf-8')+'</script>\n'
assert out.count('</head>')==1
w=out.replace('</head>',head+'</head>',1)
d=R/'dist-web';d.mkdir(exist_ok=True)
(d/'index.html').write_text(w,encoding='utf-8')
cfg=d/'config.js'
if not cfg.exists():cfg.write_text((web/'config.js').read_text(encoding='utf-8'),encoding='utf-8')
print('dist-web/index.html',len(w.encode()),'bytes')
