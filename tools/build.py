#!/usr/bin/env python3
"""Собрать JS/CSS текстовым объединением в порядке runtime-manifest.json.

python3 tools/build.py
Не запускает исходники, тесты, браузер, генераторы уровней или публикацию.
Новые механики/меню добавлять отдельным модулем в manifest, затем пересобирать.
"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'tools/runtime-manifest.json'


def build() -> None:
    config=json.loads(MANIFEST.read_text(encoding='utf-8'))
    version=config['version']
    asset_version=config.get('asset_version',version)
    records={}
    for ts_config in config.get('typescript_configs',[]):
        subprocess.run(['tsc','-p',str(ROOT/ts_config)],cwd=ROOT,check=True)
    for kind,extension,output in (
        ('scripts','js',config['outputs']['script']),
        ('styles','css',config['outputs']['style']),
        ('editor_scripts','js',config['outputs']['editor']),
    ):
        chunks=['/* Сгенерировано tools/build.py. Правьте исходные модули, не этот файл. */\n']
        if extension=='js':
            chunks.append('const ASSET_VERSION='+json.dumps(asset_version)+';\n')
        seen=set()
        for source in config[kind]:
            if source in seen:
                raise ValueError('Повтор модуля в manifest: '+source)
            seen.add(source)
            path=ROOT/source
            text=path.read_text(encoding='utf-8')
            records[source]=hashlib.sha256(text.encode()).hexdigest()
            chunks.append('\n/* --- '+source+' --- */\n')
            chunks.append(text)
            chunks.append('\n;\n' if extension=='js' else '\n')
        target=ROOT/output
        target.parent.mkdir(parents=True,exist_ok=True)
        # CSS sources лежат непосредственно в css/. URL в css/dist/ разрешаются на уровень глубже.
        result=''.join(chunks)
        if extension=='css':
            def versioned_css_url(match):
                quote,path=match.group(1),match.group(2)
                path='../'+path
                path+=('&' if '?' in path else '?')+'v='+asset_version
                return 'url('+quote+path+quote+')'
            result=re.sub(r'''url\([ \t]*(["']?)(\.\./[^)"']+)\1\)''',versioned_css_url,result)
        target.write_text(result,encoding='utf-8')
        print(f'Собрано: {output} ({len(seen)} модулей, {len(result.encode())} байт)')
    output_hashes={p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest()[:12] for p in config['outputs'].values()}
    index_path=ROOT/'index.html'
    index=index_path.read_text(encoding='utf-8')
    updated_index=re.sub(r'(src="js/dist/game\.js\?v=)[^"]*',r'\g<1>'+output_hashes[config['outputs']['script']],index)
    updated_index=re.sub(r'(href="css/dist/game\.css\?v=)[^"]*',r'\g<1>'+output_hashes[config['outputs']['style']],updated_index)
    if updated_index!=index:
        index_path.write_text(updated_index,encoding='utf-8')
        print('Обновлены cache-busting версии в index.html')
    report={
        'version':version,
        'asset_version':asset_version,
        'method':'Текстовая сборка; код не исполнялся; автотесты и игровой сценарий не запускались.',
        'source_sha256':records,
        'output_sha256':{p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in config['outputs'].values()},
    }
    (ROOT/'tools/refactor/build-record.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')


if __name__=='__main__':
    build()
