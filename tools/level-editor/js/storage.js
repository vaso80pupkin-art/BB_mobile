function toast(msg){
  const t=$('toast');t.textContent=msg;t.classList.add('show');
  clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),1900);
}
function saveState(){
  try{
    localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
    lastSavedStateJSON=JSON.stringify(state);
    $('save-state').textContent='Сохранено в браузере · '+new Date().toLocaleTimeString();
    postToGame('BB_MAP_EDITOR_SAVE',{map:cloneEditorState(state)});
    toast('Сохранено');
  }catch(e){
    $('save-state').textContent='Хранилище недоступно — используйте экспорт JSON';
    toast('Не удалось сохранить в браузере');
  }
}
function loadState(){
  try{
    const s=localStorage.getItem(STORAGE_KEY);
    if(!s)return false;
    const o=JSON.parse(s);
    if(!o||!o.floors||!o.stageButtons)return false;
    state=o;
    $('save-state').textContent='Загружено сохранение из браузера';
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
