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
