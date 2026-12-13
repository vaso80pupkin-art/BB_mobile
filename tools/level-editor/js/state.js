/* ================= СОСТОЯНИЕ ================= */
let state=defaultState();
let activeStage='all',activeKind='all';
let selection=null;
let editMode=false;
let justDragged=false;
const embeddedMode=new URLSearchParams(window.location.search).get('embedded')==='1'&&window.parent!==window;
const EDITOR_SLOT_PREFIX='bb-map-editor-slot-v1-P';
let embeddedSlot=1;
let STORAGE_KEY=embeddedMode?EDITOR_SLOT_PREFIX+'1':'bb-map-editor-v1';
let lastSavedStateJSON='';

function cloneEditorState(value){return JSON.parse(JSON.stringify(value));}
function canonicalRoomHasOpening(a,b,side){
  if(side==='east')return a.some((row,z)=>row[8]===0&&b[z][0]===0);
  if(side==='south')return a[8].some((cell,x)=>cell===0&&b[0][x]===0);
  return false;
}
function importCanonicalLayout(layout){
  if(!layout||layout.schema!=='bb-dungeon-layout/1'||!Array.isArray(layout.rooms)||layout.rooms.length<2)throw new Error('Неверный формат штатного layout.');
  const floors=layout.rooms.slice(0,2).map((layer,layerIndex)=>{
    const rooms=layer.map((source,index)=>ensureRoomGeometry({id:'canonical-p'+(layerIndex+1)+'-'+index,name:'Канон P'+(layerIndex+1)+' · комната '+(index+1),c:Number(source.col)||0,r:Number(source.row)||0,kind:index===0&&layerIndex===0?'start':'room',enemies:'—',items:'—',grid:source.grid,doors:{north:false,east:false,south:false,west:false},doorCells:{north:[],east:[],south:[],west:[]},objects:[]}));
    const byPosition=new Map(rooms.map(room=>[room.c+','+room.r,room])),edges=[];
    rooms.forEach(room=>{
      const east=byPosition.get((room.c+1)+','+room.r),south=byPosition.get(room.c+','+(room.r+1));
      if(east&&canonicalRoomHasOpening(room.grid,east.grid,'east')){
        room.doors.east=true;east.doors.west=true;
        for(let z=0;z<9;z++)if(room.grid[z][8]===0&&east.grid[z][0]===0){room.doorCells.east.push(z);east.doorCells.west.push(z);}
        edges.push([room.id,east.id]);
      }
      if(south&&canonicalRoomHasOpening(room.grid,south.grid,'south')){
        room.doors.south=true;south.doors.north=true;
        for(let x=0;x<9;x++)if(room.grid[8][x]===0&&south.grid[0][x]===0){room.doorCells.south.push(x);south.doorCells.north.push(x);}
        edges.push([room.id,south.id]);
      }
    });
    return {id:layerIndex?'f1':'base',title:'ШТАТНЫЙ КАНОН · ЭТАЖ '+(layerIndex+1),stage:layerIndex+1,stageName:'ИГРОВОЙ LAYOUT · РЕДАКТИРУЕМАЯ КОПИЯ',cx:800,cy:1280-layerIndex*240,color:layerIndex?'#4b754f':'#376376',edge:layerIndex?'#acd492':'#8ec3d5',description:'Импортированная копия реальной клеточной геометрии Паучьего замка. Штатные P1/P2 не изменяются.',rooms,edges};
  });
  return {version:1,sourceLayout:'spider-castle-canonical',stageButtons:cloneEditorState(defaultState().stageButtons),kindButtons:cloneEditorState(defaultState().kindButtons),floors,wings:[]};
}
async function importCanonicalLayoutFromGame(){
  if(!confirm('Загрузить копию штатной карты Паучьего замка? Текущая карта редактора будет заменена, штатный runtime не изменится.'))return;
  try{
    const response=await fetch('../../assets/levels/spider-castle/generated/dungeon-layout.json',{cache:'no-cache'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    state=importCanonicalLayout(await response.json());renderEditorState();saveState();toast('Штатный layout импортирован в редакторскую копию.');
  }catch(error){console.error(error);toast('Не удалось импортировать штатный layout: '+error.message);}
}
function postToGame(type,extra={}){
  if(!embeddedMode)return;
  window.parent.postMessage(Object.assign({channel:'bb-map-editor',type,slot:embeddedSlot},extra),window.location.origin);
}
function updateEmbeddedSlotButtons(){
  document.querySelectorAll('[data-editor-slot]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.editorSlot)===embeddedSlot)));
  const status=$('embedded-slot-status');if(status)status.textContent='Редакторский слот P'+embeddedSlot+' · отдельная тестовая карта; сохранение не меняет штатный layout игры.';
}
function renderEditorState(){
  selection=null;activeStage='all';activeKind='all';
  state.floors.forEach(f=>f.rooms.forEach(room=>{ensureRoomGeometry(room);roomObjects(room);}));
  state.wings.forEach(w=>w.rooms.forEach(room=>{ensureRoomGeometry(room);roomObjects(room);}));
  if(!state.stageButtons)state.stageButtons=[{key:'all',label:'Вся карта'},{key:'1',label:'Этап 1'},{key:'2',label:'Этап 2'},{key:'3',label:'Этап 3'},{key:'4',label:'Этап 4'},{key:'final',label:'Финал'}];
  if(!state.kindButtons)state.kindButtons=[{key:'all',label:'Все типы'},{key:'secret',label:'Секреты'},{key:'shortcut',label:'Шорткаты'},{key:'boss',label:'Боссы'}];
  renderStageButtons();renderKindButtons();renderEditorLists();render();selectFloor(state.floors[0].id);renderObjectEditor();
}
function initializeEmbeddedEditor(){
  if(!embeddedMode)return;
  document.body.classList.add('embedded-mode');
  const details=$('legacy-map-editor');if(details)details.open=true;
  window.addEventListener('message',event=>{
    if(event.source!==window.parent||event.origin!==window.location.origin)return;
    const message=event.data;if(!message||message.channel!=='bb-map-editor')return;
    if(message.type==='BB_MAP_EDITOR_INIT'){
      const slot=Number(message.slot);if(!Number.isInteger(slot)||slot<1||slot>5)return;
      embeddedSlot=slot;STORAGE_KEY=EDITOR_SLOT_PREFIX+slot;
      if(message.map&&Array.isArray(message.map.floors)&&Array.isArray(message.map.wings))state=cloneEditorState(message.map);
      else if(!loadState())state=defaultState();
      renderEditorState();lastSavedStateJSON=JSON.stringify(state);updateEmbeddedSlotButtons();
      const save=$('save-state');if(save)save.textContent='Редакторский слот P'+slot+' · изменения сохраняются отдельно';
      return;
    }
    if(message.type==='BB_MAP_EDITOR_REQUEST_SLOT'){
      const slot=Number(message.slot);if(!Number.isInteger(slot)||slot<1||slot>5)return;
      if(lastSavedStateJSON&&JSON.stringify(state)!==lastSavedStateJSON&&!window.confirm('В текущем слоте есть несохранённые изменения. Переключиться без сохранения?'))return;
      postToGame('BB_MAP_EDITOR_SELECT_SLOT',{slot});return;
    }
  });
  document.querySelectorAll('[data-editor-slot]').forEach(button=>button.addEventListener('click',()=>{
    const slot=Number(button.dataset.editorSlot);if(slot!==embeddedSlot)postToGame('BB_MAP_EDITOR_REQUEST_SLOT',{slot});
  }));
  $('apply-editor-map')?.addEventListener('click',()=>postToGame('BB_MAP_EDITOR_APPLY',{map:cloneEditorState(state)}));
  postToGame('BB_MAP_EDITOR_READY');
}

/* ================= SVG ХЕЛПЕРЫ ================= */
function el(tag,attrs,parent){const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(parent)parent.appendChild(n);return n}
function text(parent,x,y,value,attrs={}){const n=el('text',Object.assign({x:x,y:y,'font-family':'Inter,system-ui,sans-serif'},attrs),parent);n.textContent=value;return n}
function xy(cx,cy,c,r){return{x:cx+(c-r)*60,y:cy+15+(c+r)*25}}
function wingXY(w,c,r){return{x:w.cx+(c-r)*46,y:w.cy+12+(c+r)*21}}
function roomShape(x,y,w,h){w=w||82;h=h||40;return x+','+(y-h/2)+' '+(x+w/2)+','+y+' '+x+','+(y+h/2)+' '+(x-w/2)+','+y}
function roomTypes(kind){if(kind==='secret-dead')return 'secret deadend';if(['secret','shortcut','boss'].indexOf(kind)>=0)return kind;return ''}
function lantern(parent,x,y){el('circle',{cx:x,cy:y,r:10,fill:'#2b2519',stroke:'#ffd17b','stroke-width':2},parent);text(parent,x,y+3,'✦',{'text-anchor':'middle',fill:'#ffe4a6','font-size':10,'font-weight':900})}
function deadmark(parent,x,y){el('path',{d:'M'+(x+27)+' '+(y-2)+' l9 -7 l8 7 l-8 7Z',fill:'#d56e69',stroke:'#f1b4a9','stroke-width':1},parent);text(parent,x+36,y+2,'×',{'text-anchor':'middle',fill:'#fff0dc','font-size':9,'font-weight':900})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}

/* ================= ОТРИСОВКА ================= */
