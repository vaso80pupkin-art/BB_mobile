#!/usr/bin/env python3
"""HTTP-проверка статических файлов: без браузера, JS, игры и сценариев."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

ROOT=Path(__file__).resolve().parents[2]
MEMORY=ROOT/'tools/refactor'
BASE='https://8000-iwsfp0s5fufuyex07jdd7-8d8cd3a9.us5.manus.computer/'


def main():
    review=json.loads((MEMORY/'static-review.json').read_text())
    config=json.loads((ROOT/'tools/runtime-manifest.json').read_text())
    paths={'index.html','tools/level-editor/index.html','tools/level-editor/editor.css','tools/level-editor/generated-preview.js'}
    paths.update(config['outputs'].values())
    paths.update(row['target'] for row in review['html_links']+review['css_links'] if row.get('target'))
    paths.update(p for p in review['explicit_assets']['catalog'] if not p.endswith('/'))
    paths.update('assets/chapel/'+p for p in review['explicit_assets']['chapel_dynamic'])
    paths.update((ROOT/'tools/level-editor'/p).resolve().relative_to(ROOT).as_posix() for p in review['explicit_assets']['editor_presets'])
    print('HTTP-проверка статических файлов, без исполнения:',len(paths),flush=True)
    def check(path):
        url=BASE+quote(path,safe='/')+'?v='+config['version']
        row={'path':path,'url':url}
        try:
            digest=hashlib.sha256();size=0
            with urlopen(url,timeout=45) as response:
                row['http_status']=response.status
                row['content_type']=response.headers.get('Content-Type')
                while True:
                    block=response.read(1024*1024)
                    if not block:break
                    size+=len(block);digest.update(block)
            row['bytes']=size
            row['sha256']=digest.hexdigest()
            row['matches_local']=row['sha256']==hashlib.sha256((ROOT/path).read_bytes()).hexdigest()
            row['passed']=row['http_status']==200 and row['matches_local']
        except Exception as error:
            row['passed']=False;row['error']=str(error)
        return row
    rows=[]
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures=[pool.submit(check,path) for path in sorted(paths)]
        for future in as_completed(futures):
            row=future.result();rows.append(row)
            print(('OK ' if row['passed'] else 'FAIL ')+row['path'],flush=True)
    result={'method':'Прямые HTTP GET и SHA-256; никакой HTML/JS не исполнялся.',
            'checked_at':datetime.now(timezone.utc).isoformat(),'base_url':BASE,'version':config['version'],
            'passed':all(row['passed'] for row in rows),'file_count':len(rows),
            'not_checked':['браузер','CDN-загрузка в браузере','игровые сценарии','анимации','FPS','GitHub Pages'],
            'files':sorted(rows,key=lambda row:row['path'])}
    (MEMORY/'http-review.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print('HTTP итог:',result['passed'],'; файлов:',len(rows),flush=True)
    raise SystemExit(0 if result['passed'] else 1)


if __name__=='__main__':
    main()
