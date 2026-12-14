function openDrawer(){$('editor').classList.add('open');$('editor').setAttribute('aria-hidden','false');}
function closeDrawer(){$('editor').classList.remove('open');$('editor').setAttribute('aria-hidden','true');}

function field(labelText,node){
  const w=document.createElement('label');w.className='ed-f';
  const s=document.createElement('span');s.textContent=labelText;
  w.appendChild(s);w.appendChild(node);return w;
}
function inputText(value,onInput){
  const i=document.createElement('input');i.type='text';i.value=value==null?'':value;
  i.addEventListener('input',()=>onInput(i.value));return i;
}
function inputArea(value,onInput){
  const t=document.createElement('textarea');t.value=value==null?'':value;
  t.addEventListener('input',()=>onInput(t.value));return t;
}
function inputNumber(value,onInput){
  const i=document.createElement('input');i.type='number';i.step='0.5';i.value=value;
  i.addEventListener('change',()=>{const v=parseFloat(i.value);if(!isNaN(v))onInput(v);});
  return i;
}
function btn(label,cls,onClick){
  const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;
  b.addEventListener('click',onClick);return b;
}

function objectId(room){
  const used=new Set(roomObjects(room).map(o=>o.id));let i=1,id;
  do{id='obj-'+i++;}while(used.has(id));return id;
}
function cloneLevelObject(room,object){
  const copy=normalizeLevelObject(cloneEditorState(object));
  copy.id=objectId(room);
  copy.name=(object.name||'Объект')+' (копия)';
  copy.x=Number(object.x||0)+1;
  copy.z=Number(object.z||0)+1;
  return copy;
}
function cloneRoomForEditor(room,roomSet,c,r){
  const occupied=new Set(roomSet.map(candidate=>candidate.c+','+candidate.r));
  let copyC=c==null?room.c+1:c,copyR=r==null?room.r:r;
  if(c==null&&occupied.has(copyC+','+copyR)){copyC=room.c;copyR=room.r+1;}
  while(occupied.has(copyC+','+copyR)){copyC++;if(copyC>20){copyC=-20;copyR++;}}
  const copy={...cloneEditorState(room),id:newRoomId(),name:room.name+' (копия)',c:copyC,r:copyR};
  copy.cloneOf=room.id;
  copy.objects=roomObjects(room).map((object,index)=>normalizeLevelObject({...cloneEditorState(object),id:copy.id+'-object-'+index}));
  if(copy.grid)copy.grid=copy.grid.map(row=>row.slice());
  if(copy.doors)copy.doors=cloneEditorState(copy.doors);
  if(copy.doorCells)copy.doorCells=cloneEditorState(copy.doorCells);
  copy.objects.forEach(object=>{
    if(object.fromRoomId===room.id)object.fromRoomId=copy.id;
    if(object.toRoomId===room.id)object.toRoomId=copy.id;
  });
  return copy;
}

