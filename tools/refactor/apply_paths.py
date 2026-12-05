#!/usr/bin/env python3
"""Однократные path-only правки после restructure.py; без запуска игры/тестов."""
from pathlib import Path
import json
import re

ROOT=Path(__file__).resolve().parents[2]
VERSION='refactor-20261205-1'


def replace_file(name,replacements):
    p=ROOT/name
    text=p.read_text(encoding='utf-8')
    for old,new in replacements:
        if old not in text:
            raise ValueError(f'Не найден ожидаемый маркер {name}: {old[:100]}')
        text=text.replace(old,new)
    p.write_text(text,encoding='utf-8')


def main():
    replace_file('js/audio/music.js',[
        ("file: 'hunter.mp3'","file: GameAssets.music.hunter"),
        ("file: 'BloodMoon.mp3'","file: GameAssets.music.bloodMoon"),
        ("file: '2Pac.mp3'","file: GameAssets.music.hunt"),
        ('new URL(MUSIC_TRACKS[trackIdx].file, document.baseURI).href','assetUrl(MUSIC_TRACKS[trackIdx].file)'),
    ])
    replace_file('js/core/state.js',[("art:'CherepKinjalMob.png'","art:assetUrl(GameAssets.images.skullHunter)")])
    replace_file('js/models/enemy-loader.js',[
        ("'./MOB/goblin_enemy.glb'",'assetUrl(GameAssets.models.goblin)'),
        ("'./MOB/optimized/beast_low.glb'",'assetUrl(GameAssets.models.beast)'),
        ("'./hunter_light.glb'",'assetUrl(GameAssets.models.hunter)'),
        ("'./MOB/spider.glb'",'assetUrl(GameAssets.models.spider)'),
        ("'./MOB/spider/spider.glb'",'assetUrl(GameAssets.models.darkSpider)'),
        ("'./MOB/spider/Spider_Model.glb'",'assetUrl(GameAssets.models.spiderFallback)'),
    ])
    replace_file('js/world/chapel.js', [('`./assets/chapel/${file}`','assetUrl(GameAssets.textures.chapelDirectory+file)')])
    replace_file('js/world/loaders/cathedral.js',[("'./assets/levelgen/cathedral_ground_slice.glb'",'assetUrl(GameAssets.levels.cathedralSlice)')])
    replace_file('js/world/loaders/dungeon.js',[
        ("'./assets/levelgen/dungeon-layout-preset2.json'",'assetUrl(GameAssets.levels.dungeonPreset2)'),
        ("'./assets/levelgen/bb_gothic_dungeon.glb'",'assetUrl(GameAssets.levels.dungeon)'),
        ("'./assets/levelgen/textures/stone_ao.png'",'assetUrl(GameAssets.levels.dungeonAO)'),
    ])
    replace_file('js/dev/level-sandbox.js',[
        ("fetch('./level.json'",'fetch(assetUrl(GameAssets.editor.baseMap)'),
        ("frame.src='./MAP.html?embedded=1'","frame.src=assetUrl(GameAssets.editor.document)+'&embedded=1'"),
        ("source:'MAP.html'","source:'tools/level-editor/index.html'"),
        ('MAP.html открывается','Редактор карты открывается'),
        ('или level.json','или assets/maps/editor/level.json'),
    ])
    replace_file('css/theme.css',[("assets/cathedral-menu-background.webp",'../assets/backgrounds/cathedral-menu-background.webp')])
    replace_file('tools/level-editor/generated-preview.js',[
        ('assets/levelgen/','../../assets/levels/spider-castle/generated/'),
        ('MAP.html','tools/level-editor/index.html'),
    ])
    for name in ['tools/levelgen/build.sh','tools/levelgen/build_blender_scene.py','tools/levelgen/generate_layout.py','tools/levelgen/validate_export.py','tools/levelgen/README.md']:
        replace_file(name,[('assets/levelgen','assets/levels/spider-castle/generated')])
    replace_file('tools/levelgen/generate_preset2.py',[( '"assets" / "levelgen" /','"assets" / "levels" / "spider-castle" / "generated" /')])
    replace_file('tools/levelgen/build_cathedral_slice.py',[("'assets'/'levelgen'/","'assets'/'levels'/'cathedral'/'vertical-slice'/")])
    replace_file('tools/levelgen/generate_layout.py',[
        ('parser.add_argument("--seed", type=int, default=SEED_DEFAULT)', 'parser.add_argument("--js-out", default=str(Path(__file__).resolve().parents[2] / "js/data/dungeon-layout.js"))\n    parser.add_argument("--seed", type=int, default=SEED_DEFAULT)'),
        ('(out / "dungeon-layout.js").write_text', 'js_out=Path(args.js_out).resolve()\n    js_out.parent.mkdir(parents=True,exist_ok=True)\n    js_out.write_text'),
    ])
    replace_file('tools/levelgen/README.md',[( 'assets/levels/spider-castle/generated/dungeon-layout.js','js/data/dungeon-layout.js')])

    # CSS туториала переносится дословно; динамические координаты остаются в JS.
    p=ROOT/'js/ui/tutorial.js'
    text=p.read_text(encoding='utf-8')
    match=re.search(r"    const style=document.createElement\('style'\);\n    style.textContent=`([\s\S]*?)`;\n    document.head.appendChild\(style\);\n",text)
    assert match,'CSS tutorial marker'
    css=match.group(1).strip()+'\n'
    text=text[:match.start()]+text[match.end():]
    status=re.search(r'    status.style.cssText="([^"]+)";\n',text)
    assert status,'status CSS marker'
    css+='\n#tutorialAdaptNotice{'+status.group(1)+'}\n'
    text=text[:status.start()]+text[status.end():]
    (ROOT/'css/tutorial.css').write_text(css,encoding='utf-8')
    p.write_text(text,encoding='utf-8')

    # Точечное изменение только блока подключений и шести style-атрибутов index.
    p=ROOT/'index.html'
    html=p.read_text(encoding='utf-8')
    start=html.index('<script defer src="assets/levelgen/dungeon-layout.js">')
    end=html.index('\n</head>',start)
    html=html[:start]+f'<script defer src="js/dist/game.js?v={VERSION}"></script>\n<link rel="stylesheet" href="css/dist/game.css?v={VERSION}">'+html[end:]
    html=html.replace('href="CherepKinjalMob.png"',f'href="assets/ui/CherepKinjalMob.png?v={VERSION}"')
    attrs={
        'style="text-align:center;color:#8a7858;font-size:12px;letter-spacing:2px;margin-bottom:8px"':'class="gem-slots-heading"',
        'id="gemSlots" style="text-align:center;margin-bottom:12px"':'id="gemSlots"',
        'class="dream-actions" style="flex-direction:column;align-items:center"':'class="dream-actions dream-actions-column"',
        'class="dream-actions" style="margin-top:12px"':'class="dream-actions dream-actions-spaced"',
        'class="lantern-header" style="margin-bottom:10px"':'class="lantern-header pause-heading"',
        'id="btnContinue" style="display:none"':'id="btnContinue"',
    }
    for old,new in attrs.items():
        assert old in html,old
        html=html.replace(old,new)
    p.write_text(html,encoding='utf-8')
    (ROOT/'css/components.css').write_text('''/* Именованные стили вместо inline-атрибутов; динамические размеры остаются в JS. */
.gem-slots-heading{text-align:center;color:#8a7858;font-size:12px;letter-spacing:2px;margin-bottom:8px}
#gemSlots{text-align:center;margin-bottom:12px}
.dream-actions-column{flex-direction:column;align-items:center}
.dream-actions-spaced{margin-top:12px}
.pause-heading{margin-bottom:10px}
#btnContinue{display:none}
.bestiary-entry.undiscovered{opacity:.4}
.settings-row.settings-tip{border-left-color:#3a5a3a}
.settings-tip .sr-label{margin-bottom:0}
.settings-tip-copy{color:#8a7858;font-size:11px;line-height:1.5;margin-top:4px}
.settings-checkbox-large{transform:scale(1.4)}
.about-controls{color:#8a7858;font-size:11px;margin-top:10px;line-height:1.6}
.about-controls-heading{color:#ddb858}
''',encoding='utf-8')
    print('Пути, index и стили туториала обновлены. Игра/тесты не запускались.')


if __name__=='__main__':
    main()
