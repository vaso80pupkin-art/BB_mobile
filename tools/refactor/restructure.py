#!/usr/bin/env python3
"""Однократная миграция от c56086b. Не запускает игру/тесты и не использует Git write.

Сохраняет побайтно каждый извлечённый исходный блок. Обоснованные правки
поверх извлечения выполняются отдельно. Для возврата используйте Git базу,
а не повторный запуск миграции над уже изменёнными файлами.
"""
from pathlib import Path
import hashlib
import json
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[2]
RECORD = ROOT / 'tools/refactor/migration.json'
VERSION = 'refactor-20261205-1'

# Начальные строки последовательных цельных блоков; конец — перед следующим.
GROUPS = {
    'js/00-state.js': [(1,'core/state'),(262,'audio/sfx'),(401,'audio/music'),(462,'core/save-system')],
    'js/01-feedback.js': [(1,'ui/notifications'),(73,'ui/hud'),(139,'effects/transient'),(192,'gameplay/bloodstain'),(230,'combat/status-effects'),(266,'effects/attack'),(295,'ui/minimap'),(355,'rendering/brightness'),(379,'ui/stage-plan')],
    'js/02-rendering.js': [(1,'rendering/pipeline'),(354,'rendering/moon'),(394,'effects/atmosphere'),(440,'models/player-placeholder')],
    'js/hunter-rig.js': [(1,'models/hunter-rig')],
    'js/03-models.js': [(1,'models/normalization'),(50,'models/hunter-animation'),(385,'models/procedural-skeleton'),(642,'models/enemy-animation'),(788,'models/enemy-loader'),(1223,'world/materials/surfaces')],
    'js/04-world.js': [(1,'world/surfaces'),(110,'world/stairs'),(286,'world/generation/random'),(302,'world/chapel'),(526,'world/generation/stage-floor'),(659,'world/ambient/crypt'),(818,'world/spawn-placement'),(890,'world/interactables'),(1120,'world/floor-collision'),(1273,'world/architecture'),(1337,'world/routes/mountain'),(1514,'world/routes/chasm'),(1576,'world/campaign-targets'),(1631,'world/horizon'),(1714,'world/generation/maze'),(1753,'rendering/world-visibility'),(1856,'world/resource-lifecycle'),(1941,'entities/health-bars')],
    'js/04a-regional-visuals.js': [(1,'world/visuals/regions')],
    'js/04b-cathedral-exterior.js': [(1,'world/routes/cathedral-exterior')],
    'js/05-entities.js': [(1,'entities/enemies'),(284,'entities/world-objects'),(347,'world/menu-scene'),(389,'world/room-architecture'),(435,'world/materials/surface-merge'),(623,'world/loaders/cathedral'),(675,'world/loaders/dungeon'),(748,'world/location-loader')],
    'js/06-ui.js': [(1,'world/dream'),(83,'ui/progression-menus'),(330,'input/controls'),(644,'input/bindings'),(777,'ui/pause'),(832,'ui/settings'),(1044,'ui/fullscreen'),(1085,'combat/tools'),(1147,'combat/actions'),(1519,'combat/targeting'),(1586,'ui/world-prompts')],
    'js/08-level-sandbox.js': [(1,'dev/level-sandbox')],
    'js/tutorial.js': [(1,'ui/tutorial')],
    'js/07-gameplay.js': [(1,'effects/enemy-limbs'),(86,'gameplay/enemy-ai'),(263,'world/physics'),(385,'gameplay/death'),(445,'effects/rain'),(476,'gameplay/loop'),(819,'core/start-game'),(864,'ui/orientation'),(888,'core/bootstrap')],
}
CSS_GROUPS = [(1,'base'),(30,'hud-controls-effects'),(194,'menus'),(287,'responsive'),(411,'theme'),(480,'interface-extras'),(536,'dev-tools'),(580,'mobile-overrides')]
MOVES = {
    '2Pac.mp3':'assets/audio/music/2Pac.mp3',
    'BloodMoon.mp3':'assets/audio/music/BloodMoon.mp3',
    'hunter.mp3':'assets/audio/music/hunter.mp3',
    'CherepKinjalMob.png':'assets/ui/CherepKinjalMob.png',
    'hunter_light.glb':'MOB/hunter/hunter-light.glb',
    'assets/cathedral-menu-background.webp':'assets/backgrounds/cathedral-menu-background.webp',
    'level.json':'assets/maps/editor/level.json',
    'assets/levelgen/dungeon-layout.js':'js/data/dungeon-layout.js',
    'assets/levelgen/dungeon-map-preview.js':'tools/level-editor/generated-preview.js',
    'assets/levelgen/cathedral_ground_slice.glb':'assets/levels/cathedral/vertical-slice/cathedral_ground_slice.glb',
    'README.md':'tools/docs/README.md',
    'CREDITS.md':'tools/docs/CREDITS.md',
    'SESSION_HANDOFF_RU.md':'tools/docs/SESSION_HANDOFF_RU.md',
    'TODO.md':'tools/docs/TODO.md',
}
for name in ['dungeon-layout.json','dungeon-layout-preset2.json','dungeon-runtime.json','bb_gothic_dungeon.glb','bb_gothic_dungeon.blend','textures']:
    MOVES['assets/levelgen/'+name]='assets/levels/spider-castle/generated/'+name