function allEditorObjectEntries(excludedObject){
  const entries=[];const seen=new Set();
  const addRoom=(room,groupName)=>roomObjects(room).forEach(object=>{
    if(!object.id||object===excludedObject||seen.has(object.id))return;
    seen.add(object.id);entries.push({id:object.id,name:object.name||object.type||object.id,roomName:room.name||room.id,groupName});
  });
  state.floors.forEach(f=>f.rooms.forEach(room=>addRoom(room,f.title||f.id)));
  state.wings.forEach(w=>w.rooms.forEach(room=>addRoom(room,w.title||w.id)));
  return entries.sort((a,b)=>(a.groupName+'/'+a.roomName+'/'+a.name).localeCompare(b.groupName+'/'+b.roomName+'/'+b.name,'ru'));
}
function buildRequirementsEditor(room,object){
  const section=document.createElement('div');section.className='ed-requirements';
  const values=()=>Array.isArray(object.requiresObjectIds)?object.requiresObjectIds:[];
  const input=inputText(values().join(', '),value=>{object.requiresObjectIds=value.split(',').map(id=>id.trim()).filter(Boolean);});
  section.appendChild(field('Требуемые объекты (ID через запятую)',input));
  const anyValues=()=>Array.isArray(object.requiresAnyObjectIds)?object.requiresAnyObjectIds:[];
  const anyInput=inputText(anyValues().join(', '),value=>{object.requiresAnyObjectIds=value.split(',').map(id=>id.trim()).filter(Boolean);});
  section.appendChild(field('Любой из объектов (ID через запятую)',anyInput));
  section.appendChild(field('Сколько альтернатив нужно выполнить',inputNumber(object.requiresAnyCount||1,value=>{object.requiresAnyCount=Math.max(1,Math.floor(value));})));
  const chips=document.createElement('div');chips.className='chips';
  const renderChips=()=>{
    chips.innerHTML='';const current=values();
    if(!current.length){const hint=document.createElement('span');hint.className='ed-hint';hint.textContent='Предыдущих событий нет — объект доступен сразу.';chips.appendChild(hint);return;}
    current.forEach(id=>{const chip=document.createElement('span');chip.className='chip';chip.title=id;const label=document.createElement('b');const entry=allEditorObjectEntries(object).find(item=>item.id===id);label.textContent=entry?entry.name:id;chip.appendChild(label);const remove=document.createElement('i');remove.textContent='×';remove.title='Удалить prerequisite';remove.addEventListener('click',()=>{object.requiresObjectIds=values().filter(value=>value!==id);input.value=object.requiresObjectIds.join(', ');renderChips();renderSelect();});chip.appendChild(remove);chips.appendChild(chip);});
  };
  section.appendChild(chips);
  const select=document.createElement('select');
  const renderSelect=()=>{
    select.innerHTML='';const empty=document.createElement('option');empty.value='';empty.textContent='＋ добавить предыдущее событие…';select.appendChild(empty);
    const current=new Set(values());
    allEditorObjectEntries(object).forEach(entry=>{if(current.has(entry.id))return;const option=document.createElement('option');option.value=entry.id;option.textContent=`${entry.name} · ${entry.roomName} · ${entry.id}`;select.appendChild(option);});
  };
  select.addEventListener('change',()=>{if(!select.value)return;object.requiresObjectIds=[...new Set([...values(),select.value])];input.value=object.requiresObjectIds.join(', ');renderChips();renderSelect();select.value='';});
  section.appendChild(field('Выбрать объект из карты',select));
  const hint=document.createElement('p');hint.className='ed-hint';hint.textContent='Первое поле требует выполнения всех указанных событий. Второе — любого одного из указанных событий. Можно вводить ID вручную для старых или специальных объектов.';section.appendChild(hint);
  renderChips();renderSelect();return section;
}

