#!/usr/bin/env python3
"""Инвентаризация исходников и ресурсов; не исполняет JS, игру или тесты.

Запуск из любой папки: python3 tools/refactor/inventory.py
Отчёт сохраняется рядом со скриптом. Это карта, а не доказательство
неиспользования: динамические пути требуют отдельной ревизии человеком.
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = Path(__file__).with_name('inventory.json')
TEXT_EXTENSIONS = {'.html', '.css', '.js', '.json', '.py', '.sh', '.md', '.txt'}
SKIP_PARTS = {'.git', 'node_modules', '__pycache__', '.cache'}
REFERENCE = re.compile(r'''["'`]([^"'`\n<>]+\.(?:js|css|glb|gltf|fbx|png|webp|jpe?g|mp3|wav|ogg|json|html|blend)(?:\?[^"'`\s<>]*)?)["'`]''', re.I)
DECLARATION = re.compile(r'^(?:(?:async\s+)?function\s+|(?:const|let|var|class)\s+)([A-Za-z_$][\w$]*)', re.M)


def main() -> None:
    files = []
    references = []
    for path in sorted(ROOT.rglob('*')):
        relative = path.relative_to(ROOT)
        if not path.is_file() or any(part in SKIP_PARTS for part in relative.parts):
            continue
        if relative.parts[:2] == ('tools', 'refactor'):
            continue
        content = path.read_bytes()
        entry = {
            'path': relative.as_posix(),
            'bytes': len(content),
            'sha256': hashlib.sha256(content).hexdigest(),
        }
        if path.suffix.lower() in TEXT_EXTENSIONS:
            text = content.decode('utf-8', errors='replace')
            entry['lines'] = len(text.splitlines())
            if path.suffix == '.js':
                entry['declarations'] = DECLARATION.findall(text)
            for match in REFERENCE.finditer(text):
                references.append({
                    'source': relative.as_posix(),
                    'line': text.count('\n', 0, match.start()) + 1,
                    'reference': match.group(1),
                })
        files.append(entry)
    hashes = {}
    for entry in files:
        hashes.setdefault(entry['sha256'], []).append(entry['path'])
    data = {
        'method': 'Статическая карта файлов и строковых ссылок; без исполнения игры или автотестов.',
        'files': files,
        'references': references,
        'identical_files': [paths for paths in hashes.values() if len(paths) > 1],
    }
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Карта сохранена: {OUTPUT}')
    print(f'Файлов: {len(files)}; строковых ссылок: {len(references)}')


if __name__ == '__main__':
    main()
