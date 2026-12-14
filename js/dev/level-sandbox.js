/* ========================================================================
   DEV MAP SANDBOX — отдельный адаптер MAP.html -> игровая сцена.
   Не изменяет сюжетный формат/прогресс; вход доступен из меню настроек.
   ======================================================================== */
(function(){
  const EDITOR_KEY='bb-map-editor-v1';
  const EDITOR_SLOT_KEY_PREFIX='bb-map-editor-slot-v1-P';
  const DEV_PROGRESS_KEY='bb-dev-room-progress-v1';
  const DEV_PASSWORD_SALT='211703a384db442cc3ae07e513dd683f';
  const DEV_PASSWORD_HASH='eee1efed0f8fdf2dc32c6ae5c80754fc115150d32de836889e11535d10a13ac2';
  const DEV_PASSWORD_ITERATIONS=150000,DEV_MAX_PASSWORD_ATTEMPTS=3;
  const ROOM_SIZE=18, ROOM_STEP=26, WALL_HEIGHT=6.8, WALL_THICKNESS=0.72, DOOR_WIDTH=5.4;
  const CANONICAL_ROOM_SIZE=54, CANONICAL_DOOR_WIDTH=6;
  const DEV_MAX_ACTIVE_ENEMIES=24;
  const LEVEL_Y=[0,17,34,51,68];
  const VALID_KINDS=new Set(['room','start','lantern','lift','rope','boss','secret','secret-dead','dead','shortcut']);
  const FLOOR_INDEX={base:0,f1:1,f2:2,f3:3,f4:4};
  const GROUPS=[
    {location:0,name:'Локация 1',floorIds:['base','f1']},
    {location:1,name:'Локация 2',floorIds:['f2'],wingIds:['wing2']},
    {location:2,name:'Локация 3',floorIds:['f3'],wingIds:['wing3']},
    {location:3,name:'Локация 4',floorIds:['f4'],wingIds:['wing4a','wing4b']}
  ];
  let toolsEnabled=false,devAuthenticatedThisPage=false,devPasswordAttempts=0,devPasswordLocked=false,devPasswordVerificationPending=false;
  let editorData=null,gameData=null,sourceLabel='',statusMessage='Карта не загружена.',applyInProgress=false,selectedEditorSlot=1;
  let mapRuntime=null,snapshot=null,unlockedFloor=1,lastSpawnCheck=0;
  let devEventReportRevision=0,devEventReportCache={runtime:null,revision:-1,text:''};
  function invalidateDevEventReport(){devEventReportRevision++;}
  let devMaterials=new Map(),devSharedBoxGeometry=null,devSharedFloorGeometry=null;
  window.devSandboxActive=false;
  window.devSandboxToolsEnabled=toolsEnabled;

  function cloneJSON(value){return JSON.parse(JSON.stringify(value));}
  function devMapSignature(data){
    const rooms=(data.rooms||[]).map(room=>[room.id,room.kind,room.areaId,room.enemies,room.items]).sort((a,b)=>a[0].localeCompare(b[0]));
    const links=(data.connections||[]).map(edge=>[edge.from,edge.to,edge.type,!!edge.oneWay]).sort((a,b)=>(a[0]+'\u0000'+a[1]).localeCompare(b[0]+'\u0000'+b[1]));
    const text=JSON.stringify({rooms,links});let hash=2166136261;
    for(let i=0;i<text.length;i++){hash^=text.charCodeAt(i);hash=Math.imul(hash,16777619);}
    return (hash>>>0).toString(16);
  }
  function readDevProgress(signature){
    try{
      const raw=localStorage.getItem(DEV_PROGRESS_KEY);if(!raw)return {};
      const saved=JSON.parse(raw);return saved&&saved.version===1&&saved.signature===signature&&plainObject(saved.rooms)?saved.rooms:{};
    }catch(error){console.warn('[BB dev map] Не удалось прочитать прогресс комнат:',error);return {};}
  }
  function saveDevProgress(){
    if(!window.devSandboxActive||!mapRuntime?.loaded)return;
    const rooms={};mapRuntime.nodes.forEach(room=>{if(room.encounter?.cleared)rooms[room.id]={cleared:true};});
    try{localStorage.setItem(DEV_PROGRESS_KEY,JSON.stringify({version:1,signature:mapRuntime.signature,rooms,savedAt:Date.now()}));}
    catch(error){console.warn('[BB dev map] Не удалось сохранить прогресс комнат:',error);}
  }
  function clearDevRoomProgress(){
    try{
      localStorage.removeItem(DEV_PROGRESS_KEY);
      statusMessage='Прогресс зачистки комнат удалён. Нажмите «Применить», чтобы начать встречи заново.';
      if(typeof notify==='function')notify('ПРОГРЕСС ЗАЧИСТКИ КОМНАТ СБРОШЕН');
      const status=$('devMapStatus');if(status)status.textContent=statusMessage+(sourceLabel?' Источник: '+sourceLabel+'.':'');
      return true;
    }catch(error){
      statusMessage='Не удалось удалить прогресс комнат: '+error.message;
      const status=$('devMapStatus');if(status)status.textContent=statusMessage;
      return false;
    }
  }
  function resetDevEventProgress(){
    if(!window.devSandboxActive||!mapRuntime?.loaded||!gameData){
      statusMessage='Сначала запустите редакторскую карту в dev-режиме.';
      const status=$('devMapStatus');if(status)status.textContent=statusMessage;
      return false;
    }
    try{
      localStorage.removeItem(DEV_PROGRESS_KEY);
      buildLevelFromJSON(gameData);
      statusMessage='События dev-карты сброшены: рычаги, двери, лифты, shortcut и prerequisites готовы к повторной проверке.';
      const status=$('devMapStatus');if(status)status.textContent=statusMessage+(sourceLabel?' Источник: '+sourceLabel+'.':'');
      if(typeof notify==='function')notify('СОБЫТИЯ DEV СБРОШЕНЫ · КАРТА ПЕРЕЗАПУЩЕНА');
      return true;
    }catch(error){
      statusMessage='Не удалось сбросить события dev-карты: '+error.message;
      const status=$('devMapStatus');if(status)status.textContent=statusMessage;
      return false;
    }
  }
  function plainObject(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
  function validateEditorMap(input){
    if(!plainObject(input)||input.version!==1||!Array.isArray(input.floors)||!Array.isArray(input.wings))throw new Error('Ожидается JSON редактора MAP версии 1 с массивами floors и wings.');
    if(input.floors.length>12||input.wings.length>12)throw new Error('Слишком много этажей или внешних крыльев.');
    const ids=new Set();let total=0;
    const groups=[...input.floors,...input.wings];
    groups.forEach(group=>{
      if(!plainObject(group)||typeof group.id!=='string'||!group.id||!Array.isArray(group.rooms)||!Array.isArray(group.edges))throw new Error('У этажа/крыла отсутствуют id, rooms или edges.');
      if(group.rooms.length>80)throw new Error('В одной области больше 80 комнат.');
      const local=new Set();
      group.rooms.forEach(room=>{
        total++;
        if(!plainObject(room)||typeof room.id!=='string'||!room.id||typeof room.name!=='string')throw new Error('Некорректное описание комнаты.');
        if(ids.has(room.id)||local.has(room.id))throw new Error('Повторяется ID комнаты: '+room.id);
        if(!Number.isFinite(room.c)||!Number.isFinite(room.r)||Math.abs(room.c)>20||Math.abs(room.r)>20)throw new Error('Координаты c/r должны быть числами в диапазоне −20…20.');
        if(!VALID_KINDS.has(room.kind||'room'))throw new Error('Неизвестный тип комнаты: '+String(room.kind));
        if(String(room.name).length>80||String(room.enemies||'').length>240||String(room.items||'').length>240)throw new Error('Слишком длинное текстовое поле комнаты.');
        if(room.objects!==undefined){
          if(!Array.isArray(room.objects)||room.objects.length>128)throw new Error('В комнате должно быть от 0 до 128 объектов.');
          room.objects.forEach(object=>{
            if(!plainObject(object)||typeof object.type!=='string'||object.type.length>40)throw new Error('Некорректный объект level design.');
            for(const key of ['x','y','z','rotation'])if(object[key]!==undefined&&(!Number.isFinite(object[key])||Math.abs(object[key])>500))throw new Error('Координата объекта вне диапазона.');
            for(const key of ['targetObjectIds','requiresObjectIds','requiresAnyObjectIds'])if(object[key]!==undefined&&(!Array.isArray(object[key])||object[key].length>16||object[key].some(value=>typeof value!=='string')))throw new Error('Список связей объекта имеет неверный формат.');
            if(object.requiresAnyCount!==undefined&&(!Number.isInteger(Number(object.requiresAnyCount))||Number(object.requiresAnyCount)<1||Number(object.requiresAnyCount)>16||(!Array.isArray(object.requiresAnyObjectIds)||Number(object.requiresAnyCount)>object.requiresAnyObjectIds.length)))throw new Error('Количество альтернативных prerequisites имеет неверный формат.');
            const scale=object.scale||{};
            for(const key of ['x','y','z'])if(scale[key]!==undefined&&(!Number.isFinite(scale[key])||scale[key]<=0||scale[key]>20))throw new Error('Масштаб объекта должен быть в диапазоне 0.05…20.');
          });
        }
        if(room.grid!==undefined){
          if(!Array.isArray(room.grid)||room.grid.length!==9||room.grid.some(row=>!Array.isArray(row)||row.length!==9||row.some(cell=>cell!==0&&cell!==1)))throw new Error('Сетка комнаты должна быть массивом 9×9 из нулей и единиц.');
          if(room.doors!==undefined&&(!plainObject(room.doors)||['north','east','south','west'].some(side=>room.doors[side]!==undefined&&typeof room.doors[side]!=='boolean')))throw new Error('Проёмы комнаты имеют неверный формат.');
          if(room.doorCells!==undefined&&(!plainObject(room.doorCells)||['north','east','south','west'].some(side=>room.doorCells[side]!==undefined&&(!Array.isArray(room.doorCells[side])||room.doorCells[side].some(index=>!Number.isInteger(index)||index<0||index>8)))))throw new Error('Точные клетки дверных проёмов имеют неверный формат.');
        }
        ids.add(room.id);local.add(room.id);
      });
      if(group.edges.length>400)throw new Error('Слишком много связей в области.');
      group.edges.forEach(edge=>{if(!Array.isArray(edge)||edge.length!==2||!local.has(edge[0])||!local.has(edge[1])||edge[0]===edge[1])throw new Error('Связь ссылается на отсутствующую комнату.');});
      if(group.shortcuts!==undefined){
        if(!Array.isArray(group.shortcuts))throw new Error('Поле shortcuts должно быть массивом.');
        group.shortcuts.forEach(edge=>{if(!Array.isArray(edge)||edge.length!==2||!local.has(edge[0])||!local.has(edge[1]))throw new Error('Шорткат ссылается на отсутствующую комнату.');});
      }
    });
    if(total<1||total>320)throw new Error('Количество комнат должно быть от 1 до 320.');
    return true;
  }
  function edgeKey(a,b){return a+'\u0000'+b;}
  function parseHexColor(value,fallback){
    if(typeof value!=='string'||!/^#[0-9a-f]{6}$/i.test(value))return fallback;
    return parseInt(value.slice(1),16);
  }
  function toGameJSON(source){
    validateEditorMap(source);
    const canonical=source.sourceLayout==='spider-castle-canonical';
    const floors=new Map(source.floors.map(f=>[f.id,f]));
    const wings=new Map(source.wings.map(w=>[w.id,w]));
    const groups=[];
    source.floors.forEach(f=>{
      const floorIndex=FLOOR_INDEX[f.id];
      if(floorIndex===undefined)return;
      groups.push({id:f.id,title:f.title||f.id,stage:f.stage||floorIndex,stageIndex:floorIndex,location:floorIndex<2?0:floorIndex-1,baseX:floorIndex*24,baseZ:0,color:parseHexColor(f.color,0x39434a),rooms:f.rooms,edges:f.edges,shortcuts:[]});
    });
    source.wings.forEach(w=>{
      const stage=Number(w.stage),floorIndex=Math.max(1,Math.min(4,Number.isFinite(stage)?stage:1));
      const isEast=w.shape!=='west';
      groups.push({id:w.id,title:w.title||w.id,stage:w.stage||floorIndex,stageIndex:floorIndex,location:floorIndex-1,
        baseX:(floorIndex===4?floorIndex*24:floorIndex*24)+(isEast?74:-74),baseZ:0,
        mirror:w.shape==='west',color:parseHexColor(w.color,0x554866),rooms:w.rooms,edges:w.edges,shortcuts:w.shortcuts||[]});
    });
    const rooms=[];const byId=new Map();
    groups.forEach(group=>group.rooms.forEach(room=>{
      const mirroredC=group.mirror?2-room.c:room.c;
      let x,z;
      if(group.id.startsWith('wing')){
        const east=group.baseX>(group.stageIndex*24);
        const local=east?58+room.c*ROOM_STEP:-58-(2-room.c)*ROOM_STEP;
        x=group.stageIndex*24+local;z=(room.r-1)*ROOM_STEP;
      }else{x=group.baseX+(mirroredC-1)*ROOM_STEP;z=(room.r-1)*ROOM_STEP;}
      const node={id:room.id,name:room.name,kind:room.kind||'room',enemies:room.enemies||'',items:room.items||'',grid:Array.isArray(room.grid)?room.grid.map(row=>row.slice()):null,doors:{north:!!room.doors?.north,east:!!room.doors?.east,south:!!room.doors?.south,west:!!room.doors?.west},objects:(room.objects||[]).map((object,index)=>({
          id:object.id||room.id+'-object-'+index,type:String(object.type||'decoration'),name:String(object.name||object.type||'Объект'),
          x:Number.isFinite(object.x)?object.x:0,y:Number.isFinite(object.y)?object.y:0,z:Number.isFinite(object.z)?object.z:0,
          rotation:Number.isFinite(object.rotation)?object.rotation:0,
          scale:{x:Number.isFinite(object.scale?.x)?object.scale.x:1,y:Number.isFinite(object.scale?.y)?object.scale.y:1,z:Number.isFinite(object.scale?.z)?object.scale.z:1},
          variant:String(object.variant||'default'),targetObjectId:String(object.targetObjectId||''),targetObjectIds:Array.isArray(object.targetObjectIds)?object.targetObjectIds.filter(targetId=>typeof targetId==='string').map(targetId=>targetId.trim()).filter(Boolean):[],requiresObjectIds:Array.isArray(object.requiresObjectIds)?object.requiresObjectIds.filter(requiredId=>typeof requiredId==='string').map(requiredId=>requiredId.trim()).filter(Boolean):[],requiresAnyObjectIds:Array.isArray(object.requiresAnyObjectIds)?object.requiresAnyObjectIds.filter(requiredId=>typeof requiredId==='string').map(requiredId=>requiredId.trim()).filter(Boolean):[],requiresAnyCount:Math.max(1,Math.floor(Number(object.requiresAnyCount)||1)),enemyType:String(object.enemyType||''),amount:Math.max(1,Math.floor(Number(object.amount)||1)),collidable:!!object.collidable,enabled:object.enabled!==false,
          run:Number.isFinite(object.run)?object.run:28,width:Number.isFinite(object.width)?object.width:4.8,lowerY:Number.isFinite(object.lowerY)?object.lowerY:0,upperY:Number.isFinite(object.upperY)?object.upperY:17,axis:String(object.axis||'z'),locked:object.locked!==false,opensFrom:String(object.opensFrom||''),fromRoomId:String(object.fromRoomId||''),toRoomId:String(object.toRoomId||'')
        })),
        roomSize:canonical?CANONICAL_ROOM_SIZE:ROOM_SIZE,doorWidth:canonical?CANONICAL_DOOR_WIDTH:DOOR_WIDTH,wallHeight:canonical?10.5:WALL_HEIGHT,
        x:canonical?-135+room.c*CANONICAL_ROOM_SIZE+CANONICAL_ROOM_SIZE/2:x,
        z:canonical?-54+room.r*CANONICAL_ROOM_SIZE+CANONICAL_ROOM_SIZE/2:z,
        y:canonical?(group.stageIndex<2?[0,17][group.stageIndex]:LEVEL_Y[group.stageIndex]):LEVEL_Y[group.stageIndex],
        floorIndex:group.stageIndex,location:group.location,areaId:group.id,color:group.color,
        doorCells:room.doorCells&&typeof room.doorCells==='object'?{north:Array.isArray(room.doorCells.north)?room.doorCells.north.slice():[],east:Array.isArray(room.doorCells.east)?room.doorCells.east.slice():[],south:Array.isArray(room.doorCells.south)?room.doorCells.south.slice():[],west:Array.isArray(room.doorCells.west)?room.doorCells.west.slice():[]}:null,
        sourceRoom:room,connections:[],isShortcut:(room.kind||'')==='shortcut'};
      rooms.push(node);byId.set(node.id,node);
    }));
    if(!rooms.length)throw new Error('В JSON нет комнат на поддерживаемых этажах base/f1–f4 и wing2/wing3/wing4a/wing4b.');
    const connections=[],shortcuts=[];
    groups.forEach(group=>{
      const shortcutSet=new Set((group.shortcuts||[]).map(e=>edgeKey(e[0],e[1])));
      (group.edges||[]).forEach(edge=>{
        const a=byId.get(edge[0]),b=byId.get(edge[1]);if(!a||!b)return;
        const isShortcut=shortcutSet.has(edgeKey(edge[0],edge[1]))||shortcutSet.has(edgeKey(edge[1],edge[0]));
        const connection={from:a.id,to:b.id,type:isShortcut?'shortcut':'corridor',oneWay:isShortcut};
        connections.push(connection);a.connections.push({target:b.id,type:connection.type,oneWay:isShortcut});
        if(!isShortcut){b.connections.push({target:a.id,type:'corridor',oneWay:false});}
        else shortcuts.push(connection);
      });
    });
    // Внешние крылья присоединяются к ближайшей входной комнате соответствующего этажа.
    source.wings.forEach(w=>{
      const wingGroup=groups.find(g=>g.id===w.id),mainId=({wing2:'f2',wing3:'f3',wing4a:'f4',wing4b:'f4'})[w.id];
      const main=floors.get(mainId),mainRooms=main&&main.rooms||[];
      const entryWing=(w.rooms||[]).find(r=>/выход|порог|склон/i.test(r.name))||(w.rooms||[])[0];
      const entryWingNode=entryWing&&byId.get(entryWing.id);
      const entryMainNode=entryWingNode?mainRooms.map(r=>byId.get(r.id)).filter(Boolean).sort((a,b)=>
        Math.hypot(a.x-entryWingNode.x,a.z-entryWingNode.z)-Math.hypot(b.x-entryWingNode.x,b.z-entryWingNode.z))[0]:null;
      if(entryWingNode&&entryMainNode&&wingGroup){
        const edge={from:entryMainNode.id,to:entryWingNode.id,type:'corridor',oneWay:false};connections.push(edge);
        const a=byId.get(edge.from),b=byId.get(edge.to);if(a&&b){a.connections.push({target:b.id,type:'corridor',oneWay:false});b.connections.push({target:a.id,type:'corridor',oneWay:false});}
      }
    });
    // Лифт и верёвочная лестница соединяют соответствующие соседние этажи обеими сторонами.
    for(let i=0;i<4;i++){
      const lowId=['base','f1','f2','f3'][i],highId=['f1','f2','f3','f4'][i+0];
      ['lift','rope'].forEach(kind=>{
        const low=(floors.get(lowId)?.rooms||[]).find(r=>r.kind===kind);
        const high=(floors.get(highId)?.rooms||[]).find(r=>r.kind===kind);
        if(low&&high&&byId.has(low.id)&&byId.has(high.id)){
          const edge={from:low.id,to:high.id,type:kind,oneWay:false};connections.push(edge);
          byId.get(low.id).connections.push({target:high.id,type:kind,oneWay:false});byId.get(high.id).connections.push({target:low.id,type:kind,oneWay:false});
        }
      });
    }
    // Финальная арена — отдельное расширение за пределами 4-го этажа.
    // Выбираем свободное направление, чтобы редакторские комнаты не перекрывались.
    const fourthBoss=rooms.find(room=>room.floorIndex===4&&room.kind==='boss'&&room.areaId==='f4');
    if(fourthBoss&&!rooms.some(room=>room.areaId==='final'&&room.kind==='boss')){
      const clearance=ROOM_SIZE/2+DOOR_WIDTH/2;
      const directions=[{x:0,z:1},{x:1,z:0},{x:-1,z:0},{x:0,z:-1}];
      const routeIsClear=(from,to,ignored)=>{
        const horizontal=Math.abs(to.x-from.x)>0.1;
        return !rooms.some(room=>room.floorIndex===4&&!ignored.has(room.id)&&(
          horizontal
            ?Math.abs(room.z-from.z)<clearance&&Math.max(Math.min(from.x,to.x),room.x-clearance)<Math.min(Math.max(from.x,to.x),room.x+clearance)
            :Math.abs(room.x-from.x)<clearance&&Math.max(Math.min(from.z,to.z),room.z-clearance)<Math.min(Math.max(from.z,to.z),room.z+clearance)
        ));
      };
      let placement=null;
      for(const direction of directions){
        for(let step=2;step<=8&&!placement;step++){
          const entry={x:fourthBoss.x+direction.x*ROOM_STEP*step,z:fourthBoss.z+direction.z*ROOM_STEP*step};
          const boss={x:entry.x+direction.x*ROOM_STEP,z:entry.z+direction.z*ROOM_STEP};
          const occupied=rooms.some(room=>room.floorIndex===4&&([entry,boss].some(point=>Math.hypot(room.x-point.x,room.z-point.z)<ROOM_SIZE-0.5)));
          if(!occupied&&routeIsClear(fourthBoss,entry,new Set([fourthBoss.id]))&&routeIsClear(entry,boss,new Set()))placement={entry,boss};
        }
        if(placement)break;
      }
      if(!placement)throw new Error('Не удалось выделить свободную расширенную арену после 4-го этажа. Освободите место рядом с боссом этажа 4.');
      const syntheticId=base=>{let id=base,suffix=1;while(byId.has(id))id=base+'-'+suffix++;return id;};
      const finalEntry={id:syntheticId('dev-final-entry'),name:'Порог финальной арены',kind:'room',enemies:'—',items:'—',x:placement.entry.x,z:placement.entry.z,y:fourthBoss.y,floorIndex:4,location:fourthBoss.location,areaId:'final',color:0x66514a,connections:[],isSynthetic:true};
      const finalBoss={id:syntheticId('dev-final-boss'),name:'Финальный босс · Лунное Присутствие',kind:'boss',enemies:'ФИНАЛЬНЫЙ БОСС',items:'Победа запускает новую охоту в песочнице',x:placement.boss.x,z:placement.boss.z,y:fourthBoss.y,floorIndex:4,location:fourthBoss.location,areaId:'final',color:0x8b5146,connections:[],isSynthetic:true};
      rooms.push(finalEntry,finalBoss);byId.set(finalEntry.id,finalEntry);byId.set(finalBoss.id,finalBoss);
      const arenaLink={from:fourthBoss.id,to:finalEntry.id,type:'corridor',oneWay:false};
      const bossLink={from:finalEntry.id,to:finalBoss.id,type:'corridor',oneWay:false};
      [arenaLink,bossLink].forEach(edge=>{connections.push(edge);const a=byId.get(edge.from),b=byId.get(edge.to);a.connections.push({target:b.id,type:'corridor',oneWay:false});b.connections.push({target:a.id,type:'corridor',oneWay:false});});
    }
    const locations=GROUPS.map(g=>({id:g.location,name:g.name,floors:g.floorIds.slice(),wings:(g.wingIds||[]).slice()}));
    return {version:1,source:'tools/level-editor/index.html',locations,rooms,connections,shortcuts,levelY:LEVEL_Y.slice()};
  }
  async function loadEditorMap(){
    let stored=null,storageError='';
    try{stored=localStorage.getItem(EDITOR_KEY);}catch(error){storageError=error.message;}
    if(stored){
      try{const parsed=JSON.parse(stored);validateEditorMap(parsed);editorData=parsed;sourceLabel='localStorage · '+EDITOR_KEY;gameData=toGameJSON(editorData);statusMessage='Загружено из редактора в этом браузере. Нажмите «Применить». ';return;}
      catch(error){storageError=error.message;}
    }
    try{
      const response=await fetch(assetUrl(GameAssets.editor.baseMap),{cache:'no-store'});if(!response.ok)throw new Error('HTTP '+response.status);
      const parsed=await response.json();validateEditorMap(parsed);editorData=parsed;sourceLabel='level.json';gameData=toGameJSON(editorData);
      statusMessage=(storageError?'Сохранение localStorage повреждено; ':'')+'Загружена базовая карта level.json. Нажмите «Применить».';return;
    }catch(error){throw new Error('Не удалось загрузить карту из localStorage или assets/maps/editor/level.json. '+(storageError?'localStorage: '+storageError+'; ':'')+'level.json: '+error.message);}
  }
  function editorSlotKey(slot){
    const id=Number(slot);if(!Number.isInteger(id)||id<1||id>5)throw new Error('Слот редактора должен быть P1–P5.');
    return EDITOR_SLOT_KEY_PREFIX+id;
  }
  function readEditorSlotMap(slot){
    const raw=localStorage.getItem(editorSlotKey(slot));if(!raw)return null;
    const parsed=JSON.parse(raw);validateEditorMap(parsed);return parsed;
  }
  function saveEditorSlotMap(slot,map){
    validateEditorMap(map);localStorage.setItem(editorSlotKey(slot),JSON.stringify(map));
    selectedEditorSlot=Number(slot);editorData=cloneJSON(map);gameData=toGameJSON(editorData);
    sourceLabel='Встроенный редактор · P'+selectedEditorSlot;
    statusMessage='Редакторский слот P'+selectedEditorSlot+' сохранён. Нажмите «Применить в игре» для тестового запуска.';
  }
  function sendEditorSlotInit(frame,slot){
    if(!frame||!frame.contentWindow)return;
    let map=null;
    try{map=readEditorSlotMap(slot);}catch(error){statusMessage='Слот P'+slot+' повреждён: '+error.message;}
    frame.contentWindow.postMessage({channel:'bb-map-editor',type:'BB_MAP_EDITOR_INIT',slot:Number(slot),map},window.location.origin);
  }
  async function applyEditorSlot(slot,mapFromEditor=null){
    const id=Number(slot);
    if(!Number.isInteger(id)||id<1||id>5)throw new Error('Выберите слот P1–P5.');
    if(player.isDead)throw new Error('Дождитесь завершения восстановления после смерти перед запуском редакторской карты.');
    let map=mapFromEditor;
    if(map){saveEditorSlotMap(id,map);}
    else{
      map=readEditorSlotMap(id);
      if(!map){
        const response=await fetch(assetUrl(GameAssets.editor.baseMap),{cache:'no-store'});if(!response.ok)throw new Error('Не удалось загрузить базовую карту для нового слота (HTTP '+response.status+').');
        map=await response.json();validateEditorMap(map);
      }
      selectedEditorSlot=id;editorData=cloneJSON(map);gameData=toGameJSON(editorData);sourceLabel='Редакторский слот P'+id+(readEditorSlotMap(id)?'':' · шаблон level.json');
    }
    validateEditorMap(map);editorData=cloneJSON(map);gameData=toGameJSON(editorData);
    sourceLabel='Редакторский слот P'+id;statusMessage='Запускаю редакторский слот P'+id+'…';
    if(!snapshot)snapshot=captureCampaignState();
    window.buildLevelFromJSON(gameData);
    statusMessage='Редакторский слот P'+id+' запущен в песочнице. Возврат: F9.';
    const status=$('devMapStatus');if(status)status.textContent=statusMessage+(sourceLabel?' Источник: '+sourceLabel+'.':'');
    if($('settingsMenu'))$('settingsMenu').classList.remove('active');
    if(typeof updateHUD==='function')updateHUD();
    if(typeof notify==='function')notify('РЕДАКТОРСКИЙ СЛОТ P'+id+' ЗАПУЩЕН · F9 ДЛЯ ВОЗВРАТА');
    return true;
  }
  function getMaterial(color,roughness=0.9,metalness=0.035){
    const key=color+':'+roughness+':'+metalness;if(!devMaterials.has(key))devMaterials.set(key,new THREE.MeshStandardMaterial({color,roughness,metalness}));return devMaterials.get(key);
  }
  function makeDevBox(cx,cy,cz,w,h,d,color,kind='wall',collide=true){
    if(!devSharedBoxGeometry)devSharedBoxGeometry=new THREE.BoxGeometry(1,1,1);
    const mesh=new THREE.Mesh(devSharedBoxGeometry,getMaterial(color,kind==='gate'?0.58:0.92));
    mesh.position.set(cx,cy,cz);mesh.scale.set(w,h,d);mesh.castShadow=graphicsQuality==='ultra';mesh.receiveShadow=true;mesh.userData.devSandbox=true;
    scene.add(mesh);envObjects.push({mesh});
    if(collide){const box={minX:cx-w/2,maxX:cx+w/2,minY:cy-h/2,maxY:cy+h/2,minZ:cz-d/2,maxZ:cz+d/2,cx,cy,cz,w,h,d,floorY:cy-h/2,devSandbox:true};mesh.userData={...box,devSandbox:true,targetOpacity:1};wallMeshes.push(mesh);wallColliders.push(box);return {mesh,box};}
    return {mesh,box:null};
  }
  function addFloorSurface(cx,cz,w,d,y,color){
    const geom=new THREE.PlaneGeometry(w,d),material=getMaterial(color,0.94,0.015);
    const mesh=new THREE.Mesh(geom,material);mesh.rotation.x=-Math.PI/2;mesh.position.set(cx,y,cz);mesh.receiveShadow=true;mesh.userData.devSandbox=true;
    scene.add(mesh);floorMeshes.push(mesh);
    mapRuntime.floorSurfaces.push({minX:cx-w/2,maxX:cx+w/2,minZ:cz-d/2,maxZ:cz+d/2,y,roomId:null});
  }
  function wallPiece(axis,alongCenter,fixed,w,h,y,color,thickness=WALL_THICKNESS){
    if(axis==='x')makeDevBox(alongCenter,y,fixed,w,h,thickness,color,'wall',true);
    else makeDevBox(fixed,y,alongCenter,thickness,h,w,color,'wall',true);
  }
  function roomSideFor(dx,dz){if(Math.abs(dx)>=Math.abs(dz))return dx>=0?'east':'west';return dz>=0?'south':'north';}
  function sideForVector(dx,dz){return roomSideFor(dx,dz);}
  function roomSize(room){return Number.isFinite(room?.roomSize)&&room.roomSize>0?room.roomSize:ROOM_SIZE;}
  function roomDoorWidth(room){return Number.isFinite(room?.doorWidth)&&room.doorWidth>0?room.doorWidth:DOOR_WIDTH;}
  function roomWallHeight(room){return Number.isFinite(room?.wallHeight)&&room.wallHeight>0?room.wallHeight:WALL_HEIGHT;}
  function addRoomWall(cx,cz,y,side,openings,color){
    const horizontal=side==='north'||side==='south';
    const fixed=horizontal?cz+(side==='north'?-ROOM_SIZE/2:ROOM_SIZE/2):cx+(side==='west'?-ROOM_SIZE/2:ROOM_SIZE/2);
    const axis=horizontal?'x':'z',center=horizontal?cx:cz;
    const sorted=(openings||[]).slice().sort((a,b)=>a-b),intervals=[];let cursor=center-ROOM_SIZE/2;
    sorted.forEach(offset=>{const doorCenter=center+offset,lo=Math.max(cursor,doorCenter-DOOR_WIDTH/2),hi=Math.min(center+ROOM_SIZE/2,doorCenter+DOOR_WIDTH/2);if(lo>cursor+0.05)intervals.push([cursor,lo]);cursor=Math.max(cursor,hi);});
    if(cursor<center+ROOM_SIZE/2-0.05)intervals.push([cursor,center+ROOM_SIZE/2]);
    if(!sorted.length)intervals.push([center-ROOM_SIZE/2,center+ROOM_SIZE/2]);
    intervals.forEach(([lo,hi])=>{const length=hi-lo;if(length>0.12)wallPiece(axis,(lo+hi)/2,fixed,length,WALL_HEIGHT,y+WALL_HEIGHT/2,color);});
  }
  function buildGridRoomGeometry(room,openings,color){
    const grid=room.grid;
    if(!Array.isArray(grid)||grid.length!==9)return false;
    const size=roomSize(room),cell=size/9,half=size/2,doorWidth=roomDoorWidth(room),wallHeight=roomWallHeight(room),doorSides=room.doors||{};
    const walkable=(x,z)=>x>=0&&x<9&&z>=0&&z<9&&grid[z][x]===0;
    for(let z=0;z<9;z++)for(let x=0;x<9;x++)if(walkable(x,z)){
      const cx=room.x-half+(x+0.5)*cell,cz=room.z-half+(z+0.5)*cell;
      addFloorSurface(cx,cz,cell,cell,room.y,color);
      const sides=[[-1,0,'west'],[1,0,'east'],[0,-1,'north'],[0,1,'south']];
      sides.forEach(([dx,dz,side])=>{
        const nx=x+dx,nz=z+dz;
        if(walkable(nx,nz))return;
        const boundary=nx<0||nx>=9||nz<0||nz>=9;
        if(boundary&&((side==='north'&&z===0)||(side==='south'&&z===8)||(side==='west'&&x===0)||(side==='east'&&x===8))){
          const connected=!!openings?.has(side),explicit=!!doorSides[side],doorCells=Array.isArray(room.doorCells?.[side])?room.doorCells[side]:null;
          const middle=(side==='north'||side==='south')?x===4:z===4;
          if(doorCells?doorCells.includes((side==='north'||side==='south')?x:z):middle&&(connected||explicit))return;
        }
        if(dx!==0){const fixed=room.x+(dx>0?half:-half);wallPiece('z',cz,fixed,cell,wallHeight,room.y+wallHeight/2,color);}
        else{const fixed=room.z+(dz>0?half:-half);wallPiece('x',cx,fixed,cell,wallHeight,room.y+wallHeight/2,color);}
      });
    }
    return true;
  }
  function doorPoint(room,side,offset=roomSize(room)/2+1.5){
    return {x:room.x+(side==='east'?offset:side==='west'?-offset:0),z:room.z+(side==='south'?offset:side==='north'?-offset:0)};
  }
  function addDoorwayFrame(room,side,y,color){
    const horizontal=side==='north'||side==='south';
    const size=roomSize(room),doorWidth=roomDoorWidth(room),pillarHeight=roomWallHeight(room),fixed=horizontal?room.z+(side==='north'?-size/2:size/2):room.x+(side==='west'?-size/2:size/2);
    const jambOffset=doorWidth/2+0.38, jambSize=0.46;
    const frameColor=color||0x765038;
    if(horizontal){
      for(const sign of [-1,1])makeDevBox(room.x+sign*jambOffset,y+pillarHeight/2,fixed,jambSize,pillarHeight,0.9,frameColor,'frame',false);
      makeDevBox(room.x,y+pillarHeight-0.34,fixed,doorWidth+0.92,0.68,0.9,frameColor,'frame',false);
    }else{
      for(const sign of [-1,1])makeDevBox(fixed,y+pillarHeight/2,room.z+sign*jambOffset,0.9,pillarHeight,jambSize,frameColor,'frame',false);
      makeDevBox(fixed,y+pillarHeight-0.34,room.z,0.9,0.68,doorWidth+0.92,frameColor,'frame',false);
    }
  }
  function connectionDoorSides(a,b){
    const path=getCorridorPath(a,b),first=path[1]||path[0],last=path[path.length-2]||path[0];
    return {from:sideForVector(first.x-a.x,first.z-a.z),to:sideForVector(last.x-b.x,last.z-b.z)};
  }
  function getCorridorPath(a,b){
    const cacheKey=a.id+'\u0000'+b.id,cached=mapRuntime?.corridorPaths?.get(cacheKey);
    if(cached)return cached;
    const dx=b.x-a.x,dz=b.z-a.z;
    const candidates=[{x:b.x,z:a.z},{x:a.x,z:b.z}].map(corner=>[{x:a.x,z:a.z},corner,{x:b.x,z:b.z}]
      .filter((p,i,all)=>i===0||Math.hypot(p.x-all[i-1].x,p.z-all[i-1].z)>0.5));
    const otherRooms=[...mapRuntime.nodes.values()].filter(room=>room.floorIndex===a.floorIndex&&room.id!==a.id&&room.id!==b.id);
    const clear=points=>!otherRooms.some(room=>points.slice(1).some((p,i)=>{
      const q=points[i],horizontal=Math.abs(p.x-q.x)>0.1;
      const size=roomSize(room),doorWidth=roomDoorWidth(room);
      const insideZ=horizontal?Math.abs(room.z-q.z)<size/2+doorWidth/2:Math.max(Math.min(q.z,p.z),room.z-size/2-doorWidth/2)<Math.min(Math.max(q.z,p.z),room.z+size/2+doorWidth/2);
      const insideX=horizontal?Math.max(Math.min(q.x,p.x),room.x-size/2-doorWidth/2)<Math.min(Math.max(q.x,p.x),room.x+size/2+doorWidth/2):Math.abs(room.x-q.x)<size/2+doorWidth/2;
      return insideX&&insideZ;
    }));
    const compact=candidates.find(clear);
    if(!compact)throw new Error('Связь «'+a.name+' — '+b.name+'» пересекает чужие комнаты; передвиньте комнаты или добавьте проходы по соседним блокам.');
    mapRuntime?.corridorPaths?.set(cacheKey,compact);
    return compact;
  }
  function registerCorridorOpenings(a,b){
    const compact=getCorridorPath(a,b);
    const first=compact[1]||compact[0],last=compact[compact.length-2]||compact[0];
    const firstSide=sideForVector(first.x-a.x,first.z-a.z),lastSide=sideForVector(last.x-b.x,last.z-b.z);
    if(!mapRuntime.roomOpenings.has(a.id))mapRuntime.roomOpenings.set(a.id,new Set());
    if(!mapRuntime.roomOpenings.has(b.id))mapRuntime.roomOpenings.set(b.id,new Set());
    mapRuntime.roomOpenings.get(a.id).add(firstSide);mapRuntime.roomOpenings.get(b.id).add(lastSide);
  }
  function makeCorridor(a,b,color){
    const compact=getCorridorPath(a,b);
    compact.slice(1).forEach((p,i)=>{
      const q=compact[i];const length=Math.hypot(p.x-q.x,p.z-q.z);if(length<0.5)return;
      const firstSegment=i===0,lastSegment=i===compact.length-2;
      const alongX=Math.abs(p.x-q.x)>0.1;
      const trimStart=firstSegment?roomSize(a)/2:0,trimEnd=lastSegment?roomSize(b)/2:0;
      const usableLength=length-trimStart-trimEnd;
      if(usableLength<0.5)return;
      const ux=(p.x-q.x)/length,uz=(p.z-q.z)/length;
      const startX=q.x+ux*trimStart,startZ=q.z+uz*trimStart;
      const endX=p.x-ux*trimEnd,endZ=p.z-uz*trimEnd;
      const midX=(startX+endX)/2,midZ=(startZ+endZ)/2;
      const doorWidth=Math.min(roomDoorWidth(a),roomDoorWidth(b));
      const wallHeight=Math.min(roomWallHeight(a),roomWallHeight(b));
      addFloorSurface(midX,midZ,alongX?usableLength:doorWidth,alongX?doorWidth:usableLength,a.y,color);
      if(Math.abs(p.x-q.x)>0.1){
        for(const side of [-1,1])wallPiece('x',midX,midZ+side*(doorWidth/2+0.38),usableLength,wallHeight,a.y+wallHeight/2,color,0.5);
      }else{
        for(const side of [-1,1])wallPiece('z',midZ,midX+side*(doorWidth/2+0.38),usableLength,wallHeight,a.y+wallHeight/2,color,0.5);
      }
    });
  }
  function buildLevelFromJSON(data){
    if(!data||!Array.isArray(data.rooms)||!Array.isArray(data.connections))throw new Error('toGameJSON вернул неверный формат.');
    const previousFloor=Number.isInteger(currentFloorIndex)?currentFloorIndex:0;
    if(window.devSandboxActive)exitSandbox(false);
    clearWorld();
    const source=data.sourceMap||editorData;
    if(!source)throw new Error('Сначала загрузите карту редактора.');
    snapshot=snapshot||captureCampaignState();
    mapRuntime={nodes:new Map(),floorSurfaces:[],roomOpenings:new Map(),roomsByFloor:new Map(),corridorPaths:new Map(),gates:new Map(),finalAccessGate:null,shortcuts:[],pending:[],items:[],devObjects:new Map(),loaded:false,sourceLabel,signature:devMapSignature(data)};
    invalidateDevEventReport();
    devMaterials=new Map();unlockedFloor=1;
    const occupied=[];const seenIds=new Set();
    data.rooms.forEach(node=>{
      if(!node||typeof node.id!=='string'||seenIds.has(node.id)||![node.x,node.y,node.z,node.floorIndex].every(Number.isFinite)||node.floorIndex<0||node.floorIndex>4)throw new Error('Некорректная или повторная комната в игровом JSON.');
      if(occupied.some(other=>other.floorIndex===node.floorIndex&&Math.hypot(other.x-node.x,other.z-node.z)<(roomSize(other)+roomSize(node))/2-0.5))throw new Error('Комнаты перекрываются на этаже '+(node.floorIndex+1)+'. Разнесите блоки перед применением.');
      seenIds.add(node.id);occupied.push(node);
      const room={...node,spawned:false,itemSpawned:false,gate:null};mapRuntime.nodes.set(room.id,room);
      if(!mapRuntime.roomsByFloor.has(room.floorIndex))mapRuntime.roomsByFloor.set(room.floorIndex,[]);
      mapRuntime.roomsByFloor.get(room.floorIndex).push(room);
    });
    const usableConnections=data.connections.filter(c=>c.type==='corridor');
    const corridorPairs=[];
    usableConnections.forEach(connection=>{const a=mapRuntime.nodes.get(connection.from),b=mapRuntime.nodes.get(connection.to);if(a&&b&&a.floorIndex===b.floorIndex){registerCorridorOpenings(a,b);corridorPairs.push({a,b,connection});}});
    const finalEntry=[...mapRuntime.nodes.values()].find(room=>room.areaId==='final'&&room.kind!=='boss');
    const fourthBoss=[...mapRuntime.nodes.values()].find(room=>room.floorIndex===4&&room.kind==='boss'&&room.areaId==='f4');
    // Этап 1: автономные этажные блоки с заранее рассчитанными проёмами.
    mapRuntime.nodes.forEach(room=>{
      const openings=mapRuntime.roomOpenings.get(room.id)||new Set();
      // Направление ворот босса 4-го этажа совпадает с подходом к финальной арене.
      if(room.kind==='boss')openings.add(room.floorIndex===4&&room.areaId==='f4'&&finalEntry?sideForVector(finalEntry.x-room.x,finalEntry.z-room.z):'east');
      if(!buildGridRoomGeometry(room,openings,room.color)){
        addFloorSurface(room.x,room.z,roomSize(room),roomSize(room),room.y,room.color);
        [['north',[]],['south',[]],['east',[]],['west',[]]].forEach(([side])=>addRoomWall(room.x,room.z,room.y,side,openings.has(side)?[0]:[],room.color));
      }
    });
    // Этап 2: проложить соединения после сборки самостоятельных этажных блоков.
    corridorPairs.forEach(({a,b,connection})=>{
      makeCorridor(a,b,a.color);
      const sides=connectionDoorSides(a,b),frameColor=connection.oneWay?0x6d9c65:(a.kind==='boss'||b.kind==='boss'?0x8b3f36:0x765038);
      addDoorwayFrame(a,sides.from,a.y,frameColor);addDoorwayFrame(b,sides.to,b.y,frameColor);
    });
    if(finalEntry&&fourthBoss){
      const fromSide=sideForVector(fourthBoss.x-finalEntry.x,fourthBoss.z-finalEntry.z);
      const gateX=finalEntry.x+(fromSide==='east'?roomSize(finalEntry)/2:fromSide==='west'?-roomSize(finalEntry)/2:0);
      const gateZ=finalEntry.z+(fromSide==='south'?roomSize(finalEntry)/2:fromSide==='north'?-roomSize(finalEntry)/2:0);
      const finalDoorWidth=roomDoorWidth(finalEntry);
      const gate=makeDevBox(gateX,finalEntry.y+WALL_HEIGHT/2,gateZ,fromSide==='east'||fromSide==='west'?0.9:finalDoorWidth,WALL_HEIGHT,fromSide==='east'||fromSide==='west'?finalDoorWidth:0.9,0x4a2425,'gate',true);
      mapRuntime.finalAccessGate={...gate,opened:false,roomId:fourthBoss.id};
    }
    // Расширенные ветви и проход к следующей зоне: solid door box and same AABB collider.
    mapRuntime.nodes.forEach(room=>{
      if(room.kind!=='boss')return;
      const exitSide=room.floorIndex===4&&room.areaId==='f4'&&finalEntry?sideForVector(finalEntry.x-room.x,finalEntry.z-room.z):'east';
      const alongX=exitSide==='east'||exitSide==='west',normalX=exitSide==='east'?1:exitSide==='west'?-1:0,normalZ=exitSide==='south'?1:exitSide==='north'?-1:0;
      const size=roomSize(room),doorWidth=roomDoorWidth(room),gateX=room.x+normalX*size/2,gateY=room.y+WALL_HEIGHT/2,gateZ=room.z+normalZ*size/2;
      const gate=makeDevBox(gateX,gateY,gateZ,alongX?0.9:doorWidth,WALL_HEIGHT,alongX?doorWidth:0.9,0x4a2425,'gate',true);
      const exitX=room.x+normalX*(size/2+doorWidth/2+1),exitZ=room.z+normalZ*(size/2+doorWidth/2+1);
      room.gate={...gate,opened:false,doorX:gateX,doorZ:gateZ,exitX,exitZ,y:room.y,roomId:room.id};mapRuntime.gates.set(room.id,room.gate);
      addFloorSurface(exitX,exitZ,doorWidth+2,doorWidth+2,room.y,room.color);
    });
    // Из каждой комнаты создаём записи для ленивого спавна по исходным enemies/items.
    mapRuntime.nodes.forEach(room=>{
      room.spawnMeta=parseEnemySpec(room);
      room.itemMeta=parseItemSpec(room);
      if(room.kind==='shortcut')mapRuntime.shortcuts.push(room);
      spawnDevLevelObjects(room);
    });
    // Каждому этажу — работающий фонарь/чекпоинт и интерактивные лифт/верёвка.
    mapRuntime.roomsByFloor.forEach((rooms,floorIndex)=>{
      const lanternRoom=rooms.find(r=>r.kind==='lantern')||rooms.find(r=>r.kind==='start')||rooms[0];
      if(lanternRoom){
        const l=spawnLantern(lanternRoom.x,lanternRoom.z,true,lanternRoom.y);
        const point={x:lanternRoom.x,z:lanternRoom.z,y:lanternRoom.y,loc:0,floor:floorIndex,floorIndex,roomId:lanternRoom.id};
        if(l)l.devRespawnPoint=point;
        roomDecor(lanternRoom,'✦',0xffd17b);
        if(floorIndex===0)mapRuntime.startPoint={...point};
      }
    });
    addVerticalTravelLinks(mapRuntime.nodes);
    addShortcutInteractables(data.shortcuts||[]);
    addBossGateInteractions();
    const savedRooms=readDevProgress(mapRuntime.signature);
    mapRuntime.nodes.forEach(room=>{
      if(!savedRooms[room.id]?.cleared)return;
      room.spawned=true;
      room.encounter=room.spawnMeta.count>0||room.spawnMeta.type==='boss'
        ?{spawnedCount:room.spawnMeta.type==='boss'?1:room.spawnMeta.count,cleared:true,isBoss:room.spawnMeta.type==='boss'}:null;
      if(room.itemMeta&&!room.itemSpawned){spawnDevPickup(room,room.itemMeta);room.itemSpawned=true;}
      if(room.kind==='boss')openDevBossGate(room);
    });
    stageBounds=computeBounds(data.rooms);
    scene.background=new THREE.Color(0x131719);scene.fog=new THREE.FogExp2(0x131719,0.0045);scene.fog.color.copy(scene.background);
    if(lightingRefs.moonMesh)lightingRefs.moonMesh.visible=false;
    if(lightingRefs.glow)lightingRefs.glow.visible=false;
    if(window._rainMesh)window._rainMesh.visible=false;
    currentLocation=0;currentFloorIndex=0;lastRoomNotice='';
    const start=mapRuntime.nodes.get('base-0')||mapRuntime.nodes.get('base-1')||data.rooms[0];
    const spawn=start?{x:start.x,y:start.y,z:start.z}:mapRuntime.startPoint;
    hunter.position.set(spawn.x,spawn.y,spawn.z);hunter.rotation.set(0,Math.PI,0);
    player.respawnPoint=mapRuntime.startPoint||{x:spawn.x,y:spawn.y,z:spawn.z,loc:0,floor:0,floorIndex:0};
    camera.position.set(spawn.x,spawn.y+Math.max(6,cameraHeight),spawn.z+cameraDistance);camera.lookAt(spawn.x,spawn.y+2.4,spawn.z);
    currentSkyColor=0x131719;currentFogDensity=0.0045;
    rebuildWallCollisionGrid();
    window.devSandboxActive=true;window.devSandboxToolsEnabled=toolsEnabled;
    mapRuntime.loaded=true;lastSpawnCheck=0;gameMode=GameMode.PLAYING;player.isDead=false;
    const stageTitle=mapRuntime.nodes.get(start&&start.id)?.name||'Тестовый уровень';
    $('locName').textContent='DEV MAP · '+stageTitle;
    if($('settingsMenu'))$('settingsMenu').classList.remove('active');
    if(typeof updateHUD==='function')updateHUD();
    notify('ТЕСТОВАЯ КАРТА ПРИМЕНЕНА · '+data.rooms.length+' КОМНАТ');
    return true;
  }
  function roomDecor(room,label,color){
    const badge=new THREE.Mesh(new THREE.TorusGeometry(1.15,0.12,6,18),new THREE.MeshBasicMaterial({color}));badge.rotation.x=Math.PI/2;badge.position.set(room.x,room.y+0.22,room.z);badge.userData.devSandbox=true;scene.add(badge);envObjects.push({mesh:badge});
  }
  function addGuideRod(group,start,end,radius,color){
    const a=new THREE.Vector3(start.x,start.y,start.z),b=new THREE.Vector3(end.x,end.y,end.z),delta=b.clone().sub(a),length=delta.length();
    if(length<0.1)return;
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,7),new THREE.MeshStandardMaterial({color,metalness:0.58,roughness:0.48}));
    mesh.position.copy(a.add(b).multiplyScalar(0.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());mesh.castShadow=graphicsQuality==='ultra';mesh.receiveShadow=true;group.add(mesh);
  }
  function addVerticalTravelLinks(nodes){
    const floorRooms=[0,1,2,3,4].map(i=>[...nodes.values()].filter(r=>r.floorIndex===i));
    for(let floor=0;floor<4;floor++)['lift','rope'].forEach(kind=>{
      const lower=floorRooms[floor].find(r=>r.kind===kind),upper=floorRooms[floor+1].find(r=>r.kind===kind);
      if(!lower||!upper) return;
      const structure=new THREE.Group();
      const start={x:lower.x,y:lower.y+0.35,z:lower.z},end={x:upper.x,y:upper.y+0.35,z:upper.z};
      if(kind==='lift'){
        for(const sx of [-1,1])for(const sz of [-1,1]){
          addGuideRod(structure,{x:start.x+sx*2,y:start.y,z:start.z+sz*2},{x:end.x+sx*2,y:end.y,z:end.z+sz*2},0.14,0x9aa5a9);
        }
        [start,end].forEach(p=>{
          const platform=new THREE.Mesh(new THREE.BoxGeometry(4.8,0.32,4.8),new THREE.MeshStandardMaterial({color:0x555e61,metalness:0.72,roughness:0.52}));
          platform.position.set(p.x,p.y+0.55,p.z);platform.castShadow=true;structure.add(platform);
          for(const sx of [-1,1])for(const sz of [-1,1]){
            const rail=new THREE.Mesh(new THREE.BoxGeometry(0.16,2.6,0.16),new THREE.MeshStandardMaterial({color:0xa8976b,metalness:0.68,roughness:0.48}));
            rail.position.set(p.x+sx*2,p.y+1.85,p.z+sz*2);structure.add(rail);
          }
        });
      } else {
        for(const side of [-1,1])addGuideRod(structure,{x:start.x+side*1.45,y:start.y,z:start.z},{x:end.x+side*1.45,y:end.y,z:end.z},0.105,0x8f7043);
        for(let step=1;step<12;step++){
          const t=step/12,x=start.x+(end.x-start.x)*t,y=start.y+(end.y-start.y)*t,z=start.z+(end.z-start.z)*t;
          addGuideRod(structure,{x:x-1.48,y,z},{x:x+1.48,y,z},0.11,0xc4a46d);
        }
      }
      structure.userData.devSandbox=true;scene.add(structure);envObjects.push({mesh:structure});
      const canonicalObject=kind==='lift'?(lower.objects||[]).find(object=>object.type==='lift')||null:null;
      const objectId=canonicalObject?.id||'canonical-'+kind+'-'+lower.id+'-'+upper.id;
      const existing=mapRuntime.devObjects.get(objectId);
      const linked=[];
      [lower,upper].forEach((room,index)=>{
        const target=index===0?upper:lower;
        roomDecor(room,kind==='lift'?'L':'R',kind==='lift'?0xe7ece3:0xeacb86);
        if(existing&&index===0){linked.push(existing);return;}
        const interaction={type:'devTravel',devKind:kind,object:canonicalObject||{id:objectId,type:kind,locked:false},objectId,x:room.x,z:room.z,y:room.y,floorIndex:room.floorIndex,targetId:target.id,locked:devObjectControlledByLever(objectId)||devObjectLockedByRequirements(canonicalObject),label:kind==='lift'?'ЛИФТ':'ВЕРЁВОЧНАЯ ЛЕСТНИЦА'};
        linked.push(interaction);worldInteractables.push(interaction);
      });
      const eventTarget=existing||linked[0];
      if(eventTarget){
        eventTarget.linkedInteractions=linked;
        mapRuntime.devObjects.set(objectId,eventTarget);
      }
    });
  }
  function addShortcutInteractables(shortcuts){
    shortcuts.forEach(connection=>{
      const from=mapRuntime.nodes.get(connection.from),to=mapRuntime.nodes.get(connection.to);if(!from||!to)return;
      const sides=connectionDoorSides(from,to),point=doorPoint(from,sides.from);
      const canonicalObject=(from.objects||[]).find(object=>object.type==='door'&&object.variant==='locked-shortcut'&&(!object.toRoomId||object.toRoomId===to.id))||null;
      const objectId=canonicalObject?.id||'canonical-shortcut-'+connection.from+'-'+connection.to;
      const item=mapRuntime.devObjects.get(objectId)||{type:'devShortcut',object:canonicalObject||{id:objectId,type:'door',variant:'locked-shortcut',locked:true},objectId,x:point.x,z:point.z,y:from.y,fromId:from.id,toId:to.id,locked:devObjectControlledByLever(objectId)||devObjectLockedByRequirements(canonicalObject),label:'ОДНОСТОРОННИЙ ШОРТКАТ'};
      if(!mapRuntime.devObjects.has(objectId))worldInteractables.push(item);
      mapRuntime.devObjects.set(objectId,item);mapRuntime.shortcuts.push(item);
      const horizontal=sides.from==='north'||sides.from==='south';
      makeDevBox(point.x,from.y+2.2,point.z,horizontal?DOOR_WIDTH:0.18,4.4,horizontal?0.18:DOOR_WIDTH,0x6d9c65,'gate',false);
    });
  }
  function addBossGateInteractions(){
    mapRuntime.gates.forEach((gate,roomId)=>{
      const room=mapRuntime.nodes.get(roomId);
      const isFinalArena=room.areaId==='final';
      const finalEntry=[...mapRuntime.nodes.values()].find(r=>r.areaId==='final'&&r.kind!=='boss');
      const targetFloor=Math.min(4,room.floorIndex+1);
      const target=isFinalArena?null:(room.floorIndex===4?finalEntry:((mapRuntime.roomsByFloor.get(targetFloor)||[]).find(r=>r.kind==='start')||(mapRuntime.roomsByFloor.get(targetFloor)||[]).find(r=>r.kind==='room')));
      const final=isFinalArena;
      const interactable={type:'devBossExit',x:gate.exitX,z:gate.exitZ,y:room.y,roomId,targetId:target&&target.id,final,label:final?'ВЫХОД ПОСЛЕ ФИНАЛЬНОГО БОССА':'БОССОВЫЕ ВОРОТА'};
      gate.interactable=interactable;worldInteractables.push(interactable);
    });
  }
  function computeBounds(rooms){
    const xs=rooms.map(r=>r.x),zs=rooms.map(r=>r.z);return {minX:Math.min(...xs)-150,maxX:Math.max(...xs)+150,minZ:Math.min(...zs)-70,maxZ:Math.max(...zs)+70};
  }
  function parseEnemySpec(room){
    if(room.kind==='boss')return {count:1,type:'boss'};
    const text=String(room.enemies||'').trim();if(!text||/^[-—]|нет\b/i.test(text))return {count:0,type:'goblin'};
    const number=Array.from(text.matchAll(/\d+/g)).map(m=>Number(m[0])).find(n=>n>0);
    const count=Math.max(1,Math.min(3,number||1));
    const lower=text.toLowerCase();
    const type=/паук|кры|ворон|падальщик/.test(lower)?'spider':/гонч|звер|beast/.test(lower)?'beast':/охотник|страж|жрец|элит|прокаж/.test(lower)?'hunter':'goblin';
    return {count,type};
  }
  function parseItemSpec(room){
    const text=String(room.items||'').trim();if(!text||/^[-—]|нет\b/i.test(text))return null;
    const lower=text.toLowerCase();const num=Array.from(text.matchAll(/\d+/g)).map(m=>Number(m[0])).find(n=>n>0)||1;
    let type='vial';if(/пул|патрон/.test(lower))type='bullet';else if(/эхо|оскол|руна|камень|редк|оруж/.test(lower))type='shards';
    return {type,amount:Math.max(1,Math.min(type==='shards'?3:10,num)),label:text};
  }
  function countActiveDevEnemies(){
    let count=0;
    for(let i=0;i<enemies.length;i++)if(enemies[i].devRoomId&&!enemies[i]._defeated&&enemies[i].hp>0)count++;
    return count;
  }
  function updateLevelSandbox(dt){
    if(!window.devSandboxActive||!mapRuntime||!mapRuntime.loaded||!hunter)return;
    lastSpawnCheck+=dt;if(lastSpawnCheck<0.3)return;lastSpawnCheck=0;
    let activeEnemyCount=countActiveDevEnemies();
    const aliveRooms=new Set();
    for(let i=0;i<enemies.length;i++){
      const enemy=enemies[i];
      if(enemy.devRoomId&&!enemy._defeated&&enemy.hp>0)aliveRooms.add(enemy.devRoomId);
    }
    for(const room of mapRuntime.nodes.values()){
      if(room.encounter&&!room.encounter.cleared){
        const alive=aliveRooms.has(room.id);
        if(!alive&&room.encounter.spawnedCount>0){
          room.encounter.cleared=true;
          if(room.itemMeta&&!room.itemSpawned){spawnDevPickup(room,room.itemMeta);room.itemSpawned=true;}
          saveDevProgress();
          notify('ОХОТА ЗАВЕРШЕНА · '+room.name.toUpperCase());
        }
      }
      if(room.spawned)continue;
      if(Math.abs(hunter.position.y-room.y)>14||Math.hypot(hunter.position.x-room.x,hunter.position.z-room.z)>47)continue;
      const requestedEnemies=room.spawnMeta.type==='boss'?1:room.spawnMeta.count;
      if(requestedEnemies>0&&activeEnemyCount+requestedEnemies>DEV_MAX_ACTIVE_ENEMIES)continue;
      room.spawned=true;
      if(room.spawnMeta.type==='boss'){
        const names=['CLERIC BEAST','BLOOD-STARVED BEAST','SHADOW OF YHARNAM','MOON PRESENCE'];
        spawnBoss(names[Math.min(room.floorIndex,3)],room.x,room.z,room.y,Math.PI);
        const boss=enemies.find(e=>e.type==='boss'&&Math.abs(e.homeX-room.x)<0.1&&Math.abs(e.homeZ-room.z)<0.1);if(boss)boss.devRoomId=room.id;
        room.encounter={spawnedCount:boss?1:0,cleared:false,isBoss:true};
        if(boss)activeEnemyCount++;
        room.gate=mapRuntime.gates.get(room.id);
        notify('БОССОВАЯ ОХОТА · '+names[Math.min(room.floorIndex,3)]);
        continue;
      }
      const count=room.spawnMeta.count;
      room.encounter=count>0?{spawnedCount:0,cleared:false,isBoss:false}:null;
      for(let i=0;i<count;i++){
        const angle=(i/Math.max(1,count))*Math.PI*2,rad=count===1?4:4.6;
        const enemy=spawnEnemy(room.spawnMeta.type,room.x+Math.cos(angle)*rad,room.z+Math.sin(angle)*rad,room.y,(i%2)*Math.PI);
        if(enemy){enemy.devRoomId=room.id;room.encounter.spawnedCount++;activeEnemyCount++;}
      }
      if(room.encounter&&room.encounter.spawnedCount>0)notify('ВРАГИ В КОМНАТЕ · '+room.name.toUpperCase());
      else if(room.itemMeta&&!room.itemSpawned){spawnDevPickup(room,room.itemMeta);room.itemSpawned=true;}
    }
  }
  function spawnDevPickup(room,item){
    const color=item.type==='vial'?0xe45544:item.type==='bullet'?0xa9bdc9:0xd4ad4f;
    const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(0.75,0),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0.35,metalness:0.38,roughness:0.38}));
    mesh.position.set(room.x+4.5,room.y+1.1,room.z);mesh.castShadow=true;scene.add(mesh);envObjects.push({mesh});
    worldInteractables.push({type:'devItem',x:mesh.position.x,z:mesh.position.z,y:room.y,mesh,item,roomId:room.id,label:item.label});
    mapRuntime.items.push(mesh);
  }

  function addDevObjectMesh(room,object,mesh,collidable=false){
    const scale=object.scale||{x:1,y:1,z:1};
    const localPosition=mesh.position.clone();
    mesh.position.set(room.x+(object.x||0)+localPosition.x,room.y+(object.y||0)+localPosition.y,room.z+(object.z||0)+localPosition.z);
    mesh.rotation.y=(Number(object.rotation)||0)*Math.PI/180;mesh.scale.set(scale.x||1,scale.y||1,scale.z||1);
    mesh.userData={...(mesh.userData||{}),devSandbox:true,devObjectId:object.id,devRoomId:room.id};scene.add(mesh);envObjects.push({mesh});
    if(collidable){
      const width=Math.max(0.2,Number(object.width)||2)*(scale.x||1),h=Math.max(0.2,Number(object.height)||2)*(scale.y||1),depth=Math.max(0.2,Number(object.depth)||2)*(scale.z||1),angle=mesh.rotation.y;
      const w=Math.abs(Math.cos(angle))*width+Math.abs(Math.sin(angle))*depth,d=Math.abs(Math.sin(angle))*width+Math.abs(Math.cos(angle))*depth;
      const box={minX:mesh.position.x-w/2,maxX:mesh.position.x+w/2,minY:mesh.position.y,maxY:mesh.position.y+h,minZ:mesh.position.z-d/2,maxZ:mesh.position.z+d/2,cx:mesh.position.x,cy:mesh.position.y+h/2,cz:mesh.position.z,w,h,d,floorY:mesh.position.y,devSandbox:true};
      wallColliders.push(box);mesh.userData.devCollider=box;
    }
  }

  function setDevDoorState(entry,opened){
    if(!entry||entry.object?.type!=='door')return false;
    const object=entry.object;object.opened=opened;entry.used=opened;entry.label=opened?'ЗАКРЫТЬ ДВЕРЬ':'ОТКРЫТЬ ДВЕРЬ';invalidateDevEventReport();
    if(entry.mesh)entry.mesh.visible=!opened;
    const collider=entry.mesh?.userData?.devCollider;
    if(collider){
      if(opened)wallColliders=wallColliders.filter(box=>box!==collider);
      else if(!wallColliders.includes(collider))wallColliders.push(collider);
      rebuildWallCollisionGrid();
    }
    return true;
  }

  function devObjectControlledByLever(objectId){
    if(!objectId||!mapRuntime)return false;
    for(const room of mapRuntime.nodes.values())for(const candidate of room.objects||[]){
      const targets=[candidate.targetObjectId,...(Array.isArray(candidate.targetObjectIds)?candidate.targetObjectIds:[])].map(targetId=>String(targetId||'').trim());
      if(candidate.enabled!==false&&candidate.type==='lever'&&targets.includes(objectId))return true;
    }
    return false;
  }

  function devObjectRequirementsMet(object){
    const requiredIds=Array.isArray(object?.requiresObjectIds)?object.requiresObjectIds.map(requiredId=>String(requiredId||'').trim()).filter(Boolean):[];
    const allMet=requiredIds.every(requiredId=>{
      const interaction=mapRuntime?.devObjects.get(requiredId);if(!interaction)return false;
      return interaction.used===true||interaction.unlocked===true||interaction.object?.opened===true;
    });
    const alternativeIds=Array.isArray(object?.requiresAnyObjectIds)?object.requiresAnyObjectIds.map(requiredId=>String(requiredId||'').trim()).filter(Boolean):[];
    const alternativeCount=Math.max(1,Math.min(alternativeIds.length||1,Math.floor(Number(object?.requiresAnyCount)||1)));
    const anyMet=!alternativeIds.length||alternativeIds.filter(requiredId=>{const interaction=mapRuntime?.devObjects.get(requiredId);return !!interaction&&(interaction.used===true||interaction.unlocked===true||interaction.object?.opened===true);}).length>=alternativeCount;
    return allMet&&anyMet;
  }

  function devObjectLockedByRequirements(object){
    return !devObjectRequirementsMet(object);
  }

  function devRequirementHint(object){
    const nameFor=id=>{const interaction=mapRuntime?.devObjects.get(id);return interaction?.object?.name||interaction?.label||id;};
    const required=Array.isArray(object?.requiresObjectIds)?object.requiresObjectIds.map(id=>String(id||'').trim()).filter(Boolean):[];
    const alternatives=Array.isArray(object?.requiresAnyObjectIds)?object.requiresAnyObjectIds.map(id=>String(id||'').trim()).filter(Boolean):[];
    const parts=[];
    if(required.length)parts.push('сначала: '+required.map(nameFor).join(', '));
    if(alternatives.length)parts.push('нужно '+Math.max(1,Math.min(alternatives.length,Math.floor(Number(object?.requiresAnyCount)||1)))+' из: '+alternatives.map(nameFor).join(', '));
    return parts.join(' · ')||'выполните связанные события';
  }

  function spawnDevLiftObject(room,object){
    const scale=object.scale||{x:1,y:1,z:1},x=room.x+(object.x||0),z=room.z+(object.z||0),lowerY=room.y+(Number.isFinite(object.lowerY)?object.lowerY:0),upperY=Number.isFinite(object.upperY)?object.upperY:lowerY+17,width=Math.max(2,object.width||4.8);
    const group=new THREE.Group(),metal=new THREE.MeshStandardMaterial({color:0x555e61,metalness:0.72,roughness:0.52}),railMat=new THREE.MeshStandardMaterial({color:0xa8976b,metalness:0.68,roughness:0.48});
    for(const sx of [-1,1])for(const sz of [-1,1])addGuideRod(group,{x:x+sx*width/2,y:lowerY,z:z+sz*width/2},{x:x+sx*width/2,y:upperY,z:z+sz*width/2},0.14,0x9aa5a9);
    [lowerY,upperY].forEach(y=>{
      const platform=new THREE.Mesh(new THREE.BoxGeometry(width,0.32,width),metal);platform.position.set(x,y+0.55,z);platform.scale.set(scale.x||1,scale.y||1,scale.z||1);platform.castShadow=true;group.add(platform);
      for(const sx of [-1,1])for(const sz of [-1,1]){const rail=new THREE.Mesh(new THREE.BoxGeometry(0.16,2.6,0.16),railMat);rail.position.set(x+sx*width/2,y+1.85,z+sz*width/2);group.add(rail);}
    });
    group.userData={devSandbox:true,devObjectId:object.id,devRoomId:room.id};scene.add(group);envObjects.push({mesh:group});
    const target=[...mapRuntime.nodes.values()].filter(candidate=>candidate.floorIndex===room.floorIndex+1).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
    if(target){
      const interaction={type:'devTravel',devKind:'lift',object,objectId:object.id,x,z,y:lowerY,floorIndex:room.floorIndex,targetId:target.id,locked:devObjectControlledByLever(object.id)||devObjectLockedByRequirements(object),label:'ЛИФТ'};
      worldInteractables.push(interaction);mapRuntime.devObjects.set(object.id,interaction);
    }
  }

  function spawnDevStairObject(room,object){
    const scale=object.scale||{x:1,y:1,z:1},x=room.x+(object.x||0),z=room.z+(object.z||0),lowerY=room.y+(Number.isFinite(object.lowerY)?object.lowerY:0),upperY=Number.isFinite(object.upperY)?object.upperY:lowerY+17,run=Math.max(2,object.run||28),width=Math.max(1,object.width||4.8),axis=object.axis||'z';
    if(typeof addWalkableStaircase==='function'){
      addWalkableStaircase(x,z,lowerY,upperY,run,width,object.variant==='rope'?'rope':'stone');
      const last=stairs[stairs.length-1];if(last){last.devObjectId=object.id;last.devScale=scale;last.axis=axis;last.rotationY=axis==='x'?Math.PI/2:0;}
    }else{
      const material=new THREE.MeshStandardMaterial({color:0x3d3a40,roughness:0.9}),group=new THREE.Group(),count=Math.ceil(run/1.05);
      for(let i=0;i<count;i++){const step=new THREE.Mesh(new THREE.BoxGeometry(width,0.22,Math.max(0.45,run/count-0.08)),material);step.position.set(0,(i+1)*(upperY-lowerY)/count-0.1,(i+0.5)*run/count);group.add(step);}
      group.position.set(x,lowerY,z);group.rotation.y=axis==='x'?Math.PI/2:0;group.scale.set(scale.x||1,scale.y||1,scale.z||1);scene.add(group);envObjects.push({mesh:group});
    }
    const target=[...mapRuntime.nodes.values()].filter(candidate=>candidate.floorIndex===room.floorIndex+1).sort((a,b)=>Math.hypot(a.x-x,a.z-(z+run))-Math.hypot(b.x-x,b.z-(z+run)))[0];
    if(target)worldInteractables.push({type:'devTravel',devKind:'stair',x:x+(axis==='x'?run:0),z:z+(axis==='z'?run:0),y:lowerY,floorIndex:room.floorIndex,targetId:target.id,label:'ЛЕСТНИЦА'});
  }

  function spawnDevLevelObjects(room){
    (room.objects||[]).filter(object=>object&&object.enabled!==false).forEach(object=>{
      const type=String(object.type||'decoration'),amount=Math.max(1,Math.min(24,Number(object.amount)||1));
      if(type==='enemy'||type==='boss'){
        const enemyType=object.enemyType||'goblin';
        for(let i=0;i<amount;i++){
          const angle=i*Math.PI*2/amount,ox=(object.x||0)+Math.cos(angle)*(amount>1?2:0),oz=(object.z||0)+Math.sin(angle)*(amount>1?2:0);
          if(type==='boss')spawnBoss(object.name||'DEV БОСС',room.x+ox,room.z+oz,room.y,(object.rotation||0)*Math.PI/180);
          else spawnEnemy(enemyType,room.x+ox,room.z+oz,room.y,(object.rotation||0)*Math.PI/180);
          const created=enemies[enemies.length-1];if(created){created.devRoomId=room.id;created.devObjectId=object.id;created.devScale=object.scale||{x:1,y:1,z:1};created.mesh.scale.set(created.devScale.x||1,created.devScale.y||1,created.devScale.z||1);}
        }return;
      }
      if(type==='lantern'){spawnLantern(room.x+(object.x||0),room.z+(object.z||0),false,room.y+(object.y||0));return;}
      if(type==='stair'){spawnDevStairObject(room,object);return;}
      if(type==='lift'){spawnDevLiftObject(room,object);return;}
      if(type==='rope'){spawnDevStairObject(room,{...object,type:'stair',variant:'rope'});return;}
      let mesh,material;
      if(type==='blood-puddle'){
        material=new THREE.MeshStandardMaterial({color:0x260b0d,roughness:0.3,metalness:0.1,transparent:true,opacity:0.78,depthWrite:false});mesh=new THREE.Mesh(new THREE.CircleGeometry(1.5,24),material);mesh.rotation.x=-Math.PI/2;
      }else if(type==='bat'){
        material=getMaterial(0x17131b,0.9);mesh=new THREE.Group();mesh.add(new THREE.Mesh(new THREE.SphereGeometry(0.35,8,6),material));for(const side of [-1,1]){const wing=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.55),material);wing.position.x=side*0.45;wing.rotation.y=side*0.35;mesh.add(wing);}
      }else if(type==='bench'){
        material=getMaterial(0x4b3023,0.9);mesh=new THREE.Mesh(new THREE.BoxGeometry(2.8,0.35,0.7),material);mesh.position.y=1.2;
      }else if(type==='barrel'){
        material=getMaterial(0x49352a,0.86);mesh=new THREE.Mesh(new THREE.CylinderGeometry(0.65,0.7,1.5,12),material);mesh.position.y=0.75;
      }else if(type==='crate'){
        material=getMaterial(0x5a3f28,0.9);mesh=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.5,1.5),material);mesh.position.y=0.75;
      }else if(type==='item'){
        material=new THREE.MeshStandardMaterial({color:0xd4ad4f,emissive:0x6a3c08,emissiveIntensity:0.35,metalness:0.4,roughness:0.35});mesh=new THREE.Mesh(new THREE.OctahedronGeometry(0.6,0),material);mesh.position.y=0.8;
      }else if(type==='key'){
        material=new THREE.MeshStandardMaterial({color:0xe0b84f,emissive:0x6a4508,emissiveIntensity:0.42,metalness:0.82,roughness:0.28});mesh=new THREE.Group();
        const ring=new THREE.Mesh(new THREE.TorusGeometry(0.38,0.1,8,16),material);ring.rotation.x=Math.PI/2;ring.position.y=0.72;mesh.add(ring);
        const shaft=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.12,0.82),material);shaft.position.set(0,0.72,0.55);mesh.add(shaft);
        const tooth=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.12,0.18),material);tooth.position.set(0,0.72,0.88);mesh.add(tooth);
      }else if(type==='trap'){
        material=new THREE.MeshStandardMaterial({color:0xb43d45,emissive:0x4a0d12,emissiveIntensity:0.35,metalness:0.48,roughness:0.4});mesh=new THREE.Group();
        for(const x of [-0.55,0,0.55]){const spike=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.9,8),material);spike.position.set(x,0.45,0);mesh.add(spike);}
      }else if(type==='chest'){
        material=getMaterial(0x8d6338,0.82,0.16);mesh=new THREE.Group();
        const body=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.85,1.05),material);body.position.y=0.48;mesh.add(body);
        const lid=new THREE.Mesh(new THREE.BoxGeometry(1.68,0.18,1.12),material);lid.position.y=0.98;mesh.add(lid);
      }else if(type==='lever'){
        const metal=new THREE.MeshStandardMaterial({color:0x534631,metalness:0.78,roughness:0.36}),brass=new THREE.MeshStandardMaterial({color:0x9b783f,metalness:0.82,roughness:0.3});mesh=new THREE.Group();
        const base=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.34,0.25,10),metal);base.position.y=0.13;mesh.add(base);
        const post=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,0.92,8),metal);post.position.y=0.68;mesh.add(post);
        const handle=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.72,0.18),brass);handle.position.set(0.22,0.88,0);handle.rotation.z=-0.48;mesh.add(handle);
      }else if(type==='door'&&object.variant==='locked-shortcut'){
        material=getMaterial(0x6d9c65,0.7,0.35);mesh=new THREE.Mesh(new THREE.BoxGeometry(5.6,4.6,0.35),material);mesh.position.y=2.3;
        const target=mapRuntime.nodes.get(object.toRoomId)||mapRuntime.nodes.get(object.fromRoomId);
        if(target){
          const interaction={type:'devShortcut',object,objectId:object.id,x:room.x+(object.x||0),z:room.z+(object.z||0),y:room.y,fromId:room.id,toId:target.id,locked:devObjectControlledByLever(object.id)||devObjectLockedByRequirements(object),label:'ШОРТКАТ'};
          worldInteractables.push(interaction);mapRuntime.devObjects.set(object.id,interaction);
        }
      }else if(type==='door'){
        material=getMaterial(0x765038,0.76,0.28);mesh=new THREE.Mesh(new THREE.BoxGeometry(Math.max(2,object.width||5.4),Math.max(2,object.height||4.6),Math.max(0.24,object.depth||0.35)),material);mesh.position.y=Math.max(1,Number(object.height||4.6)/2);
      }else{
        material=getMaterial(0x6c7170,0.85);mesh=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),material);
      }
      addDevObjectMesh(room,object,mesh,!!object.collidable);
      if(type==='chest'||type==='lever'||type==='item'||type==='key'||type==='trap'||(type==='door'&&object.variant!=='locked-shortcut')){
        const interaction={type:'devObject',object,mesh,roomId:room.id,x:room.x+(object.x||0),z:room.z+(object.z||0),y:room.y+(object.y||0),used:false,
          label:type==='chest'?'ОТКРЫТЬ СУНДУК':type==='lever'?'АКТИВИРОВАТЬ РЫЧАГ':type==='item'?'ПОДОБРАТЬ ПРЕДМЕТ':type==='key'?'ПОДОБРАТЬ КЛЮЧ':type==='trap'?'АКТИВИРОВАТЬ ЛОВУШКУ':'ОТКРЫТЬ ДВЕРЬ'};
        worldInteractables.push(interaction);mapRuntime.devObjects.set(object.id,interaction);
      }
    });
  }

  function openDevBossGate(room){
    const gate=mapRuntime?.gates.get(room.id);if(!gate||gate.opened)return;
    gate.opened=true;scene.remove(gate.mesh);wallColliders=wallColliders.filter(box=>box!==gate.box);rebuildWallCollisionGrid();
    if(gate.interactable)gate.interactable.unlocked=true;
    unlockedFloor=Math.max(unlockedFloor,Math.min(4,room.floorIndex+1));
    if(room.floorIndex===4&&room.areaId==='f4'&&mapRuntime.finalAccessGate&&!mapRuntime.finalAccessGate.opened){
      mapRuntime.finalAccessGate.opened=true;scene.remove(mapRuntime.finalAccessGate.mesh);
      wallColliders=wallColliders.filter(box=>box!==mapRuntime.finalAccessGate.box);rebuildWallCollisionGrid();
    }
  }
  function onDevSandboxBossDefeated(enemy){
    if(!window.devSandboxActive||!mapRuntime||!enemy||!enemy.devRoomId)return;
    const room=mapRuntime.nodes.get(enemy.devRoomId);if(!room)return;
    openDevBossGate(room);saveDevProgress();
    if(room&&room.areaId==='final'){
      notify('ФИНАЛЬНЫЙ БОСС ПОБЕЖДЁН · НОВАЯ ОХОТА В ПЕСОЧНИЦЕ');
      setTimeout(()=>{
        if(!window.devSandboxActive||!snapshot||!gameData)return;
        try{
          Object.assign(player,cloneJSON(snapshot.player));player.isDead=false;player.isAttacking=false;player.isDodging=false;player.isCharging=false;
          player.respawnPoint=null;buildLevelFromJSON(gameData);notify('NEW GAME · ТЕСТОВЫЙ МАРШРУТ НАЧАТ ЗАНОВО');
        }catch(error){console.error('[BB dev map] Не удалось запустить новую песочничную охоту:',error);}
      },3500);
    } else notify('БОСС ПОБЕЖДЁН — ДВЕРЬ ОТКРЫТА');
  }
  function handleDevSandboxInteraction(item){
    if(!window.devSandboxActive||!item)return false;
    if(item.type==='devTravel'){
      if(item.object&&!devObjectRequirementsMet(item.object)){notify('ОБЪЕКТ ЗАПЕРТ — ВЫПОЛНИТЕ ПРЕДЫДУЩИЕ СОБЫТИЯ. Подсказка: '+devRequirementHint(item.object)+'.');return true;}
      if(item.locked){notify('ЛИФТ ЗАПЕРТ — АКТИВИРУЙТЕ СВЯЗАННЫЙ РЫЧАГ. Подсказка: найдите рычаг, управляющий этим лифтом.');return true;}
      if(item.floorIndex>unlockedFloor){notify('ПОДЪЁМ ЗАПЕЧАТАН — ПОБЕДИТЕ БОССА ПРЕДЫДУЩЕГО ЭТАЖА. Подсказка: сначала зачистите предыдущий этаж.');return true;}
      const target=mapRuntime.nodes.get(item.targetId);if(!target)return true;
      hunter.position.set(target.x,target.y,target.z);currentFloorIndex=target.floorIndex;player.respawnPoint={x:target.x,y:target.y,z:target.z,loc:0,floor:target.floorIndex,floorIndex:target.floorIndex,roomId:target.id};
      updateDevSandboxLocationLabel(true);notify(item.label+': '+target.name);return true;
    }
    if(item.type==='devShortcut'){
      if(item.object&&!devObjectRequirementsMet(item.object)){notify('ШОРТКАТ ЗАПЕРТ — ВЫПОЛНИТЕ ПРЕДЫДУЩИЕ СОБЫТИЯ. Подсказка: '+devRequirementHint(item.object)+'.');return true;}
      if(item.locked){notify('ШОРТКАТ ЗАПЕРТ — АКТИВИРУЙТЕ СВЯЗАННЫЙ РЫЧАГ. Подсказка: найдите связанный рычаг.');return true;}
      const target=mapRuntime.nodes.get(item.toId);if(!target)return true;
      hunter.position.set(target.x,target.y,target.z);currentFloorIndex=target.floorIndex;notify('ОДНОСТОРОННИЙ ШОРТКАТ → '+target.name);updateDevSandboxLocationLabel(true);return true;
    }
    if(item.type==='devBossExit'){
      const gate=mapRuntime.gates.get(item.roomId);if(!gate||!gate.opened){notify('ДВЕРЬ ЗАПЕРТА — ПОБЕДИТЕ БОССА. Подсказка: сначала победите босса этой комнаты.');return true;}
      if(item.final){notify('ТЕСТОВЫЙ МАРШРУТ ЗАВЕРШЁН · СЮЖЕТНАЯ КАМПАНИЯ НЕ ИЗМЕНЕНА');return true;}
      const target=mapRuntime.nodes.get(item.targetId);if(target){hunter.position.set(target.x,target.y,target.z);currentFloorIndex=target.floorIndex;player.respawnPoint={x:target.x,y:target.y,z:target.z,loc:0,floor:target.floorIndex,floorIndex:target.floorIndex,roomId:target.id};updateDevSandboxLocationLabel(true);notify('ПЕРЕХОД ОТКРЫТ: '+target.name);}return true;
    }
    if(item.type==='devObject'){
      const object=item.object,type=String(object?.type||'');
      if(!devObjectRequirementsMet(object)){notify('ОБЪЕКТ ЗАПЕРТ — ВЫПОЛНИТЕ ПРЕДЫДУЩИЕ СОБЫТИЯ. Подсказка: '+devRequirementHint(object)+'.');return true;}
      if(item.used&&type!=='door')return true;
      if(type==='chest'){
        item.used=true;object.enabled=false;
        invalidateDevEventReport();
        if(item.mesh?.children?.[1]){item.mesh.children[1].rotation.x=-0.72;item.mesh.children[1].position.y=1.18;}
        notify('СУНДУК ОТКРЫТ · ТЕСТОВЫЙ ОБЪЕКТ. Подсказка: связанные prerequisites выполнены.');
      }else if(type==='lever'){
        item.used=true;object.enabled=false;
        invalidateDevEventReport();
        item.mesh?.traverse?.(child=>{if(child.material?.color)child.material.color.setHex(0x44bb66);});
        const targetIds=[object.targetObjectId,...(Array.isArray(object.targetObjectIds)?object.targetObjectIds:[])].map(targetId=>String(targetId||'').trim()).filter((targetId,index,all)=>!!targetId&&all.indexOf(targetId)===index);
        const targets=targetIds.map(targetId=>mapRuntime.devObjects.get(targetId)).filter(Boolean);let unlocked=0;
        targets.forEach(target=>{
          if(target.type==='devTravel'||target.type==='devShortcut'){
            target.locked=false;target.unlocked=true;if(target.object)target.object.locked=false;
            (target.linkedInteractions||[]).forEach(linked=>{linked.locked=false;if(linked.object)linked.object.locked=false;});unlocked++;
          }else if(target.object?.type==='door'){
            target.object.locked=false;setDevDoorState(target,true);unlocked++;
          }
        });
        if(unlocked)notify(unlocked>1?'ЦЕЛИ РЫЧАГА РАЗБЛОКИРОВАНЫ · DEV':'ЦЕЛЬ РЫЧАГА РАЗБЛОКИРОВАНА · DEV');
        else notify('РЫЧАГ АКТИВИРОВАН · ТЕСТОВЫЙ ОБЪЕКТ');
      }else if(type==='item'){
        item.used=true;object.enabled=false;if(item.mesh)item.mesh.visible=false;invalidateDevEventReport();
        notify('ПРЕДМЕТ ПОДОБРАН · ТЕСТОВЫЙ ОБЪЕКТ');
      }else if(type==='key'){
        item.used=true;object.enabled=false;if(item.mesh)item.mesh.visible=false;invalidateDevEventReport();
        notify('КЛЮЧ ПОДОБРАН · ТЕСТОВЫЙ ОБЪЕКТ. Подсказка: теперь доступны объекты, требующие этот ключ.');
      }else if(type==='trap'){
        item.used=true;invalidateDevEventReport();
        item.mesh?.traverse?.(child=>{if(child.material?.color)child.material.color.setHex(0x555555);});
        notify('ЛОВУШКА СРАБОТАЛА · ТЕСТОВЫЙ ОБЪЕКТ. Подсказка: повторная активация не требуется.');
      }else if(type==='door'){
        if(object.locked===true&&!object.opened){notify('ДВЕРЬ ЗАПЕРТА · ТЕСТОВЫЙ ОБЪЕКТ. Подсказка: найдите рычаг или выполните prerequisite.');return true;}
        setDevDoorState(item,object.opened!==true);
        notify(object.opened?'ДВЕРЬ ОТКРЫТА · ТЕСТОВЫЙ ОБЪЕКТ':'ДВЕРЬ ЗАКРЫТА · ТЕСТОВЫЙ ОБЪЕКТ');
      }
      return true;
    }
    if(item.type==='devItem'){
      if(item.item.type==='vial'){
        const vialGain=addVials(item.item.amount);
        if(vialGain.rejected)notify('СКЛАД ПЕРЕПОЛНЕН — ЧАСТЬ ФЛАКОНОВ НЕ ПРИНЯТА');
        else if(vialGain.stored)notify('ПОДОБРАНО: '+item.item.label+' · '+vialGain.stored+' НА СКЛАД');
      }
      else if(item.item.type==='bullet')player.bullets=Math.min(player.maxBullets,player.bullets+item.item.amount);
      else player.bloodShards+=item.item.amount;
      scene.remove(item.mesh);disposeTransientEffectResources(item.mesh);
      worldInteractables=worldInteractables.filter(other=>other!==item);notify('ПОДОБРАНО: '+item.item.label);updateHUD();return true;
    }
    return false;
  }
  function getDevSandboxFloorHeightAt(x,z,currentY,previousZ){
    if(!window.devSandboxActive||!mapRuntime)return null;
    let best=null,bestDelta=Infinity;
    mapRuntime.floorSurfaces.forEach(surface=>{
      if(x<surface.minX-0.1||x>surface.maxX+0.1||z<surface.minZ-0.1||z>surface.maxZ+0.1)return;
      const delta=Math.abs(surface.y-currentY);if(surface.y<=currentY+0.65&&surface.y>=currentY-1.35&&delta<bestDelta){best=surface.y;bestDelta=delta;}
    });
    if(best!==null)return best;
    return currentY;
  }
  function findDevFloorIndex(y){let best=0,delta=Infinity;LEVEL_Y.forEach((v,i)=>{const d=Math.abs(y-v);if(d<delta){delta=d;best=i;}});return best;}
  function updateDevSandboxLocationLabel(show){
    if(!window.devSandboxActive||!hunter||!mapRuntime)return;
    const floor=findDevFloorIndex(hunter.position.y),room=[...mapRuntime.nodes.values()].filter(r=>r.floorIndex===floor).sort((a,b)=>Math.hypot(a.x-hunter.position.x,a.z-hunter.position.z)-Math.hypot(b.x-hunter.position.x,b.z-hunter.position.z))[0];
    currentFloorIndex=floor;
    const title=room?room.name:'Переход';$('locName').textContent='DEV MAP · '+(room?room.areaId.toUpperCase():'')+' · '+title;
    if(show){$('locName').classList.remove('show');void $('locName').offsetWidth;$('locName').classList.add('show');}
  }
  function teleportDevToTarget(targetId){
    if(!window.devSandboxActive||!mapRuntime?.loaded||!hunter){notify?.('СНАЧАЛА ЗАПУСТИТЕ DEV-КАРТУ');return false;}
    const value=String(targetId||''),separator=value.indexOf(':'),kind=separator>=0?value.slice(0,separator):'',id=separator>=0?value.slice(separator+1):value;
    let target=kind==='room'?mapRuntime.nodes.get(id):kind==='object'?mapRuntime.devObjects.get(id):null;
    if(!target){statusMessage='Цель телепортации не найдена: '+id;renderSandboxSettings();return false;}
    const x=Number(target.x),z=Number(target.z),y=Number(target.y)||0;
    if(![x,y,z].every(Number.isFinite))return false;
    hunter.position.set(x,y,z);hunter.rotation.set(0,Math.PI,0);currentFloorIndex=target.floorIndex??findDevFloorIndex(y);
    player.isDead=false;player.respawnPoint={x,y,z,loc:0,floor:currentFloorIndex,floorIndex:currentFloorIndex,roomId:kind==='room'?target.id:target.roomId};
    camera.position.set(x,y+Math.max(6,cameraHeight),z+cameraDistance);camera.lookAt(x,y+2.4,z);
    updateDevSandboxLocationLabel(true);$('settingsMenu')?.classList.remove('active');
    notify(kind==='room'?'ТЕЛЕПОРТ К КОМНАТЕ · DEV':'ТЕЛЕПОРТ К ОБЪЕКТУ · DEV');return true;
  }
  function populateDevTestTargets(){
    const select=$('devTestTarget');if(!select)return;
    const previous=select.value;select.innerHTML='';
    const empty=document.createElement('option');empty.value='';empty.textContent='Выберите комнату или объект…';select.appendChild(empty);
    if(mapRuntime?.loaded){
      [...mapRuntime.nodes.values()].sort((a,b)=>String(a.name).localeCompare(String(b.name),'ru')).forEach(room=>{const option=document.createElement('option');option.value='room:'+room.id;option.textContent='Комната · '+(room.name||room.id);select.appendChild(option);});
      [...mapRuntime.devObjects.entries()].sort((a,b)=>String(a[1].label||a[0]).localeCompare(String(b[1].label||b[0]),'ru')).forEach(([id,object])=>{const option=document.createElement('option');option.value='object:'+id;option.textContent='Объект · '+(object.object?.name||object.label||id)+' · '+id;select.appendChild(option);});
    }
    if([...select.options].some(option=>option.value===previous))select.value=previous;
  }
  function devEventReport(){
    if(!window.devSandboxActive||!mapRuntime?.loaded)return 'Запустите dev-карту, чтобы увидеть состояние событий.';
    if(devEventReportCache.runtime===mapRuntime&&devEventReportCache.revision===devEventReportRevision)return devEventReportCache.text;
    const entries=new Map();
    mapRuntime.nodes.forEach(room=>(room.objects||[]).forEach(object=>{
      const type=String(object.type||'');
      if(object.id&&(object.requiresObjectIds?.length||object.requiresAnyObjectIds?.length||['chest','lever','item','key','trap','door','lift','rope','stair'].includes(type)))entries.set(object.id,{object,room});
    }));
    const counts={done:0,ready:0,blocked:0};const lines=[];
    entries.forEach(({object,room},id)=>{
      const interaction=mapRuntime.devObjects.get(id),requiredIds=Array.isArray(object.requiresObjectIds)?object.requiresObjectIds.map(requiredId=>String(requiredId||'').trim()).filter(Boolean):[],alternativeIds=Array.isArray(object.requiresAnyObjectIds)?object.requiresAnyObjectIds.map(requiredId=>String(requiredId||'').trim()).filter(Boolean):[];
      const unmet=requiredIds.filter(requiredId=>{const prerequisite=mapRuntime.devObjects.get(requiredId);return !prerequisite||(prerequisite.used!==true&&prerequisite.unlocked!==true&&prerequisite.object?.opened!==true);});
      const alternativeCount=Math.max(1,Math.min(alternativeIds.length||1,Math.floor(Number(object.requiresAnyCount)||1)));
      const alternativeMet=!alternativeIds.length||alternativeIds.filter(requiredId=>{const prerequisite=mapRuntime.devObjects.get(requiredId);return !!prerequisite&&(prerequisite.used===true||prerequisite.unlocked===true||prerequisite.object?.opened===true);}).length>=alternativeCount;
      const completed=!!interaction&&(interaction.used===true||interaction.unlocked===true||interaction.object?.opened===true);
      const blocked=!completed&&(unmet.length>0||!alternativeMet||interaction?.locked===true||object.locked===true);
      const state=completed?'ВЫПОЛНЕНО':blocked?'ЗАБЛОКИРОВАНО':'ДОСТУПНО';counts[completed?'done':blocked?'blocked':'ready']++;
      const suffix=[unmet.length?'требует: '+unmet.join(', '):'',alternativeIds.length&&!alternativeMet?'нужно '+alternativeCount+' из: '+alternativeIds.join(', '):''].filter(Boolean).join(' · ');
      lines.push(`${state} · ${object.name||id} [${id}] · ${room.name||room.id}${suffix}`);
      if(object.type==='lever'){
        const targetIds=[object.targetObjectId,...(Array.isArray(object.targetObjectIds)?object.targetObjectIds:[])].map(targetId=>String(targetId||'').trim()).filter((targetId,index,all)=>!!targetId&&all.indexOf(targetId)===index);
        if(targetIds.length)lines.push('  цели рычага: '+targetIds.map(targetId=>{const target=mapRuntime.devObjects.get(targetId);return `${targetId}=${target?.unlocked===true?'разблокирована':'закрыта'}`;}).join(', '));
      }
    });
    lines.sort((a,b)=>a.localeCompare(b,'ru'));
    const text=`СОБЫТИЯ DEV · выполнено: ${counts.done} · доступно: ${counts.ready} · заблокировано: ${counts.blocked}\n${lines.length?lines.join('\n'):'Интерактивных событий на карте не найдено.'}`;
    devEventReportCache={runtime:mapRuntime,revision:devEventReportRevision,text};return text;
  }
  function renderDevEventReport(){const report=$('devEventReport');if(report)report.textContent=devEventReport();}
  function drawDevSandboxMinimap(ctx,canvas){
    if(!mapRuntime||!hunter)return false;
    const w=canvas.width,h=canvas.height,all=[...mapRuntime.nodes.values()],scale=Math.min((w-24)/Math.max(1,stageBounds.maxX-stageBounds.minX),(h-30)/Math.max(1,stageBounds.maxZ-stageBounds.minZ));
    ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,w,h);
    const ox=w/2-hunter.position.x*scale,oz=h/2-hunter.position.z*scale;
    const floor=findDevFloorIndex(hunter.position.y);
    ctx.fillStyle='#939ca2';wallColliders.forEach(box=>{if(Math.abs(box.floorY-LEVEL_Y[floor])>5)return;ctx.fillRect(box.minX*scale+ox,box.minZ*scale+oz,Math.max(1,(box.maxX-box.minX)*scale),Math.max(1,(box.maxZ-box.minZ)*scale));});
    all.filter(r=>r.floorIndex===floor).forEach(room=>{ctx.fillStyle=room.kind==='boss'?'#b65b51':'#657d86';ctx.fillRect(room.x*scale+ox-2.5,room.z*scale+oz-2.5,5,5);});
    enemies.forEach(e=>{if(Math.abs(e.floorY-LEVEL_Y[floor])>2)return;ctx.fillStyle=e.type==='boss'?'#e44b3f':'#e58848';ctx.beginPath();ctx.arc(e.mesh.position.x*scale+ox,e.mesh.position.z*scale+oz,e.type==='boss'?4:2,0,Math.PI*2);ctx.fill();});
    ctx.fillStyle='#38dd72';ctx.beginPath();ctx.arc(w/2,h/2,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d6c590';ctx.font='bold 10px Cinzel,serif';ctx.textAlign='center';ctx.fillText('ЭТАЖ '+(floor+1)+'/5',w/2,h-5);return true;
  }
  function captureCampaignState(){
    const keys=['hp','maxHp','stamina','maxStamina','level','echoes','vials','bullets','maxBullets','insight','bloodShards','weaponLevel','weaponDurability','maxWeaponDurability','stats','weaponMode','bloodGems','availableGems','ngPlus','deaths','kills','bossesKilled','tools','unlockedLocations','seenBosses','bestKills','maxCombo'];
    const data={};keys.forEach(k=>{try{data[k]=JSON.parse(JSON.stringify(player[k]));}catch(e){data[k]=player[k];}});
    return {player:data,respawnPoint:player.respawnPoint?cloneJSON(player.respawnPoint):null,position:hunter?{x:hunter.position.x,y:hunter.position.y,z:hunter.position.z,rotationX:hunter.rotation.x,rotationY:hunter.rotation.y,rotationZ:hunter.rotation.z}:null,cameraPosition:camera?{x:camera.position.x,y:camera.position.y,z:camera.position.z,rotationX:camera.rotation.x,rotationY:camera.rotation.y,rotationZ:camera.rotation.z}:null,cameraAngle,currentFloorIndex,bloodStain:typeof bloodStain!=='undefined'&&bloodStain?cloneJSON(bloodStain):null,location:currentLocation,campaignProgress:cloneJSON(campaignProgress),achievements:cloneJSON(unlockedAchievements),bestiary:cloneJSON(discoveredBestiary),perfectDodgeCount,parryCount};
  }
  function exitSandbox(reloadCampaign=true){
    if(!window.devSandboxActive&&!snapshot)return false;
    if(reloadCampaign&&snapshot&&typeof window.cancelPendingDeathRespawn==='function')window.cancelPendingDeathRespawn();
    window.devSandboxActive=false;
    if(typeof window.restoreCanonicalDungeonPreset==='function')window.restoreCanonicalDungeonPreset();
    if($('settingsMenu'))$('settingsMenu').classList.remove('active');
    if(reloadCampaign&&snapshot){
      const saved=snapshot;Object.assign(player,cloneJSON(saved.player));campaignProgress=cloneJSON(saved.campaignProgress);unlockedAchievements=cloneJSON(saved.achievements);discoveredBestiary=cloneJSON(saved.bestiary);perfectDodgeCount=saved.perfectDodgeCount;parryCount=saved.parryCount;
      if(typeof bloodStain!=='undefined')bloodStain=saved.bloodStain?cloneJSON(saved.bloodStain):null;
      currentLocation=saved.location;const loc=currentLocation;snapshot=null;loadLocation(loc);
      player.respawnPoint=saved.respawnPoint?cloneJSON(saved.respawnPoint):null;
      if(hunter&&saved.position){
        hunter.position.set(saved.position.x,saved.position.y,saved.position.z);
        hunter.rotation.set(saved.position.rotationX,saved.position.rotationY,saved.position.rotationZ);
      }
      if(camera&&saved.cameraPosition){
        camera.position.set(saved.cameraPosition.x,saved.cameraPosition.y,saved.cameraPosition.z);
        camera.rotation.set(saved.cameraPosition.rotationX,saved.cameraPosition.rotationY,saved.cameraPosition.rotationZ);
      }
      if(Number.isFinite(saved.cameraAngle))cameraAngle=saved.cameraAngle;
      if(Number.isInteger(saved.currentFloorIndex))currentFloorIndex=saved.currentFloorIndex;
      gameMode=GameMode.PLAYING;updateStageLocationLabel(true);updateHUD();startAmbient();notify('ВОЗВРАТ В СЮЖЕТНУЮ КАМПАНИЮ');
    }
    if(!reloadCampaign)snapshot=snapshot||captureCampaignState();
    return true;
  }
  async function selectDungeonPreset(presetId){
    const id=Number(presetId);
    if(!Number.isInteger(id)||id<1||id>5){statusMessage='Неизвестный игровой слот. Доступны P1–P5.';renderSandboxSettings();return;}
    if(id>=3){
      try{await applyEditorSlot(id);}
      catch(error){statusMessage='Не удалось запустить редакторский слот P'+id+': '+error.message;renderSandboxSettings();}
      return;
    }
    if(id<3){
      if(player.isDead){statusMessage='Дождитесь завершения восстановления после смерти перед запуском пресета.';renderSandboxSettings();return;}
      try{
        if(typeof window.startDungeonDevPreset!=='function')throw new Error('Загрузчик игровых пресетов ещё не готов.');
        if(!snapshot)snapshot=captureCampaignState();
        statusMessage=`Загружаю игровой Preset ${id}…`;renderSandboxSettings();
        await window.startDungeonDevPreset(id);
        statusMessage=`Preset ${id} загружен. Нажмите F9, чтобы вернуться в кампанию.`;
        if($('settingsMenu'))$('settingsMenu').classList.remove('active');
        if(typeof updateHUD==='function')updateHUD();
        if(typeof notify==='function')notify(`ИГРОВОЙ PRESET ${id} ЗАГРУЖЕН · F9 ДЛЯ ВОЗВРАТА`);
      }catch(error){
        if(snapshot)exitSandbox(true);
        statusMessage='Не удалось загрузить игровой пресет; кампания восстановлена: '+error.message;renderSandboxSettings();
        if(typeof notify==='function')notify('ОШИБКА PRESET · ВОЗВРАТ В КАМПАНИЮ');
      }
      return;
    }
  }
  function renderSandboxSettings(){
    const c=$('settingsContent');if(!c)return;
    const activePreset=Number(window.BB_ACTIVE_DUNGEON_PRESET)||0;
    const existing=c.querySelector&&c.querySelector('#devMapStatus');
    if(!existing){
      c.innerHTML='<section class="dev-map-panel"><div class="dev-map-title">ТЕСТОВАЯ КАРТА · DEV</div><p class="dev-map-status" id="devMapStatus" role="status" aria-live="polite"></p><div class="dev-map-title dev-map-title-spaced">ШТАТНЫЕ ПРЕСЕТЫ ПАУЧЬЕГО ЗАМКА</div><div class="dev-map-actions dev-world-presets"><button type="button" data-dev-dungeon-preset="1" class="'+(activePreset===1?'primary':'')+'">P1 · ИГРОВОЙ КАНОН</button><button type="button" data-dev-dungeon-preset="2" class="'+(activePreset===2?'primary':'')+'">P2 · ИГРОВОЙ МАРШРУТ</button></div><p class="dev-map-note">P1/P2 — встроенные runtime-карты Паучьего замка. Они не перезаписываются редактором.</p><div class="dev-map-title dev-map-title-spaced">РЕДАКТОРСКИЕ СЛОТЫ P1–P5</div><p class="dev-map-note">Редактор карты открывается внутри игры. Каждый редакторский слот хранится отдельно и запускается как тестовая 3D-карта; редакторские данные не изменяют штатные runtime-файлы P1/P2.</p><div class="dev-map-actions dev-world-presets"><button type="button" data-dev-dungeon-preset="3">P3 · РЕДАКТОР</button><button type="button" data-dev-dungeon-preset="4">P4 · РЕДАКТОР</button><button type="button" data-dev-dungeon-preset="5">P5 · РЕДАКТОР</button></div><div class="dev-map-actions"><button type="button" id="devMapEditorToggle" class="primary">ОТКРЫТЬ РЕДАКТОР КАРТЫ</button><button type="button" id="devMapEditorApply">ПРИМЕНИТЬ РЕДАКТОРСКИЙ P1</button></div><div id="devMapEditorWrap" class="dev-map-editor-frame-wrap" hidden><iframe id="devMapEditorFrame" title="Встроенный редактор карт Bloodborne" loading="lazy" referrerpolicy="same-origin"></iframe></div><div class="dev-map-title dev-map-title-spaced">БЫСТРОЕ ТЕСТИРОВАНИЕ</div><p class="dev-map-note">Телепортируйтесь к комнате или dev-объекту, чтобы проверять геометрию и цепочки событий без долгого перехода по карте.</p><div class="dev-map-actions"><select id="devTestTarget" aria-label="Цель телепортации"></select><button type="button" id="devTestTeleport" class="primary">ТЕЛЕПОРТ К ЦЕЛИ</button></div><div class="dev-map-title dev-map-title-spaced">ОТЧЁТ СОБЫТИЙ</div><button type="button" id="devEventReportRefresh">ОБНОВИТЬ ОТЧЁТ СОБЫТИЙ</button><pre id="devEventReport" class="dev-event-report"></pre><div class="dev-map-actions dev-map-actions-spaced"><button type="button" id="devDungeonExit" class="primary">ВЕРНУТЬСЯ В КАМПАНИЮ · F9</button><button type="button" id="devMapClearProgress">СБРОСИТЬ ЗАЧИСТКУ КОМНАТ</button><button type="button" id="devMapResetEvents">СБРОСИТЬ СОБЫТИЯ И ПЕРЕЗАПУСТИТЬ DEV</button></div><details class="dev-map-legacy"><summary>Legacy-адаптер · импорт старых данных</summary><div class="dev-map-actions"><button type="button" id="devMapLoad">ЗАГРУЗИТЬ LEGACY MAP</button><button type="button" id="devMapApply" class="primary">ПРИМЕНИТЬ LEGACY</button></div><p class="dev-map-note">Для совместимости читается bb-map-editor-v1 или assets/maps/editor/level.json; новые карты сохраняются раздельно по слотам P1–P5.</p></details></section>';
      document.querySelector('.settings-panel')?.classList.add('dev-editor-expanded');
      c.querySelectorAll('[data-dev-dungeon-preset]').forEach(button=>button.addEventListener('click',()=>selectDungeonPreset(button.dataset.devDungeonPreset)));
      $('devDungeonExit')?.addEventListener('click',()=>exitSandbox(true));
      $('devTestTeleport')?.addEventListener('click',()=>teleportDevToTarget($('devTestTarget')?.value));
      $('devEventReportRefresh')?.addEventListener('click',renderDevEventReport);
      $('devMapClearProgress')?.addEventListener('click',clearDevRoomProgress);
      $('devMapResetEvents')?.addEventListener('click',resetDevEventProgress);
      $('devMapLoad')?.addEventListener('click',async()=>{try{statusMessage='Загружаю legacy-карту…';renderSandboxSettings();await loadEditorMap();renderSandboxSettings();}catch(e){statusMessage='Ошибка загрузки: '+e.message;renderSandboxSettings();}});
      $('devMapApply')?.addEventListener('click',()=>{try{if(!gameData)throw new Error('Сначала загрузите карту.');applyInProgress=true;buildLevelFromJSON(gameData);}catch(e){statusMessage='Ошибка сборки: '+e.message;console.error('[BB dev map]',e);renderSandboxSettings();}finally{applyInProgress=false;}});
      $('devMapEditorToggle')?.addEventListener('click',()=>{
        const wrap=$('devMapEditorWrap'),frame=$('devMapEditorFrame');if(!wrap||!frame)return;
        wrap.hidden=!wrap.hidden;
        if(!wrap.hidden&&!frame.dataset.loaded){frame.addEventListener('load',()=>{frame.dataset.loaded='true';sendEditorSlotInit(frame,selectedEditorSlot);},{once:true});frame.src=assetUrl(GameAssets.editor.document)+'&embedded=1';}
      });
      $('devMapEditorApply')?.addEventListener('click',async()=>{try{await applyEditorSlot(selectedEditorSlot);}catch(error){statusMessage='Ошибка применения редакторского P'+selectedEditorSlot+': '+error.message;renderSandboxSettings();}});
      window.addEventListener('message',event=>{
        const frame=$('devMapEditorFrame');if(!frame||event.source!==frame.contentWindow||event.origin!==window.location.origin)return;
        const message=event.data;if(!message||message.channel!=='bb-map-editor')return;
        if(message.type==='BB_MAP_EDITOR_READY'){sendEditorSlotInit(frame,selectedEditorSlot);return;}
        if(message.type==='BB_MAP_EDITOR_SELECT_SLOT'||message.type==='BB_MAP_EDITOR_REQUEST_SLOT'){
          const slot=Number(message.slot);if(!Number.isInteger(slot)||slot<1||slot>5)return;
          selectedEditorSlot=slot;const apply=$('devMapEditorApply');if(apply)apply.textContent='ПРИМЕНИТЬ РЕДАКТОРСКИЙ P'+slot;
          sendEditorSlotInit(frame,slot);return;
        }
        if(message.type==='BB_MAP_EDITOR_SAVE'){
          try{saveEditorSlotMap(message.slot,message.map);const apply=$('devMapEditorApply');if(apply)apply.textContent='ПРИМЕНИТЬ РЕДАКТОРСКИЙ P'+selectedEditorSlot;const status=$('devMapStatus');if(status)status.textContent=statusMessage+' Источник: '+sourceLabel+'.';}
          catch(error){statusMessage='Сохранение редакторского слота отклонено: '+error.message;const status=$('devMapStatus');if(status)status.textContent=statusMessage;}
          return;
        }
        if(message.type==='BB_MAP_EDITOR_APPLY'){
          applyEditorSlot(message.slot,message.map).catch(error=>{statusMessage='Ошибка запуска редакторского слота: '+error.message;renderSandboxSettings();});
        }
      });
    }
    const status=$('devMapStatus');if(status)status.textContent=statusMessage+(sourceLabel?' Источник: '+sourceLabel+'.':'');
    const apply=$('devMapEditorApply');if(apply)apply.textContent='ПРИМЕНИТЬ РЕДАКТОРСКИЙ P'+selectedEditorSlot;
    populateDevTestTargets();
    renderDevEventReport();
  }
  function hexBytes(hex){
    const bytes=new Uint8Array(hex.length/2);
    for(let i=0;i<bytes.length;i++)bytes[i]=parseInt(hex.slice(i*2,i*2+2),16);
    return bytes;
  }
  async function verifyDevPassword(password){
    const subtle=window.crypto&&window.crypto.subtle;
    if(!subtle)throw new Error('Проверка пароля недоступна в этом браузере.');
    const key=await subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
    const derived=await subtle.deriveBits({name:'PBKDF2',salt:hexBytes(DEV_PASSWORD_SALT),iterations:DEV_PASSWORD_ITERATIONS,hash:'SHA-256'},key,256);
    const actual=Array.from(new Uint8Array(derived),byte=>byte.toString(16).padStart(2,'0')).join('');
    let difference=actual.length^DEV_PASSWORD_HASH.length;
    for(let i=0;i<Math.max(actual.length,DEV_PASSWORD_HASH.length);i++)difference|=(actual.charCodeAt(i)||0)^(DEV_PASSWORD_HASH.charCodeAt(i)||0);
    return difference===0;
  }
  function showDevAuthDialog(){
    const overlay=$('devAuthOverlay'),input=$('devPasswordInput'),submit=$('devAuthSubmit'),status=$('devAuthStatus');
    if(!overlay||!input||!submit||!status){if(typeof notify==='function')notify('ОШИБКА: НЕ НАЙДЕНО ОКНО ВХОДА DEV');return;}
    overlay.hidden=false;
    if(devPasswordLocked){
      input.value='';input.disabled=true;submit.disabled=true;
      status.textContent='ВХОД ЗАБЛОКИРОВАН ДО ПЕРЕЗАГРУЗКИ СТРАНИЦЫ.';
    }else{
      input.disabled=false;submit.disabled=devPasswordVerificationPending;
      status.textContent='Введите пароль. Осталось попыток: '+(DEV_MAX_PASSWORD_ATTEMPTS-devPasswordAttempts)+'.';
      if(!devPasswordVerificationPending)input.focus();
    }
  }
  function openDevToolsPanel(){
    openSettingsMenu();updateToolAvailability();
    document.querySelector('#devSandboxSettingsTab')?.click();
  }
  function requestDevAccess(){
    updateToolAvailability();
    if(devPasswordLocked){showDevAuthDialog();return;}
    if(devAuthenticatedThisPage){toolsEnabled=true;updateToolAvailability();openDevToolsPanel();return;}
    showDevAuthDialog();
  }
  function updateToolAvailability(){
    window.devSandboxToolsEnabled=toolsEnabled;
    const constructorButton=$('devConstructorBtn');
    if(constructorButton){
      constructorButton.textContent=toolsEnabled?'🛠 ОТКРЫТЬ ТЕСТОВУЮ КАРТУ':'🔐 ВХОД В DEV';
      constructorButton.setAttribute('aria-label',toolsEnabled?'Открыть конструктор и переключение пресетов':'Войти в dev-инструменты');
    }
    let tab=$('devSandboxSettingsTab');
    if(toolsEnabled&&!tab){tab=document.createElement('button');tab.id='devSandboxSettingsTab';tab.type='button';tab.className='settings-tab';tab.dataset.stab='devmap';tab.textContent='🧪 ТЕСТОВАЯ КАРТА';document.querySelector('.settings-tabs')?.appendChild(tab);tab.addEventListener('click',()=>{document.querySelectorAll('.settings-tab').forEach(t=>t.classList.remove('active'));tab.classList.add('active');renderSettingsTab('devmap');});}
    if(tab)tab.hidden=!toolsEnabled;
  }
  function initializeLevelSandboxUI(){
    updateToolAvailability();
    const constructorButton=$('devConstructorBtn');
    constructorButton?.addEventListener('click',event=>{
      event.preventDefault();event.stopPropagation();
      requestDevAccess();
    });
    $('devAuthForm')?.addEventListener('submit',async event=>{
      event.preventDefault();
      if(devPasswordLocked||devPasswordVerificationPending)return;
      const input=$('devPasswordInput'),submit=$('devAuthSubmit'),status=$('devAuthStatus');
      const password=input.value;input.value='';submit.disabled=true;devPasswordVerificationPending=true;
      try{
        if(!await verifyDevPassword(password)){
          devPasswordAttempts++;
          if(devPasswordAttempts>=DEV_MAX_PASSWORD_ATTEMPTS){
            devPasswordLocked=true;input.disabled=true;
            status.textContent='ВХОД ЗАБЛОКИРОВАН ДО ПЕРЕЗАГРУЗКИ СТРАНИЦЫ.';
          }else{
            status.textContent='Неверный пароль. Осталось попыток: '+(DEV_MAX_PASSWORD_ATTEMPTS-devPasswordAttempts)+'.';
          }
          return;
        }
        devAuthenticatedThisPage=true;toolsEnabled=true;
        $('devAuthOverlay').hidden=true;updateToolAvailability();openDevToolsPanel();
        if(typeof notify==='function')notify('DEV-ИНСТРУМЕНТЫ ВКЛЮЧЕНЫ');
      }catch(error){
        status.textContent=error.message||'Не удалось проверить пароль.';
      }finally{
        devPasswordVerificationPending=false;
        if(!devPasswordLocked)submit.disabled=false;
      }
    });
    $('devAuthCancel')?.addEventListener('click',()=>{$('devAuthOverlay').hidden=true;});
    window.addEventListener('storage',e=>{
      if(e.key!==EDITOR_KEY||!e.newValue)return;
      try{const parsed=JSON.parse(e.newValue);validateEditorMap(parsed);editorData=parsed;gameData=toGameJSON(parsed);sourceLabel='MAP.html · обновлено в другой вкладке';statusMessage='Редактор сохранил новую версию. Нажмите «Применить», чтобы обновить сцену.';if($('settingsContent')&&document.querySelector('.settings-tab.active')?.dataset.stab==='devmap')renderSandboxSettings();}
      catch(err){statusMessage='Сохранение редактора отклонено: '+err.message;}
    });
    document.addEventListener('keydown',e=>{if(toolsEnabled&&e.code==='F9'&&!isTextEntryTarget(e.target)){e.preventDefault();if(window.devSandboxActive)exitSandbox(true);else{openSettingsMenu();updateToolAvailability();document.querySelector('#devSandboxSettingsTab')?.click();}}});
  }
  window.toGameJSON=toGameJSON;
  window.buildLevelFromJSON=buildLevelFromJSON;
  window.updateLevelSandbox=updateLevelSandbox;
  window.onDevSandboxBossDefeated=onDevSandboxBossDefeated;
  window.handleDevSandboxInteraction=handleDevSandboxInteraction;
  window.getDevSandboxFloorHeightAt=getDevSandboxFloorHeightAt;
  window.updateDevSandboxLocationLabel=updateDevSandboxLocationLabel;
  window.drawDevSandboxMinimap=drawDevSandboxMinimap;
  window.exitDevMapSandbox=()=>exitSandbox(true);
  window.renderSandboxSettings=renderSandboxSettings;
  window.clearDevRoomProgress=clearDevRoomProgress;
  window.resetDevEventProgress=resetDevEventProgress;
  window.teleportDevToTarget=teleportDevToTarget;
  window.devEventReport=devEventReport;
  window.initializeLevelSandboxUI=initializeLevelSandboxUI;
  window.resetDevSandboxTracking=()=>{mapRuntime=null;devMaterials=new Map();devSharedBoxGeometry=null;devSharedFloorGeometry=null;window.devSandboxActive=false;};
})();