function buildLevelObjectEditor(room,object){
  const host=document.createElement('div');host.className='ed-object-card';host.dataset.validationObjectId=object.id||'';
  const title=document.createElement('strong');title.textContent=object.name||'Объект';host.appendChild(title);
  const type=document.createElement('select');
  LEVEL_OBJECT_TYPES.forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;type.appendChild(option);});
  type.value=object.type;type.addEventListener('change',()=>{object.type=type.value;});host.appendChild(field('Тип',type));
  host.appendChild(field('Название',inputText(object.name,v=>{object.name=v;title.textContent=v||'Объект';})));
  const pos=document.createElement('div');pos.className='ed-three';
  [['X', 'x'],['Y','y'],['Z','z']].forEach(([label,key])=>pos.appendChild(field(label,inputNumber(object[key],v=>object[key]=v))));
  host.appendChild(field('Положение относительно комнаты',pos));
  host.appendChild(field('Поворот (градусы)',inputNumber(object.rotation,v=>object.rotation=v)));
  const scale=document.createElement('div');scale.className='ed-three';
  [['X','x'],['Y','y'],['Z','z']].forEach(([label,key])=>scale.appendChild(field(label,inputNumber(object.scale[key],v=>object.scale[key]=Math.max(0.05,v)))));
  host.appendChild(field('Масштаб по осям',scale));
  host.appendChild(field('Вариант/модель',inputText(object.variant,v=>object.variant=v)));
  host.appendChild(field('Тип врага (для enemy/boss)',inputText(object.enemyType,v=>object.enemyType=v)));
  host.appendChild(field('Количество',inputNumber(object.amount,v=>object.amount=Math.max(1,Math.floor(v)))));
  if(object.type==='lever'||object.type==='door'){
    host.appendChild(field('ID целевой двери/объекта',inputText(object.targetObjectId||'',v=>object.targetObjectId=v.trim())));
    if(object.type==='lever')host.appendChild(field('Несколько целей (ID через запятую)',inputText((object.targetObjectIds||[]).join(', '),v=>{object.targetObjectIds=v.split(',').map(id=>id.trim()).filter(Boolean);})));
    const linkHint=document.createElement('p');linkHint.className='ed-hint';linkHint.textContent='Необязательно. Рычаг может управлять одной или несколькими обычными дверями, лифтами и locked-shortcut по ID объекта. Для canonical-карты доступны ID canonical-lift, shortcut_f0 и shortcut_f1. Старые карты без этого поля продолжают работать.';host.appendChild(linkHint);
  }
  host.appendChild(buildRequirementsEditor(room,object));
  const locked=document.createElement('label');locked.className='ed-check';const lockedCheckbox=document.createElement('input');lockedCheckbox.type='checkbox';lockedCheckbox.checked=object.locked===true;lockedCheckbox.addEventListener('change',()=>object.locked=lockedCheckbox.checked);locked.append(lockedCheckbox,document.createTextNode(' заперто'));host.appendChild(locked);
  const coll=document.createElement('label');coll.className='ed-check';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=!!object.collidable;checkbox.addEventListener('change',()=>object.collidable=checkbox.checked);coll.append(checkbox,document.createTextNode(' участвует в коллизии'));host.appendChild(coll);
  const clone=btn('⧉ Клонировать объект','',()=>{roomObjects(room).push(cloneLevelObject(room,object));renderObjectEditor();});
  host.appendChild(clone);
  const remove=btn('Удалить объект','danger',()=>{const list=roomObjects(room),index=list.indexOf(object);if(index>=0)list.splice(index,1);renderObjectEditor();});
  host.appendChild(remove);return host;
}

function buildLevelObjectsEditor(room){
  const section=document.createElement('section');section.className='ed-objects';
  const heading=document.createElement('div');heading.className='ed-subtitle';heading.textContent='ОБЪЕКТЫ LEVEL DESIGN';section.appendChild(heading);
  const hint=document.createElement('p');hint.className='ed-hint';hint.textContent='Координаты X/Z — от центра комнаты, Y — от пола. Масштаб можно менять отдельно по трём осям.';section.appendChild(hint);
  const list=document.createElement('div');roomObjects(room).forEach(object=>list.appendChild(buildLevelObjectEditor(room,object)));section.appendChild(list);
  section.appendChild(btn('＋ Клонировать/добавить объект','good',()=>{const objects=roomObjects(room);const object=objects.length?cloneLevelObject(room,objects[objects.length-1]):normalizeLevelObject({id:objectId(room)});objects.push(object);renderObjectEditor();}));
  return section;
}

