/* ================= ФИЛЬТРЫ ================= */
function stageAllows(stage){
  if(activeStage==='all')return true;
  if(activeStage==='final')return stage==='final'||Number(stage)<=4;
  return Number(stage)<=Number(activeStage);
}
function applyFilters(){
  document.querySelectorAll('.floor,.wing,.final-zone,#voids > g').forEach(node=>{
    node.classList.toggle('dim',!stageAllows(node.dataset.stage));
  });
  document.querySelectorAll('.room,.wing-room').forEach(node=>{
    const types=(node.dataset.types||'').split(/\s+/).filter(Boolean);
    const kindAllows=activeKind==='all'||types.indexOf(activeKind)>=0;
    node.classList.toggle('kind-dim',!stageAllows(node.dataset.stage)||!kindAllows);
  });
  let count;
  if(activeKind==='all'){count=document.querySelectorAll('.room:not(.kind-dim),.wing-room:not(.kind-dim)').length}
  else{count=document.querySelectorAll('.room[data-types~="'+activeKind+'"]:not(.kind-dim),.wing-room[data-types~="'+activeKind+'"]:not(.kind-dim)').length}
  const kb=state.kindButtons.filter(b=>b.key===activeKind)[0];
  $('kind-summary').textContent=activeKind==='all'?('Показаны все комнаты · '+count):((kb?kb.label:activeKind)+' · '+count+' комнат');
}

/* ================= КНОПКИ ТУЛБАРА ================= */
function renderStageButtons(){
  const host=$('stage-buttons');host.innerHTML='';
  state.stageButtons.forEach(b=>{
    const btn=document.createElement('button');
    btn.dataset.stage=b.key;btn.textContent=b.label;
    btn.setAttribute('aria-pressed',String(activeStage===b.key));
    btn.addEventListener('click',()=>onStageClick(b.key));
    host.appendChild(btn);
  });
}
function renderKindButtons(){
  const host=$('kind-buttons');host.innerHTML='';
  state.kindButtons.forEach(b=>{
    const btn=document.createElement('button');
    btn.dataset.kind=b.key;btn.textContent=b.label;
    btn.setAttribute('aria-pressed',String(activeKind===b.key));
    btn.addEventListener('click',()=>{activeKind=b.key;renderKindButtons();applyFilters();});
    host.appendChild(btn);
  });
}
function onStageClick(key){
  activeStage=key;
  renderStageButtons();
  applyFilters();
  if(key==='final'){selectFloor(state.floors[state.floors.length-1].id);}
  else if(key==='all'){selectFloor(state.floors[0].id);}
  else{
    const st=Number(key);
    const cand=state.floors.filter(f=>f.stage<=st);
    const last=cand[cand.length-1]||state.floors[0];
    selectFloor(last.id);
  }
}

/* ================= ПЕРЕТАСКИВАНИЕ ================= */
