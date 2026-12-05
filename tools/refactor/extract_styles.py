#!/usr/bin/env python3
"""Однократный перенос статических стилей в CSS, без исполнения UI/тестов."""
from pathlib import Path
import re

ROOT=Path(__file__).resolve().parents[2]


def change(name,pairs):
    p=ROOT/name
    text=p.read_text()
    for old,new in pairs:
        assert old in text,(name,old)
        text=text.replace(old,new)
    p.write_text(text)


def main():
    change('js/dev/level-sandbox.js',[
        ('class="dev-map-title" style="margin-top:14px"','class="dev-map-title dev-map-title-spaced"'),
        ('class="dev-map-actions" style="margin-top:10px"','class="dev-map-actions dev-map-actions-spaced"'),
    ])
    with (ROOT/'css/components.css').open('a') as f:
        f.write('\n.dev-map-panel .dev-map-title-spaced{margin-top:14px}\n.dev-map-panel .dev-map-actions-spaced{margin-top:10px}\n')
    colors={'#263c37':'walkable','#867b70':'wall','#cfad68':'stairs','#e2a45e':'enemy','#f5d681':'boss','#b56856':'shortcut'}
    css=[]
    p=ROOT/'tools/level-editor/index.html'
    html=p.read_text()
    for color,name in colors.items():
        html=html.replace(f'style="background:{color}"',f'class="legend-{name}"')
        css.append(f'.preset-map-legend .legend-{name}'+'{background:'+color+'}')
    rules={
        'display:contents':('filter-buttons','display:contents'),
        'border-top: 1px solid #34434b; padding-top: 12px; margin-top: 4px;':('toolbar-development','border-top:1px solid #34434b;padding-top:12px;margin-top:4px'),
        'color:#ffd700':('engine-label','color:#ffd700'),
        'border-color:#d5bd87; color:#fff1d2':('validation-button','border-color:#d5bd87;color:#fff1d2'),
        'border-color:#a9d38f; color:#eaf7df':('preview-button','border-color:#a9d38f;color:#eaf7df'),
        'border-color:#f1a45f; color:#ffe0c3':('clipboard-button','border-color:#f1a45f;color:#ffe0c3'),
        'font:12.5px/1.5 Inter,system-ui,sans-serif;color:#bdc8c6;white-space:normal;height:275px;overflow:auto;padding-right:6px':('detail-copy','font:12.5px/1.5 Inter,system-ui,sans-serif;color:#bdc8c6;white-space:normal;height:275px;overflow:auto;padding-right:6px'),
    }
    def extract_tag(match):
        tag=match.group(0)
        style=re.search(r' style="([^"]+)"',tag)
        if not style:return tag
        cls,declarations=rules[style.group(1)]
        tag=tag.replace(style.group(0),'')
        identifier=re.search(r'\bid="([^"]+)"',tag)
        selector='#'+identifier.group(1) if identifier else ('.toolbar.'+cls if cls=='toolbar-development' else '.toolbar .'+cls)
        if identifier:
            css.append(selector+'{'+declarations+'}')
            return tag
        if 'class="' in tag:tag=tag.replace('class="','class="'+cls+' ',1)
        else:tag=tag[:-1]+' class="'+cls+'">'
        css.append(selector+'{'+declarations+'}')
        return tag
    html=re.sub(r'<[^>]+\bstyle="[^"]+"[^>]*>',extract_tag,html)
    p.write_text(html)
    replacements={
        'color:#e5d2a5':('editor-highlight','color:#e5d2a5'),
        'margin-bottom:7px;cursor:pointer':('editor-detail-room','margin-bottom:7px;cursor:pointer'),
        'color:#e8c77f':('editor-floor-link','color:#e8c77f'),
        'margin-top:0;color:#e9ddc4':('validation-heading','margin-top:0;color:#e9ddc4'),
        'color:#4ade80':('validation-ok','color:#4ade80'),
        'color:#f87171; margin-bottom:12px;':('validation-errors','color:#f87171;margin-bottom:12px'),
        'color:#fbbf24;':('validation-warnings','color:#fbbf24'),
        'margin-top:15px; width:100%; padding:8px; background:#344147; color:#fff; border:1px solid #d5bd87; border-radius:4px; cursor:pointer;':('validation-close','margin-top:15px;width:100%;padding:8px;background:#344147;color:#fff;border:1px solid #d5bd87;border-radius:4px;cursor:pointer'),
    }
    for p in (ROOT/'tools/level-editor/js').glob('*.js'):
        text=p.read_text()
        for old,(cls,declarations) in replacements.items():
            text=text.replace('style="'+old+'"','class="'+cls+'"')
        if 'outputDiv.style.cssText' in text:
            m=re.search(r'  outputDiv.style.cssText = "([^"]+)";',text)
            assert m
            css.append('.editor-validation-dialog{'+m.group(1)+'}')
            text=text.replace(m.group(0),"  outputDiv.className = 'editor-validation-dialog';")
        p.write_text(text)
    for cls,declarations in replacements.values():css.append('.'+cls+'{'+declarations+'}')
    with (ROOT/'tools/level-editor/editor.css').open('a') as f:
        f.write('\n/* Оформление извлечено из HTML/JS без изменения DOM и размеров. */\n'+'\n'.join(dict.fromkeys(css))+'\n')
    change('tools/level-editor/generated-preview.js',[("fetch(presets[id].file,{cache:'no-cache'})","fetch(presets[id].file+'?v='+BUILD_VERSION,{cache:'no-cache'})")])
    change('tests/dev-constructor-button.test.js',[("    async fetch() {","    GameAssets: {editor:{baseMap:'assets/maps/editor/level.json',document:'tools/level-editor/index.html'}},\n    assetUrl(value) { return value+'?v=fixture'; },\n    async fetch() {")])
    print('Статические стили редактора и dev-панели вынесены. Тесты не запускались.')


if __name__=='__main__':
    main()