DELETIONS = {
    'B.jpeg':'Нет ссылок в runtime, динамических загрузках и инструментах.',
    'MOB/1':'Однобайтовый неиспользуемый placeholder.',
    'MOB/hunter/hunter.glb':'Точный SHA-256 дубль source/hunter.glb; авторский оригинал сохранён.',
    'MOB/paladin.glb':'Не загружается; активная оптимизированная модель beast_low сохранена со всеми четырьмя клипами.',
    'MOB/optimized/spider_low.glb':'Не используется ни одним loader/fallback; активные пауки и их анимации сохранены.',
    'MOB/spider/spider1.glb':'Неиспользуемый high-poly static mesh без анимаций; не выбран загрузчиками.',
    'assets/chapel/wall-height.webp':'Не используется ни в материалах, ни в генераторах; рабочие albedo/процедурные normal/roughness сохранены.',
    'assets/chapel/floor-height.webp':'Не используется ни в материалах, ни в генераторах; рабочие карты сохранены.',
}


def write(path, text):
    path=ROOT/path
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(text,encoding='utf-8')


def baseline(path):
    local=ROOT/path
    if local.exists():
        return local.read_bytes()
    return subprocess.check_output(['git','show','c56086b:'+path],cwd=ROOT)


def main():
    if RECORD.exists():
        raise SystemExit('Миграция уже выполнена. Продолжайте точечные правки; не запускайте её повторно.')
    record={'base':'c56086be0183c7921abcd5f5eedf912dde2f8519','source_groups':{},'moves':dict(MOVES),'deleted':[]}
    scripts=[]
    for old, entries in GROUPS.items():
        source=baseline(old).decode('utf-8')
        lines=source.splitlines(keepends=True)
        pieces=[]
        targets=[]
        for index,(start,name) in enumerate(entries):
            end=entries[index+1][0]-1 if index+1<len(entries) else len(lines)
            piece=''.join(lines[start-1:end])
            target='js/'+name+'.js'
            assert piece,target
            if (ROOT/target).exists():
                assert (ROOT/target).read_text(encoding='utf-8')==piece,target
            else:
                write(target,piece)
            pieces.append(piece)
            targets.append(target)
            scripts.append(target)
        assert ''.join(pieces)==source,old
        record['source_groups'][old]={'sha256':hashlib.sha256(source.encode()).hexdigest(),'modules':targets,'extraction':'Побайтное сохранение всех блоков до отдельных точечных правок.'}
        (ROOT/old).unlink(missing_ok=True)
    css_source=baseline('style.css').decode('utf-8')
    lines=css_source.splitlines(keepends=True)
    styles=[]
    parts=[]
    for index,(start,name) in enumerate(CSS_GROUPS):
        end=CSS_GROUPS[index+1][0]-1 if index+1<len(CSS_GROUPS) else len(lines)
        piece=''.join(lines[start-1:end])
        target='css/'+name+'.css'
        write(target,piece)
        styles.append(target)
        parts.append(piece)
    assert ''.join(parts)==css_source
    record['source_groups']['style.css']={'modules':styles,'sha256':hashlib.sha256(css_source.encode()).hexdigest()}
    (ROOT/'style.css').unlink(missing_ok=True)

    editor=baseline('MAP.html').decode('utf-8-sig')
    css=re.search(r'<style>([\s\S]*?)</style>',editor)
    js=re.search(r'<script>([\s\S]*?)</script>',editor)
    assert css and js
    write('tools/level-editor/editor.css',css.group(1).strip()+'\n')
    write('tools/level-editor/editor.js',js.group(1).strip()+'\n')
    editor=editor.replace(css.group(0),f'<link rel="stylesheet" href="editor.css?v={VERSION}">')
    editor=editor.replace(js.group(0),f'<script src="editor.js?v={VERSION}"></script>')
    editor=editor.replace('assets/levelgen/dungeon-map-preview.js',f'generated-preview.js?v={VERSION}')
    write('tools/level-editor/index.html',editor)
    record['moves']['MAP.html']='tools/level-editor/index.html + editor.css + editor.js'
    (ROOT/'MAP.html').unlink(missing_ok=True)

    for old,new in MOVES.items():
        src,dst=ROOT/old,ROOT/new
        dst.parent.mkdir(parents=True,exist_ok=True)
        if src.exists():
            assert not dst.exists(),(old,new)
            shutil.move(str(src),str(dst))
        else:
            assert dst.exists(),(old,new)
    for name,reason in DELETIONS.items():
        path=ROOT/name
        data=baseline(name)
        record['deleted'].append({'path':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'reason':reason})
        path.unlink(missing_ok=True)
    for directory in sorted(ROOT.rglob('*'),reverse=True):
        if directory.is_dir() and '.git' not in directory.parts:
            try: directory.rmdir()
            except OSError: pass
    manifest={
        'version':VERSION,
        'description':'Порядок classic-script блоков сохраняет исходную инициализацию. Сборка только объединяет текст, ничего не исполняет.',
        'scripts':['js/core/asset-paths.js','js/data/dungeon-layout.js']+scripts,
        'styles':styles+['css/tutorial.css','css/components.css'],
        'outputs':{'script':'js/dist/game.js','style':'css/dist/game.css'},
    }
    write('tools/runtime-manifest.json',json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    write('tools/refactor/migration.json',json.dumps(record,ensure_ascii=False,indent=2)+'\n')
    print('Извлечено JS-модулей:',len(scripts),'CSS-модулей:',len(styles))
    print('Удалено неиспользуемых файлов:',len(record['deleted']),'байт:',sum(x['bytes'] for x in record['deleted']))
    print('Карта всех операций:',RECORD)


if __name__=='__main__':
    main()
