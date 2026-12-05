#!/usr/bin/env python3
"""Только статическая ревизия: parsing, hashes, paths, git-show.

НЕ импортирует исходники игры/генераторов, НЕ выполняет JS, тесты, браузер,
геймплей, Git write или сетевые запросы. node используется только с --check.
"""
from __future__ import annotations

import ast
from concurrent.futures import ThreadPoolExecutor
import difflib
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import struct
import subprocess
from urllib.parse import unquote, urlsplit

import tinycss2

ROOT=Path(__file__).resolve().parents[2]
MEMORY=ROOT/'tools/refactor'
SKIP={'.git','__pycache__','node_modules','.cache'}
ERRORS=[]
REPORT={'method':'Статическая ревизия без исполнения JS, игры, браузера и автотестов.',
        'not_performed':['автотесты','браузер','геймплей','проигрывание анимаций','FPS/утечки в runtime','коммит','push','деплой']}


def relative(path):
    return path.relative_to(ROOT).as_posix()


def require(condition,message):
    if not condition:ERRORS.append(message)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def git_text(path):
    return subprocess.check_output(['git','show',REPORT['base']+':'+path],cwd=ROOT).decode('utf-8')


class HTMLLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links=[]
        self.inline=[]
        self.script_depth=False
        self.external_scripts=[]
    def handle_starttag(self,tag,attrs):
        values=dict(attrs)
        for key,value in attrs:
            if key=='style' or key.startswith('on'):self.inline.append((tag,key))
            if key in {'src','href','poster'} and value:self.links.append((tag,key,value))
        if tag=='script':
            self.script_depth=not values.get('src')
            if values.get('src','').startswith('https://'):self.external_scripts.append(values['src'])
        if tag=='style':self.inline.append(('style','block'))
    def handle_data(self,data):
        if self.script_depth and data.strip():self.inline.append(('script','inline-code'))
    def handle_endtag(self,tag):
        if tag=='script':self.script_depth=False


def local_link(source,value):
    parsed=urlsplit(value)
    if parsed.scheme or parsed.netloc or not parsed.path:return None
    target=(source.parent/unquote(parsed.path)).resolve()
    require(target.is_relative_to(ROOT),'Ссылка вышла из проекта: '+relative(source)+' → '+value)
    require(target.exists(),'Нет локального файла: '+relative(source)+' → '+value)
    return relative(target) if target.is_relative_to(ROOT) else str(target)


def css_errors(nodes):
    for node in nodes:
        if getattr(node,'type',None)=='error':
            yield str(node)
        for name in ('content','arguments','value','prelude'):
            value=getattr(node,name,None)
            if isinstance(value,list):yield from css_errors(value)


def css_rules(nodes):
    yield from css_errors(nodes)
    for node in nodes:
        if getattr(node,'type',None)=='qualified-rule':
            yield from css_errors(tinycss2.parse_declaration_list(node.content,skip_comments=True,skip_whitespace=True))
        elif getattr(node,'type',None)=='at-rule' and node.content:
            if node.lower_at_keyword in {'media','supports','layer','container','keyframes','-webkit-keyframes'}:
                yield from css_rules(tinycss2.parse_rule_list(node.content,skip_comments=True,skip_whitespace=True))
            else:
                yield from css_errors(tinycss2.parse_declaration_list(node.content,skip_comments=True,skip_whitespace=True))


def check_js(path):
    result=subprocess.run(['node','--check',str(path)],capture_output=True,text=True,cwd=ROOT)
    return relative(path),result.returncode,result.stderr


def read_glb(path):
    data=path.read_bytes()
    magic,version,length=struct.unpack_from('<4sII',data)
    require(magic==b'glTF' and version==2 and length==len(data),'Неверный GLB header: '+relative(path))
    offset=12
    while offset<len(data):
        size,kind=struct.unpack_from('<II',data,offset)
        offset+=8
        if kind==0x4e4f534a:return json.loads(data[offset:offset+size].decode().rstrip(' \x00'))
        offset+=size
    raise ValueError('Нет JSON chunk: '+str(path))


