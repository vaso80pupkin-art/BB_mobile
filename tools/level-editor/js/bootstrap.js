$('validate-btn').addEventListener('click', validateMap);
$('preview-3d-btn').addEventListener('click', () => {
  $('modal-3d').classList.add('open');
  // Небольшая задержка, чтобы контейнер отрисовался перед инициализацией Three.js
  setTimeout(() => {
    init3DPreview();
    // Пересчет размера canvas при открытии модального окна
    if (renderer) {
      const container = $('canvas3d-container');
      renderer.setSize(container.clientWidth, container.clientHeight);
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      buildLevelFromJSON(generateThreeJSData()); // Перестроить с актуальными данными
    }
  }, 100);
});
$('close-3d-btn').addEventListener('click', () => {
  $('modal-3d').classList.remove('open');
  is3DAnimating = false; // Остановить рендер для экономии ресурсов
});
$('manus-prompt-btn').addEventListener('click', copyManusPrompt);

// Адаптация размера 3D canvas при ресайзе окна
window.addEventListener('resize', () => {
  if (renderer && $('modal-3d').classList.contains('open')) {
    const container = $('canvas3d-container');
    renderer.setSize(container.clientWidth, container.clientHeight);
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
  }
});

/* ================= ИНИЦИАЛИЗАЦИЯ ================= */
function boot(){
  loadState();
  renderMapVersions();
  resetHistory();
  renderStageButtons();
  renderKindButtons();
  renderEditorLists();
  render();
  selectFloor(state.floors[0].id);
  renderObjectEditor();
  lastSavedStateJSON=JSON.stringify(state);
}

document.querySelectorAll('button[data-stage]').forEach(()=>{}); // заглушка, кнопки создаются динамически

$('edit-toggle').addEventListener('click',()=>{
  editMode=!editMode;
  $('edit-toggle').setAttribute('aria-pressed',String(editMode));
  $('edit-toggle').classList.toggle('on',editMode);
  $('edit-toggle').textContent=editMode?'✓ Режим редактирования':'✎ Включить редактирование';
  document.body.classList.toggle('editing',editMode);
  if(editMode){openDrawer();renderObjectEditor();}
  else{closeDrawer();}
  render();
  toast(editMode?'Редактирование включено: комнаты можно перетаскивать':'Редактирование выключено');
});
$('undo-btn').addEventListener('click',undoEditor);
$('redo-btn').addEventListener('click',redoEditor);
$('ed-close').addEventListener('click',()=>{closeDrawer();});
$('save-btn').addEventListener('click',saveState);
$('map-version-save')?.addEventListener('click',saveMapVersion);
$('map-version-restore')?.addEventListener('click',restoreMapVersion);
$('map-version-delete')?.addEventListener('click',deleteMapVersion);
$('backup-btn').addEventListener('click',restoreBackup);
$('export-btn').addEventListener('click',exportJSON);
$('import-btn').addEventListener('click',()=>$('import-file').click());
$('import-canonical-btn')?.addEventListener('click',importCanonicalLayoutFromGame);
$('import-file').addEventListener('change',e=>{
  const file=e.target.files&&e.target.files[0];if(!file)return;
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const o=JSON.parse(rd.result);
      if(!o||!o.floors)throw new Error('bad');
      captureHistory();
      state=o;
      if(!state.stageButtons)state.stageButtons=[{key:'all',label:'Вся карта'},{key:'1',label:'Этап 1'},{key:'2',label:'Этап 2'},{key:'3',label:'Этап 3'},{key:'4',label:'Этап 4'},{key:'final',label:'Финал'}];
      if(!state.kindButtons)state.kindButtons=[{key:'all',label:'Все типы'},{key:'secret',label:'Секреты'},{key:'shortcut',label:'Шорткаты'},{key:'boss',label:'Боссы'}];
      selection=null;multiSelection=[];
      activeStage='all';activeKind='all';
      renderStageButtons();renderKindButtons();renderEditorLists();
      render();selectFloor(state.floors[0].id);renderObjectEditor();
      toast('Импортировано');
    }catch(err){toast('Ошибка импорта файла')}
  };
  rd.readAsText(file);
  e.target.value='';
});
$('reset-btn').addEventListener('click',()=>{
  if(!confirm('Сбросить карту к исходной схеме? Все правки будут потеряны.'))return;
  captureHistory();
  state=defaultState();
  selection=null;multiSelection=[];activeStage='all';activeKind='all';
  try{localStorage.removeItem(STORAGE_KEY)}catch(e){}
  renderStageButtons();renderKindButtons();renderEditorLists();
  render();selectFloor(state.floors[0].id);renderObjectEditor();
  $('save-state').textContent='Исходная схема';
  if(embeddedMode)saveState();
  toast('Сброшено к оригиналу');
});

document.addEventListener('focusin',event=>beginInputHistory(event.target),true);
document.addEventListener('focusout',finishInputHistory,true);
document.addEventListener('click',event=>{
  if(editMode&&event.target.closest?.('#ed-object button'))captureHistory();
},true);
window.addEventListener('keydown',event=>{
  if(!(event.ctrlKey||event.metaKey)||event.altKey)return;
  const tag=event.target&&event.target.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA'||event.target?.isContentEditable)return;
  if(event.key.toLowerCase()==='z'){
    event.preventDefault();
    if(event.shiftKey)redoEditor();else undoEditor();
  }else if(event.key.toLowerCase()==='y'){
    event.preventDefault();redoEditor();
  }
});

/* делегирование клика по этажам и крыльям (создаются динамически) */
document.addEventListener('click',e=>{
  const floorNode=e.target.closest?e.target.closest('.floor'):null;
  if(floorNode){if(!justDragged)selectFloor(floorNode.dataset.floor);return;}
  const wingNode=e.target.closest?e.target.closest('.wing'):null;
  if(wingNode){
    const f=state.floors.filter(x=>x.stage===Number(wingNode.dataset.stage))[0];
    if(f)selectFloor(f.id);
  }
},true);
document.addEventListener('click',event=>{
  const close=event.target.closest?.('[data-validation-close]');
  if(close){close.parentElement.remove();return;}
  const target=event.target.closest?.('[data-detail-floor]');
  if(!target)return;
  event.preventDefault();
  if(target.dataset.detailRoom)selectRoom(target.dataset.detailFloor,target.dataset.detailRoom);
  else selectFloor(target.dataset.detailFloor);
});
initializeEmbeddedEditor();
boot();
window.selectFloor=selectFloor;
window.selectRoom=selectRoom;
window.selectWingRoom=selectWingRoom;