function buildRoomGeometryEditor(room){
  ensureRoomGeometry(room);
  const sides=[['north','Север'],['east','Восток'],['south','Юг'],['west','Запад']];
  const section=document.createElement('section');section.className='ed-geometry';
  const heading=document.createElement('div');heading.className='ed-subtitle';heading.textContent='ВНУТРЕННЯЯ ГЕОМЕТРИЯ 9×9';section.appendChild(heading);
  const hint=document.createElement('p');hint.className='ed-hint';hint.textContent='Клик по клетке переключает пол/стену. Тёмные клетки — стены, светлые — пол. Зелёная клетка — точный дверной проём. Для канонической карты: 1 клетка = 6 мировых единиц.';section.appendChild(hint);
  const grid=document.createElement('div');grid.className='room-grid';grid.dataset.validationRoomId=room.id;
  room.grid.forEach((row,z)=>row.forEach((cell,x)=>{const button=document.createElement('button');button.type='button';button.dataset.gridX=x;button.dataset.gridZ=z;const door=(room.doorCells&&((z===0&&room.doorCells.north.includes(x))||(z===8&&room.doorCells.south.includes(x))||(x===0&&room.doorCells.west.includes(z))||(x===8&&room.doorCells.east.includes(z))));button.className=(cell?'wall':'floor')+(door?' door-cell':'');button.title=door?`Клетка ${x},${z} · дверной проём`:`Клетка ${x},${z}`;button.addEventListener('click',()=>{room.grid[z][x]=room.grid[z][x]?0:1;if(room.grid[z][x]&&room.doorCells)sides.forEach(([side])=>{const index=(side==='north'||side==='south')?x:z;room.doorCells[side]=room.doorCells[side].filter(value=>value!==index);});renderObjectEditor();});grid.appendChild(button);}));
  section.appendChild(grid);
  const doors=document.createElement('div');doors.className='door-tools';
  sides.forEach(([side,label])=>{const button=document.createElement('button');button.type='button';button.className=room.doors[side]?'door-open':'';button.textContent=(room.doors[side]?'Проём ':'Стена ')+label;button.addEventListener('click',()=>{room.doors[side]=!room.doors[side];if(room.doorCells)room.doorCells[side]=room.doors[side]?[4]:[];renderObjectEditor();});doors.appendChild(button);});
  section.appendChild(doors);
  const exact=document.createElement('div');exact.className='exact-doors';const exactTitle=document.createElement('div');exactTitle.className='ed-hint';exactTitle.textContent='Точные клетки проёма по стороне (0–8):';exact.appendChild(exactTitle);
  sides.forEach(([side,label])=>{const row=document.createElement('div');row.className='exact-door-row';const name=document.createElement('span');name.textContent=label;row.appendChild(name);for(let index=0;index<9;index++){const cell=document.createElement('button');cell.type='button';const has=!!room.doorCells?.[side]?.includes(index);cell.className=has?'door-open':'';cell.textContent=index;cell.title=`${label}, клетка ${index}`;cell.addEventListener('click',()=>{if(!room.doorCells)room.doorCells={north:room.doors.north?[4]:[],east:room.doors.east?[4]:[],south:room.doors.south?[4]:[],west:room.doors.west?[4]:[]};const pos=room.doorCells[side].indexOf(index),x=(side==='north'||side==='south')?index:(side==='west'?0:8),z=(side==='west'||side==='east')?index:(side==='north'?0:8);if(pos>=0){room.doorCells[side].splice(pos,1);room.grid[z][x]=1;}else{room.doorCells[side].push(index);room.grid[z][x]=0;}room.doors[side]=room.doorCells[side].length>0;renderObjectEditor();});row.appendChild(cell);}exact.appendChild(row);});
  section.appendChild(exact);
  section.appendChild(btn('⟲ Сбросить сетку','',()=>{room.grid=defaultRoomGrid();room.doors={north:false,east:false,south:false,west:false};if(room.doorCells)room.doorCells={north:[],east:[],south:[],west:[]};renderObjectEditor();}));
  return section;
}

function renderEditorLists(){
  [['ed-stage-list',state.stageButtons],['ed-kind-list',state.kindButtons]].forEach(pair=>{
    const host=$(pair[0]);host.innerHTML='';
    const arr=pair[1];
    arr.forEach((b,i)=>{
      const row=document.createElement('div');row.className='ed-row';
      const inp=document.createElement('input');inp.type='text';inp.value=b.label;
      inp.addEventListener('input',()=>{
        b.label=inp.value;
        if(arr===state.stageButtons)renderStageButtons();else renderKindButtons();
      });
      const up=btn('▲','',()=>{if(i>0){const t=arr[i-1];arr[i-1]=arr[i];arr[i]=t;renderEditorLists();if(arr===state.stageButtons)renderStageButtons();else renderKindButtons();}});
      const dn=btn('▼','',()=>{if(i<arr.length-1){const t=arr[i+1];arr[i+1]=arr[i];arr[i]=t;renderEditorLists();if(arr===state.stageButtons)renderStageButtons();else renderKindButtons();}});
      up.title='Переместить выше';dn.title='Переместить ниже';
      row.appendChild(inp);row.appendChild(up);row.appendChild(dn);
      host.appendChild(row);
    });
  });
}

