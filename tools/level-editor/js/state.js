/* ================= СОСТОЯНИЕ ================= */
let state=defaultState();
let activeStage='all',activeKind='all';
let selection=null;
let multiSelection=[];
let editMode=false;
let justDragged=false;
const embeddedMode=new URLSearchParams(window.location.search).get('embedded')==='1'&&window.parent!==window;
const EDITOR_SLOT_PREFIX='bb-map-editor-slot-v1-P';
let embeddedSlot=1;
let STORAGE_KEY=embeddedMode?EDITOR_SLOT_PREFIX+'1':'bb-map-editor-v1';
let BACKUP_KEY=STORAGE_KEY+'-backup';
let VERSIONS_KEY=STORAGE_KEY+'-versions';
let lastSavedStateJSON='';
const HISTORY_LIMIT=80;
let undoHistory=[],redoHistory=[];
let historyApplying=false,historyInputBaseline=null;

function cloneEditorState(value){return JSON.parse(JSON.stringify(value));}
function historyStateJSON(){return JSON.stringify(state);}
function updateHistoryControls(){
  const undo=$('undo-btn'),redo=$('redo-btn');
  if(undo){undo.disabled=undoHistory.length===0;undo.title=undo.disabled?'Нет изменений для отмены':'Отменить последнее изменение (Ctrl+Z)';}
  if(redo){redo.disabled=redoHistory.length===0;redo.title=redo.disabled?'Нет отменённых изменений':'Повторить отменённое изменение (Ctrl+Y)';}
}
function resetHistory(){undoHistory=[];redoHistory=[];historyInputBaseline=null;updateHistoryControls();}
function captureHistory(){
  if(historyApplying)return;
  const snapshot=historyStateJSON();
  if(undoHistory[undoHistory.length-1]===snapshot)return;
  undoHistory.push(snapshot);
  if(undoHistory.length>HISTORY_LIMIT)undoHistory.shift();
  redoHistory=[];updateHistoryControls();
}
function discardLastHistorySnapshot(snapshot){
  if(snapshot&&undoHistory[undoHistory.length-1]===snapshot)undoHistory.pop();
  updateHistoryControls();
}
function restoreHistorySnapshot(snapshot,source){
  historyApplying=true;
  try{
    state=cloneEditorState(JSON.parse(snapshot));
    renderEditorState();
    const save=$('save-state');if(save)save.textContent='Есть несохранённые изменения · '+source;
  }finally{historyApplying=false;updateHistoryControls();}
}
function undoEditor(){
  if(!undoHistory.length)return;
  const current=historyStateJSON(),previous=undoHistory.pop();
  redoHistory.push(current);restoreHistorySnapshot(previous,'отмена');toast('Изменение отменено');
}
function redoEditor(){
  if(!redoHistory.length)return;
  const current=historyStateJSON(),next=redoHistory.pop();
  undoHistory.push(current);restoreHistorySnapshot(next,'повтор');toast('Изменение повторено');
}
function beginInputHistory(target){
  if(historyApplying||historyInputBaseline||!target.closest?.('#ed-object'))return;
  historyInputBaseline=historyStateJSON();captureHistory();
}
function finishInputHistory(){
  if(!historyInputBaseline)return;
  if(historyStateJSON()===historyInputBaseline)discardLastHistorySnapshot(historyInputBaseline);
  historyInputBaseline=null;
}
function importCanonicalLayout(layout){
  return canonicalLayoutToEditorState(layout,cloneEditorState(defaultState().stageButtons),cloneEditorState(defaultState().kindButtons));
}
async function importCanonicalLayoutFromGame(){
  if(!confirm('Загрузить копию штатной карты Паучьего замка? Текущая карта редактора будет заменена, штатный runtime не изменится.'))return;
  try{
    const response=await fetch('../../assets/levels/spider-castle/generated/dungeon-layout.json',{cache:'no-cache'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const imported=importCanonicalLayout(await response.json());
    captureHistory();state=imported;renderEditorState();saveState();toast('Штатный layout импортирован в редакторскую копию.');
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
  selection=null;multiSelection=[];activeStage='all';activeKind='all';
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
      BACKUP_KEY=STORAGE_KEY+'-backup';
      VERSIONS_KEY=STORAGE_KEY+'-versions';
      if(message.map&&Array.isArray(message.map.floors)&&Array.isArray(message.map.wings))state=cloneEditorState(message.map);
      else if(!loadState())state=defaultState();
      resetHistory();
      renderEditorState();renderMapVersions();lastSavedStateJSON=JSON.stringify(state);updateEmbeddedSlotButtons();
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
