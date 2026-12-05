#!/usr/bin/env python3
"""Однократная заключительная extraction/cleanup миграция. Не выполняет игру/тесты."""
from pathlib import Path
import hashlib
import json
import re

ROOT=Path(__file__).resolve().parents[2]


def change(name,pairs):
    path=ROOT/name
    text=path.read_text(encoding='utf-8')
    for old,new in pairs:
        if old not in text: raise ValueError((name,old[:100]))
        text=text.replace(old,new)
    path.write_text(text,encoding='utf-8')


def remove_range(name,start,end):
    path=ROOT/name
    text=path.read_text(encoding='utf-8')
    a=text.index(start)
    b=text.index(end,a+len(start)) if end else len(text)
    removed=text[a:b]
    path.write_text(text[:a]+text[b:],encoding='utf-8')
    return {'file':name,'marker':start,'bytes':len(removed.encode()),'reason':'Объявление не вызывается ни runtime, ни редактором, ни инструментами; динамические экспорты проверены.'}


def main():
    clean=[]
    clean.append(remove_range('js/world/visuals/regions.js','function buildMountainVisualAccents(','function buildGothicChasmAtmosphere('))
    clean.append(remove_range('js/world/visuals/regions.js','function buildMountainCanyonVisuals(','function buildRegionalVisuals('))
    clean.append(remove_range('js/world/generation/maze.js','function buildMazeWalls(',None))
    clean.append(remove_range('js/dev/level-sandbox.js','  function detectDoorOffsets(','  function buildLevelFromJSON('))
    change('js/world/architecture.js',[
        ("    else if(locationIndex===2){rocks.push({x,y:0.6+rng()*0.45,z,ry:rng()*Math.PI,sx:0.8+rng()*1.5,sy:0.65+rng()*0.6,sz:0.8+rng()});trees.push({x:x+p*2,y:2.3,z:z-p*2,sy:0.95+rng()*0.5});}\n",''),
        ('if(locationIndex===0||locationIndex===2){','if(locationIndex===0){'),
        ('color:locationIndex===2?0x28362c:0x211c1b','color:0x211c1b'),
    ])
    p=ROOT/'js/world/horizon.js'
    text=p.read_text()
    a=text.index('  if(locationIndex===2){')
    b=text.index('\n  for(let side=0;side<4;side++){',a)
    text=text[:a]+text[b:]
    text=text.replace('      const forest = locationIndex === 2;\n','')
    text=text.replace('forest ? 13+Math.random()*15 : (locationIndex===1 ? 14+Math.random()*14 : (locationIndex===3 ? 12+Math.random()*14 : 9+Math.random()*13))','locationIndex===1 ? 14+Math.random()*14 : (locationIndex===3 ? 12+Math.random()*14 : 9+Math.random()*13)')
    text=text.replace('forest ? horizonAssets.forest : (locationIndex===1 ? horizonAssets.cathedral : (locationIndex===3 ? horizonAssets.castle : horizonAssets.house))','locationIndex===1 ? horizonAssets.cathedral : (locationIndex===3 ? horizonAssets.castle : horizonAssets.house)')
    a=text.index('      if(forest){')
    b=text.index('      } else {',a)+len('      } else {\n')
    c=text.index('      }\n      group.position',b)
    active=text[b:c]
    active='\n'.join(line[2:] if line.startswith('  ') else line for line in active.split('\n'))
    text=text[:a]+active+text[c+8:]
    text=re.sub(r'^      (forest|trunk|pine):.*\n','',text,flags=re.M)
    p.write_text(text)
    clean.append({'file':'js/world/horizon.js','reason':'Удалены две недостижимые forest-ветки и их неиспользуемые кэши; ранний return для этапа 3 сохранён.'})
    change('js/models/enemy-loader.js',[("moonPresence: {path:'./MOB/optimized/moon_presence_low.glb',height:8.5",'moonPresence: {height:8.5')])
    path=ROOT/'MOB/optimized/moon_presence_low.glb'
    data=path.read_bytes()
    clean.append({'file':str(path.relative_to(ROOT)),'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'reason':'Собственная загрузка недостижима из-за существующего alias paladin. Alias, размеры и анимации активной модели оставлены неизменными.'})
    path.unlink()

    # Состояние перепривязано к профильным файлам без изменения значений.
    change('js/world/dream.js',[("let cancelActiveAttackCharge = null;\n\n",'')])
    p=ROOT/'js/input/bindings.js'
    p.write_text('let cancelActiveAttackCharge = null;\n\n'+p.read_text())
    change('js/rendering/world-visibility.js',[("let worldTutorialTimers=[];\nlet chainTarget=null;\nlet breakableBarriers=[];\n",'')])
    p=ROOT/'js/world/campaign-targets.js'
    p.write_text('let worldTutorialTimers=[];\nlet chainTarget=null;\nlet breakableBarriers=[];\n\n'+p.read_text())
    for name in ['js/entities/health-bars.js','js/ui/world-prompts.js']:
        p=ROOT/name
        text=p.read_text()
        text=re.sub(r'\n/\* =+[\s\S]*?\*/\s*$','\n',text)
        p.write_text(text)

    # Самостоятельный расширяемый модуль «Об игре». Никаких запросов к отсутствующему MP4.
    p=ROOT/'js/ui/settings.js'
    text=p.read_text()
    a=text.index("    c.innerHTML = `",text.index("} else if(tab === 'about')"))
    b=text.index('    `;',a)+len('    `;')
    about=text[a:b]
    about=re.sub(r'        <video[\s\S]*?</video>','        <div id="aboutMedia"></div>',about)
    about=about.replace('c.innerHTML','container.innerHTML')
    about=about.replace('style="color:#8a7858;font-size:11px;margin-top:10px;line-height:1.6"','class="about-controls"')
    about=about.replace('style="color:#ddb858"','class="about-controls-heading"')
    about='''/* Добавляйте поставленные видео в ABOUT_MEDIA. Пустой список не создаёт сетевых запросов. */
const ABOUT_MEDIA=[];
function renderAboutProject(container){
'''+about+'''
  const media=container.querySelector('#aboutMedia');
  ABOUT_MEDIA.forEach(entry=>{
    const video=document.createElement('video');
    video.className='about-showcase';video.controls=true;video.playsInline=true;video.preload='none';
    video.setAttribute('aria-label',entry.label||'Видео об игре');
    video.src=assetUrl(entry.path);
    media.appendChild(video);
  });
}
'''
    (ROOT/'js/ui/about.js').write_text(about)
    text=text[:a]+'    renderAboutProject(c);'+text[b:]
    text=text.replace('class="settings-row" style="border-left-color:#3a5a3a"','class="settings-row settings-tip"')
    text=text.replace('class="sr-label" style="margin-bottom:0"','class="sr-label"')
    text=text.replace('style="color:#8a7858;font-size:11px;line-height:1.5;margin-top:4px"','class="settings-tip-copy"')
    text=text.replace('style="transform:scale(1.4)"','class="settings-checkbox-large"')
    p.write_text(text)

    # Статические/условные цвета меню — CSS-классы; произвольные цвета самоцветов остаются данными.
    change('js/ui/progression-menus.js',[
        ('class="value" style="color:${can?\'#55dd77\':\'#dd5555\'}"','class="value ${can?\'stat-affordable\':\'stat-unaffordable\'}"'),
        ('class="value" style="color:${remain>=0?\'#ddb800\':\'#dd4444\'}"','class="value ${remain>=0?\'stat-remaining\':\'stat-shortfall\'}"'),
        ('class="value" style="color:${damaged?\'#dd6666\':\'#55dd77\'}"','class="value ${damaged?\'stat-damaged\':\'stat-affordable\'}"'),
        ('class="value" style="color:${canRepair?\'#55dd77\':\'#dd5555\'}"','class="value ${canRepair?\'stat-affordable\':\'stat-unaffordable\'}"'),
        ('class="value" style="color:#dd88aa"','class="value stat-shards"'),
        ('style="color:#666"','class="stat-muted"'),
        ('class="value" style="color:#55dd77"','class="value stat-affordable"'),
    ])
    with (ROOT/'css/components.css').open('a') as out:
        out.write('\n.stat-row .stat-affordable{color:#55dd77}\n.stat-row .stat-unaffordable{color:#dd5555}\n.stat-row .stat-remaining{color:#ddb800}\n.stat-row .stat-shortfall{color:#dd4444}\n.stat-row .stat-damaged{color:#dd6666}\n.stat-row .stat-shards{color:#dd88aa}\n.stat-muted{color:#666}\n')

    # Ссылки фикстур меняются статически. Никаких require/VM/тестовых запусков здесь нет.
    change('tests/tutorial.test.js',[("js/tutorial.js","js/ui/tutorial.js")])
    change('tests/weapon-durability.test.js',[
        ("../js/06-ui.js","../js/combat/actions.js"),
        ("filename: 'js/06-ui.js:attack'","filename: 'js/combat/actions.js:attack'"),
        ("fs.readFileSync(path.join(__dirname, '../js/04-world.js'), 'utf8')","fs.readFileSync(path.join(__dirname, '../js/world/campaign-targets.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '../js/world/horizon.js'), 'utf8')"),
    ])
    change('tests/dev-constructor-button.test.js',[
        ("'level.json'","'assets/maps/editor/level.json'"),
        ('js/08-level-sandbox.js','js/dev/level-sandbox.js'),
        ("path.join(projectRoot, 'MAP.html')","path.join(projectRoot, 'tools/level-editor/index.html')"),
        ("const map = fs.readFileSync(path.join(projectRoot, 'tools/level-editor/index.html'), 'utf8');","const map = fs.readFileSync(path.join(projectRoot, 'tools/level-editor/index.html'), 'utf8') + fs.readFileSync(path.join(projectRoot, 'tools/level-editor/editor.js'), 'utf8');"),
        ('assert.match(sandbox, /MAP\\.html\\?embedded=1/);',"assert.match(sandbox, /assetUrl\\(GameAssets\\.editor\\.document\\)/);"),
    ])

    # Разделить редактор на модули, оставив отдельную iframe-среду и прежний порядок.
    p=ROOT/'tools/level-editor/editor.js'
    editor=p.read_text()
    # Замена inline handlers data-атрибутами, без eval/new Function.
    editor=re.sub(r'onclick="selectRoom\([^\n]*?\)"',r'''data-detail-floor="'+esc(f.id)+'" data-detail-room="'+esc(r.id)+'"''',editor)
    editor=re.sub(r'onclick="selectFloor\([^\n]*?\);return false"',r'''data-detail-floor="'+esc(f.id)+'"''',editor)
    editor=editor.replace('onclick="this.parentElement.remove()"','data-validation-close="true"')
    wiring='''document.addEventListener('click',event=>{
  const close=event.target.closest?.('[data-validation-close]');
  if(close){close.parentElement.remove();return;}
  const target=event.target.closest?.('[data-detail-floor]');
  if(!target)return;
  event.preventDefault();
  if(target.dataset.detailRoom)selectRoom(target.dataset.detailFloor,target.dataset.detailRoom);
  else selectFloor(target.dataset.detailFloor);
});
'''
    editor=editor.replace('initializeEmbeddedEditor();\nboot();',wiring+'initializeEmbeddedEditor();\nboot();')
    boundaries=[('', 'data-model'),('/* ================= СОСТОЯНИЕ','state'),('function render(){','render'),('function restoreSelection(){','selection'),('/* ================= ФИЛЬТРЫ','filters'),('function toUser(e){','drag'),('function openDrawer(','drawer'),('function toast(','storage'),('function generateThreeJSData(','game-data'),('function validateMap(','validation'),('function init3DPreview(','preview-3d'),('function copyManusPrompt(','clipboard'),("$('validate-btn').addEventListener",'bootstrap')]
    positions=[]
    for marker,name in boundaries:
        index=editor.index(marker) if marker else 0
        positions.append((index,name))
    assert positions==sorted(positions),positions
    modules=[]
    pieces=[]
    outdir=ROOT/'tools/level-editor/js'
    outdir.mkdir(exist_ok=True)
    for i,(start,name) in enumerate(positions):
        end=positions[i+1][0] if i+1<len(positions) else len(editor)
        piece=editor[start:end]
        target=outdir/(name+'.js')
        target.write_text(piece)
        modules.append(str(target.relative_to(ROOT)))
        pieces.append(piece)
    assert ''.join(pieces)==editor
    manifest_path=ROOT/'tools/runtime-manifest.json'
    manifest=json.loads(manifest_path.read_text())
    manifest['scripts'].insert(manifest['scripts'].index('js/ui/settings.js'),'js/ui/about.js')
    manifest['editor_scripts']=modules
    manifest['outputs']['editor']='tools/level-editor/editor.js'
    manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    (ROOT/'tools/refactor/cleanup.json').write_text(json.dumps({'removed_code_and_assets':clean,'editor_modules':modules,'tests':'Пути обновлены статически; НЕ запускались.'},ensure_ascii=False,indent=2)+'\n')
    print('Cleanup записан; About выделен; модули редактора:',len(modules))


if __name__=='__main__':
    main()