function buildFloorEditor(f){
  const host=$('ed-object');host.innerHTML='';
  const t=document.createElement('div');t.className='ed-title';t.textContent=f.title;host.appendChild(t);

  host.appendChild(field('Название этажа',inputText(f.title,v=>{
    f.title=v;t.textContent=v;render();
  })));
  host.appendChild(field('Подпись этапа',inputText(f.stageName,v=>{f.stageName=v;render();})));
  host.appendChild(field('Описание маршрута',inputArea(f.description,v=>{f.description=v;})));

  const stageSel=document.createElement('select');
  [1,2,3,4].forEach(n=>{const o=document.createElement('option');o.value=n;o.textContent='Этап '+n;stageSel.appendChild(o)});
  stageSel.value=f.stage;
  stageSel.addEventListener('change',()=>{f.stage=Number(stageSel.value);render();});
  host.appendChild(field('Этап',stageSel));

  const bts=document.createElement('div');bts.className='ed-btns';
  bts.appendChild(btn('⧉ Клонировать комнату','good',()=>addRoom(f)));
  host.appendChild(bts);

  const info=document.createElement('p');info.className='ed-hint';
  info.textContent='Комнат: '+f.rooms.length+' · связей: '+f.edges.length+'. Кликните по комнате, чтобы изменить её свойства, или перетащите её мышью.';
  host.appendChild(info);
}

function selectedRoomEntries(){
  return multiSelection.map(item=>{
    if(item.type==='room'){
      const floor=state.floors.find(candidate=>candidate.id===item.floorId),room=floor?.rooms.find(candidate=>candidate.id===item.roomId);
      return room?{room,ctx:{type:'floor',floor}}:null;
    }
    const wing=state.wings.find(candidate=>candidate.id===item.wingId),room=wing?.rooms.find(candidate=>candidate.id===item.roomId);
    return room?{room,ctx:{type:'wing',wing}}:null;
  }).filter(Boolean);
}
function buildGroupEditor(){
  const entries=selectedRoomEntries(),host=$('ed-object');host.innerHTML='';
  const title=document.createElement('div');title.className='ed-title';title.textContent='ГРУППА · '+entries.length+' КОМНАТ';host.appendChild(title);
  const hint=document.createElement('p');hint.className='ed-hint';hint.textContent='Изменения ниже применяются ко всем выбранным комнатам. Связи, координаты и объекты сохраняются.';host.appendChild(hint);
  const kindSel=document.createElement('select');const mixed=entries.some(entry=>entry.room.kind!==entries[0]?.room.kind);
  const empty=document.createElement('option');empty.value='';empty.textContent=mixed?'— оставить текущие типы —':'Выбрать тип комнаты…';kindSel.appendChild(empty);
  KINDS.forEach(k=>{const option=document.createElement('option');option.value=k[0];option.textContent=k[1];kindSel.appendChild(option);});
  kindSel.addEventListener('change',()=>{if(!kindSel.value)return;entries.forEach(entry=>entry.room.kind=kindSel.value);render();buildGroupEditor();});
  host.appendChild(field('Общий тип комнат',kindSel));
  const sides=[['north','Север'],['east','Восток'],['south','Юг'],['west','Запад']];
  const doors=document.createElement('div');doors.className='ed-btns';
  sides.forEach(([side,label])=>{doors.appendChild(btn('Открыть '+label,'',()=>{entries.forEach(entry=>{ensureRoomGeometry(entry.room);entry.room.doors[side]=true;entry.room.doorCells[side]=[4];});render();toast('Проём применён к группе');}));doors.appendChild(btn('Закрыть '+label,'',()=>{entries.forEach(entry=>{ensureRoomGeometry(entry.room);entry.room.doors[side]=false;entry.room.doorCells[side]=[];});render();toast('Стена применена к группе');}));});
  host.appendChild(field('Массовая настройка проёмов',doors));
  const objects=entries.flatMap(entry=>roomObjects(entry.room));
  const objectActions=document.createElement('div');objectActions.className='ed-btns';
  const applyObjects=(change,message)=>{objects.forEach(change);render();buildGroupEditor();toast(message+' · объектов: '+objects.length);};
  objectActions.appendChild(btn('Включить все объекты','',()=>applyObjects(object=>{object.enabled=true;},'Объекты включены')));
  objectActions.appendChild(btn('Выключить все объекты','',()=>applyObjects(object=>{object.enabled=false;},'Объекты выключены')));
  objectActions.appendChild(btn('Включить коллизию','',()=>applyObjects(object=>{object.collidable=true;},'Коллизия включена')));
  objectActions.appendChild(btn('Выключить коллизию','',()=>applyObjects(object=>{object.collidable=false;},'Коллизия выключена')));
  host.appendChild(field('Массовые операции над объектами ('+objects.length+')',objectActions));
  let scaleFactor=1;
  const scaleActions=document.createElement('div');scaleActions.className='ed-two';
  scaleActions.appendChild(field('Множитель масштаба',inputNumber(1,value=>{scaleFactor=Math.max(0.05,value);})));
  scaleActions.appendChild(btn('Применить масштаб','good',()=>applyObjects(object=>{object.scale=object.scale||{x:1,y:1,z:1};object.scale.x=Math.max(0.05,object.scale.x*scaleFactor);object.scale.y=Math.max(0.05,object.scale.y*scaleFactor);object.scale.z=Math.max(0.05,object.scale.z*scaleFactor);},'Масштаб применён')));
  host.appendChild(scaleActions);
  const info=document.createElement('p');info.className='ed-hint';info.textContent='Для выбора: удерживайте Shift и нажимайте комнаты. Перетаскивание любой выбранной комнаты перемещает всю группу.';host.appendChild(info);
}

