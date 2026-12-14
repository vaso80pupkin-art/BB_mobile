function toast(msg){
  const t=$('toast');t.textContent=msg;t.classList.add('show');
  clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),1900);
}
function saveState(){
  try{
    const nextJSON=JSON.stringify(state),previousJSON=localStorage.getItem(STORAGE_KEY);
    if(previousJSON&&previousJSON!==nextJSON)localStorage.setItem(BACKUP_KEY,previousJSON);
    localStorage.setItem(STORAGE_KEY,nextJSON);
    lastSavedStateJSON=nextJSON;
    $('save-state').textContent='Сохранено в браузере · '+new Date().toLocaleTimeString();
    postToGame('BB_MAP_EDITOR_SAVE',{map:cloneEditorState(state)});
    toast('Сохранено');
  }catch(e){
    $('save-state').textContent='Хранилище недоступно — используйте экспорт JSON';
    toast('Не удалось сохранить в браузере');
  }
}
function readMapVersions(){
  try{const parsed=JSON.parse(localStorage.getItem(VERSIONS_KEY)||'[]');return Array.isArray(parsed)?parsed:[];}catch(e){return []}
}
function renderMapVersions(){
  const select=$('map-version-select');if(!select)return;
  const versions=readMapVersions(),previous=select.value;select.innerHTML='';
  const empty=document.createElement('option');empty.value='';empty.textContent='Выберите версию карты…';select.appendChild(empty);
  versions.forEach(version=>{const option=document.createElement('option');option.value=version.id;option.textContent=`${version.label} · ${new Date(version.savedAt).toLocaleString()}`;select.appendChild(option);});
  if(versions.some(version=>version.id===previous))select.value=previous;
  const status=$('map-version-status');if(status)status.textContent=versions.length?`Сохранено версий: ${versions.length}`:'Версий пока нет';
}
function saveMapVersion(){
  try{
    const versions=readMapVersions();
    versions.unshift({id:'v-'+Date.now(),label:'Версия '+(versions.length+1),savedAt:Date.now(),map:cloneEditorState(state)});
    localStorage.setItem(VERSIONS_KEY,JSON.stringify(versions.slice(0,20)));
    renderMapVersions();toast('Версия карты сохранена');
  }catch(e){toast('Не удалось сохранить версию карты')}
}
function restoreMapVersion(){
  const id=$('map-version-select')?.value;if(!id){toast('Сначала выберите версию');return;}
  const version=readMapVersions().find(candidate=>candidate.id===id);if(!version)return;
  if(!confirm(`Восстановить ${version.label}? Текущие изменения останутся до сохранения.`))return;
  captureHistory();state=cloneEditorState(version.map);renderEditorState();
  $('save-state').textContent=`${version.label} восстановлена · сохраните карту, чтобы применить`;
  toast('Версия восстановлена');
}
function deleteMapVersion(){
  const id=$('map-version-select')?.value;if(!id){toast('Сначала выберите версию');return;}
  const versions=readMapVersions().filter(candidate=>candidate.id!==id);
  try{localStorage.setItem(VERSIONS_KEY,JSON.stringify(versions));renderMapVersions();toast('Версия удалена');}catch(e){toast('Не удалось удалить версию')}
}
function restoreBackup(){
  try{
    const backup=localStorage.getItem(BACKUP_KEY);
    if(!backup){toast('Резервной копии пока нет');return;}
    if(!confirm('Восстановить предыдущую сохранённую версию карты? Текущие несохранённые изменения останутся в редакторе до нового сохранения.'))return;
    const restored=JSON.parse(backup);
    if(!restored||!Array.isArray(restored.floors)||!Array.isArray(restored.wings))throw new Error('bad backup');
    captureHistory();state=restored;renderEditorState();
    $('save-state').textContent='Восстановлена резервная версия · сохраните её, чтобы применить';
    toast('Резервная версия восстановлена');
  }catch(e){toast('Не удалось восстановить резервную копию');}
}
function loadState(){
  try{
    const s=localStorage.getItem(STORAGE_KEY);
    if(!s)return false;
    const o=JSON.parse(s);
    if(!o||!o.floors||!o.stageButtons)return false;
    state=o;
    $('save-state').textContent='Загружено сохранение из браузера';
    renderMapVersions();
    return true;
  }catch(e){return false;}
}
function exportJSON(){
  try{
    const blob=new Blob([JSON.stringify(state,null,1)],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='bloodborne-map.json';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    toast('Файл выгружен');
  }catch(e){toast('Экспорт недоступен')}
}

/* ================================================================= */
/* ================= НОВЫЕ ФУНКЦИИ: 3D, ВАЛИДАЦИЯ, MANUS ========= */
/* ================================================================= */

// 1. ГЕНЕРАЦИЯ ДАННЫХ ДЛЯ THREE.JS