def main():
    migration=json.loads((MEMORY/'migration.json').read_text())
    cleanup=json.loads((MEMORY/'cleanup.json').read_text())
    config=json.loads((ROOT/'tools/runtime-manifest.json').read_text())
    REPORT['base']=migration['base']
    REPORT['version']=config['version']
    REPORT['head']=subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
    REPORT['origin_main']=subprocess.check_output(['git','rev-parse','origin/main'],cwd=ROOT,text=True).strip()
    base_ancestor=subprocess.run(['git','merge-base','--is-ancestor',REPORT['base'],'HEAD'],cwd=ROOT)
    require(base_ancestor.returncode==0,'HEAD не является продолжением исходной базы')
    require(not subprocess.check_output(['git','diff','--cached','--name-only'],cwd=ROOT),'Индекс Git не пуст')
    files=sorted(p for p in ROOT.rglob('*') if p.is_file() and not SKIP.intersection(p.relative_to(ROOT).parts))
    js=[p for p in files if p.suffix=='.js']
    print('Разбор JS (--check), без исполнения:',len(js),flush=True)
    with ThreadPoolExecutor(max_workers=6) as pool:
        for name,code,error in pool.map(check_js,js):
            require(code==0,'Синтаксис JS '+name+': '+error)
    python_files=[p for p in files if p.suffix=='.py']
    for p in python_files:
        try:ast.parse(p.read_text(encoding='utf-8-sig'),filename=str(p))
        except SyntaxError as error:ERRORS.append('Python '+relative(p)+': '+str(error))
    json_files=[p for p in files if p.suffix=='.json']
    for p in json_files:
        try:json.loads(p.read_text(encoding='utf-8-sig'))
        except ValueError as error:ERRORS.append('JSON '+relative(p)+': '+str(error))
    css_files=[p for p in files if p.suffix=='.css']
    css_links=[]
    for p in css_files:
        text=p.read_text()
        for error in css_rules(tinycss2.parse_stylesheet(text,skip_comments=True,skip_whitespace=True)):
            ERRORS.append('CSS '+relative(p)+': '+error)
        for match in re.finditer(r'''url\(\s*["']?([^\)"']+)["']?\s*\)''',text):
            target=local_link(p,match.group(1).strip())
            if target:css_links.append({'source':relative(p),'url':match.group(1),'target':target})
    shell_files=[p for p in files if p.suffix=='.sh']
    for p in shell_files:
        result=subprocess.run(['bash','-n',str(p)],capture_output=True,text=True)
        require(result.returncode==0,'Shell '+relative(p)+': '+result.stderr)
    REPORT['syntax']={'javascript':len(js),'python_ast':len(python_files),'json':len(json_files),'css':len(css_files),'shell_n':len(shell_files),'game_executed':False}
    REPORT['css_links']=css_links
    html_links=[]
    for p in [ROOT/'index.html',ROOT/'tools/level-editor/index.html']:
        parser=HTMLLinks();parser.feed(p.read_text())
        require(not parser.inline,'Встроенный код/стили в HTML '+relative(p)+': '+repr(parser.inline))
        for tag,attribute,url in parser.links:
            target=local_link(p,url)
            html_links.append({'source':relative(p),'tag':tag,'attribute':attribute,'url':url,'target':target})
        if p.name=='index.html' and p.parent==ROOT:
            baseline_parser=HTMLLinks();baseline_parser.feed(git_text('index.html'))
            require(parser.external_scripts==baseline_parser.external_scripts,'Изменились CDN-зависимости или их порядок')
            REPORT['external_script_order_preserved']=True
            REPORT['cdn_scripts']=parser.external_scripts
    REPORT['html_links']=html_links
    REPORT['root_files']=[p.name for p in ROOT.iterdir() if p.is_file()]
    allowed_root={'index.html','SESSION_HANDOFF.md','.nojekyll'}
    require('index.html' in REPORT['root_files'] and set(REPORT['root_files'])<=allowed_root,'В корне остались лишние файлы')
    for group in ('scripts','styles','editor_scripts'):
        require(len(config[group])==len(set(config[group])),'Дубль модуля: '+group)
        for name in config[group]:require((ROOT/name).is_file(),'Нет модуля: '+name)
    REPORT['manifest_counts']={group:len(config[group]) for group in ('scripts','styles','editor_scripts')}
    build=json.loads((MEMORY/'build-record.json').read_text())
    require(build['version']==config['version'],'Версия сборки устарела')
    for name,digest in {**build['source_sha256'],**build['output_sha256']}.items():
        require(sha(ROOT/name)==digest,'Сборка не соответствует исходнику: '+name)
    REPORT['build_sha256']=build['output_sha256']
    asset_text=(ROOT/'js/core/asset-paths.js').read_text()
    asset_paths=re.findall(r"'((?:MOB|assets|tools)/[^']+)'",asset_text)
    for name in asset_paths:require((ROOT/name).exists(),'Нет ресурса GameAssets: '+name)
    chapel_text=(ROOT/'js/world/chapel.js').read_text()
    chapel=[m.group(1) for m in re.finditer(r"load\('([^']+\.(?:webp|png))'",chapel_text)]
    for name in chapel:require((ROOT/'assets/chapel'/name).is_file(),'Нет текстуры часовни: '+name)
    preview=ROOT/'tools/level-editor/generated-preview.js'
    preview_paths=re.findall(r"file:'([^']+)'",preview.read_text())
    for name in preview_paths:local_link(preview,name)
    REPORT['explicit_assets']={'catalog':asset_paths,'chapel_dynamic':chapel,'editor_presets':preview_paths,
        'optional_sfx':'SFX_FILES={} — запросов сэмплов нет; будущие файлы размещать в assets/audio/sfx/.'}
    baseline={row['path']:row for row in json.loads((MEMORY/'baseline-inventory.json').read_text())['files']}
    deleted=migration['deleted']+[row for row in cleanup['removed_code_and_assets'] if row['file'].endswith('.glb')]
    deleted={row.get('path',row.get('file')):row for row in deleted}
    REPORT['deleted_assets']={'count':len(deleted),'bytes':sum(row['bytes'] for row in deleted.values()),'files':list(deleted)}
    moves={old:new for old,new in migration['moves'].items() if ' + ' not in new}
    def moved(old):
        if old in moves:return moves[old]
        for source,target in moves.items():
            if old.startswith(source+'/'):return target+old[len(source):]
        return old
    preserved=[]
    for old,row in baseline.items():
        if Path(old).suffix.lower() not in {'.glb','.blend','.mp3','.png','.webp','.jpeg','.jpg'}:continue
        if old in deleted:
            require(not (ROOT/old).exists(),'Удалённый ресурс остался: '+old)
            continue
        new=moved(old);path=ROOT/new
        require(path.is_file(),'Потерян исходный ресурс: '+old)
        if path.is_file():
            equal=sha(path)==row['sha256']
            require(equal,'Изменены байты ресурса: '+old+' → '+new)
            preserved.append({'source':old,'current':new,'sha256_equal':equal,'bytes':row['bytes']})
    REPORT['preserved_binary_resources']=preserved
    glbs=[]
    for p in [p for p in files if p.suffix=='.glb']:
        model=read_glb(p);external=[]
        for item in model.get('buffers',[])+model.get('images',[]):
            uri=item.get('uri')
            if uri and not uri.startswith('data:'):
                external.append(uri);local_link(p,uri)
        glbs.append({'path':relative(p),'animations':[a.get('name','') for a in model.get('animations',[])],
                     'skins':len(model.get('skins',[])),'external_uris':external})
    REPORT['glb_structure']=glbs
    tree=ast.parse((MEMORY/'restructure.py').read_text())
    groups=next(ast.literal_eval(n.value) for n in tree.body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='GROUPS' for t in n.targets))
    protected={'core/save-system','combat/actions','combat/targeting','input/controls','world/stairs','world/floor-collision',
        'world/location-loader','gameplay/loop','models/hunter-rig','models/hunter-animation','models/enemy-animation',
        'models/procedural-skeleton','world/spawn-placement','entities/enemies','gameplay/enemy-ai','world/physics','core/start-game',
        'world/routes/cathedral-exterior','world/materials/surfaces'}
    unchanged=[];changed=[];diffs=[];protected_equal=[]
    for old,entries in groups.items():
        lines=git_text(old).splitlines(keepends=True)
        for i,(start,name) in enumerate(entries):
            end=entries[i+1][0]-1 if i+1<len(entries) else len(lines)
            before=''.join(lines[start-1:end]);after=(ROOT/('js/'+name+'.js')).read_text()
            equal=before==after
            (unchanged if equal else changed).append('js/'+name+'.js')
            if not equal:
                diffs.append(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile=old+':'+str(start),tofile='js/'+name+'.js',n=2)))
            if name in protected:
                protected_equal.append(equal)
                require(equal,'Изменён защищённый блок: '+name)
    (MEMORY/'source-changes.diff').write_text('\n'.join(diffs))
    REPORT['protected_source_modules']={'count':len(protected),'byte_equal':all(protected_equal),'files':['js/'+name+'.js' for name in sorted(protected)]}
    REPORT['source_comparison']={'identical_modules':unchanged,'changed_modules':changed}
    old_tutorial=git_text('js/tutorial.js')
    old_tutorial=re.sub(r"    const style=document.createElement\('style'\);\n    style.textContent=`[\s\S]*?`;\n    document.head.appendChild\(style\);\n",'',old_tutorial,count=1)
    old_tutorial=re.sub(r'    status.style.cssText="[^"]+";\n','',old_tutorial,count=1)
    tutorial_equal=old_tutorial==(ROOT/'js/ui/tutorial.js').read_text()
    require(tutorial_equal,'Логика туториала изменена сверх извлечения CSS')
    REPORT['tutorial_same_after_css_extraction']=tutorial_equal
    js_layout=(ROOT/'js/data/dungeon-layout.js').read_text().strip()
    canonical_json=json.loads((ROOT/'assets/levels/spider-castle/generated/dungeon-layout.json').read_text())
    same_layout=json.loads(js_layout.split('=',1)[1].rstrip(';\n'))==canonical_json
    require(same_layout,'Канонические JS/JSON карты разошлись')
    REPORT['canonical_js_json_equal']=same_layout
    result=subprocess.run(['git','diff','--check'],capture_output=True,text=True,cwd=ROOT)
    require(result.returncode==0,'git diff --check: '+result.stdout+result.stderr)
    REPORT['git_diff_check']=result.returncode==0
    REPORT['errors']=ERRORS
    REPORT['passed']=not ERRORS
    (MEMORY/'static-review.json').write_text(json.dumps(REPORT,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'passed':not ERRORS,'syntax':REPORT['syntax'],'deleted':REPORT['deleted_assets'],
        'protected_modules':len(protected),'preserved_binary_resources':len(preserved),'glb_files':len(glbs),'errors':ERRORS},ensure_ascii=False,indent=2))
    raise SystemExit(1 if ERRORS else 0)


if __name__=='__main__':
    main()