function buildRoomEditor(room,ctx){
  const host=$('ed-object');host.innerHTML='';
  const t=document.createElement('div');t.className='ed-title';t.textContent=room.name||'Комната';host.appendChild(t);

  host.appendChild(field('Название',inputText(room.name,v=>{room.name=v;t.textContent=v||'Комната';render();})));
  host.appendChild(field('⚔ Враги',inputArea(room.enemies,v=>{room.enemies=v;})));
  host.appendChild(field('◆ Предметы',inputArea(room.items,v=>{room.items=v;})));

  const kindSel=document.createElement('select');
  KINDS.forEach(k=>{const o=document.createElement('option');o.value=k[0];o.textContent=k[1];kindSel.appendChild(o)});
  kindSel.value=room.kind||'room';
  kindSel.addEventListener('change',()=>{room.kind=kindSel.value;if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);});
  host.appendChild(field('Тип комнаты',kindSel));

  host.appendChild(buildRoomGeometryEditor(room));
  host.appendChild(buildLevelObjectsEditor(room));

  const posWrap=document.createElement('div');posWrap.className='ed-two';
  posWrap.appendChild(field('Колонка (c)',inputNumber(room.c,v=>{room.c=v;if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);})));
  posWrap.appendChild(field('Ряд (r)',inputNumber(room.r,v=>{room.r=v;if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);})));
  host.appendChild(posWrap);

  if(ctx.type==='floor'){
    const fs=document.createElement('select');
    state.floors.forEach(f=>{const o=document.createElement('option');o.value=f.id;o.textContent=f.title;fs.appendChild(o)});
    fs.value=ctx.floor.id;
    fs.addEventListener('change',()=>{
      const from=ctx.floor;
      const to=state.floors.filter(x=>x.id===fs.value)[0];
      if(!to||to===from)return;
      from.rooms=from.rooms.filter(x=>x!==room);
      from.edges=from.edges.filter(e=>e[0]!==room.id&&e[1]!==room.id);
      to.rooms.push(room);
      selectRoom(to.id,room.id);
      toast('Комната перенесена на «'+to.title+'»');
    });
    host.appendChild(field('Этаж размещения',fs));
  }

  /* связи */
  const list=ctx.type==='floor'?ctx.floor.edges:ctx.wing.edges;
  const roomSet=ctx.type==='floor'?ctx.floor.rooms:ctx.wing.rooms;
  const h=document.createElement('div');h.className='ed-f';const sp=document.createElement('span');sp.textContent='Связи';h.appendChild(sp);
  const chips=document.createElement('div');chips.className='chips';
  const mine=list.filter(e=>e[0]===room.id||e[1]===room.id);
  if(!mine.length){const e=document.createElement('span');e.className='ed-hint';e.textContent='Связей нет';chips.appendChild(e);}
  mine.forEach(e=>{
    const otherId=e[0]===room.id?e[1]:e[0];
    const other=roomSet.filter(x=>x.id===otherId)[0];
    const chip=document.createElement('span');chip.className='chip';
    const b=document.createElement('b');b.textContent=other?other.name:'?';chip.appendChild(b);
    const x=document.createElement('i');x.textContent='×';x.title='Удалить связь';
    x.addEventListener('click',()=>{
      const idx=list.indexOf(e);if(idx>=0)list.splice(idx,1);
      if(ctx.type==='wing'){const si=ctx.wing.shortcuts.indexOf(e);if(si>=0)ctx.wing.shortcuts.splice(si,1);}
      if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);
    });
    chip.appendChild(x);chips.appendChild(chip);
  });
  h.appendChild(chips);
  host.appendChild(h);

  const addSel=document.createElement('select');
  const empty=document.createElement('option');empty.value='';empty.textContent='＋ добавить связь…';addSel.appendChild(empty);
  roomSet.forEach(o=>{
    if(o.id===room.id)return;
    const connected=list.some(e=>(e[0]===room.id&&e[1]===o.id)||(e[1]===room.id&&e[0]===o.id));
    if(connected)return;
    const op=document.createElement('option');op.value=o.id;op.textContent=o.name;addSel.appendChild(op);
  });
  addSel.addEventListener('change',()=>{
    if(!addSel.value)return;
    list.push([room.id,addSel.value]);
    if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);
  });
  host.appendChild(addSel);

  const bts=document.createElement('div');bts.className='ed-btns';
  bts.appendChild(btn('⧉ Клонировать комнату целиком','',()=>{
    const copy=cloneRoomForEditor(room,roomSet);
    roomSet.push(copy);
    list.push([room.id,copy.id]);
    if(ctx.type==='floor')selectRoom(ctx.floor.id,copy.id);else selectWingRoom(ctx.wing.id,copy.id);
  }));
  bts.appendChild(btn('🗑 Удалить комнату','danger',()=>{
    if(!confirm('Удалить комнату «'+room.name+'»?'))return;
    const i=roomSet.indexOf(room);if(i>=0)roomSet.splice(i,1);
    for(let k=list.length-1;k>=0;k--){if(list[k][0]===room.id||list[k][1]===room.id)list.splice(k,1);}
    if(ctx.type==='wing'){for(let k=ctx.wing.shortcuts.length-1;k>=0;k--){const s=ctx.wing.shortcuts[k];if(s[0]===room.id||s[1]===room.id)ctx.wing.shortcuts.splice(k,1);}}
    if(ctx.type==='floor')selectFloor(ctx.floor.id);else selectFloor((state.floors.filter(f=>f.stage===ctx.wing.stage)[0]||state.floors[0]).id);
    toast('Комната удалена');
  }));
  host.appendChild(bts);
}

function renderObjectEditor(){
  if(!selection){$('ed-object').innerHTML='<p class="ed-hint">Кликните по комнате или этажу на схеме.</p>';return;}
  if(multiSelection.length>1){buildGroupEditor();return;}
  if(selection.type==='floor'){
    const f=state.floors.filter(x=>x.id===selection.floorId)[0];if(f)buildFloorEditor(f);
  }else if(selection.type==='room'){
    const f=state.floors.filter(x=>x.id===selection.floorId)[0];if(!f)return;
    const r=f.rooms.filter(x=>x.id===selection.roomId)[0];if(r)buildRoomEditor(r,{type:'floor',floor:f});
  }else if(selection.type==='wing-room'){
    const w=state.wings.filter(x=>x.id===selection.wingId)[0];if(!w)return;
    const r=w.rooms.filter(x=>x.id===selection.roomId)[0];if(r)buildRoomEditor(r,{type:'wing',wing:w});
  }
}

function addRoom(f){
  const used={};f.rooms.forEach(r=>{used[r.c+','+r.r]=true});
  let c=0,r=3;
  outer:for(let rr=0;rr<6;rr++){for(let cc=0;cc<6;cc++){if(!used[cc+','+rr]){c=cc;r=rr;break outer;}}}
  const source=f.rooms[0];
  const room=source?cloneRoomForEditor(source,f.rooms,c,r):{id:newRoomId(),name:'Новая комната',c:c,r:r,kind:'room',enemies:'—',items:'—'};
  f.rooms.push(room);
  if(source)f.edges.push([source.id,room.id]);
  selectRoom(f.id,room.id);
  toast(source?'Комната клонирована на «'+f.title+'»':'Создана новая пустая комната на «'+f.title+'»');
}

/* ================= СОХРАНЕНИЕ ================= */
