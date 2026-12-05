function restoreSelection(){
  document.querySelectorAll('.selected').forEach(n=>n.classList.remove('selected'));
  if(!selection)return;
  let n=null;
  if(selection.type==='floor')n=document.querySelector('.floor[data-floor="'+selection.floorId+'"]');
  else if(selection.type==='room')n=document.querySelector('.room[data-floor="'+selection.floorId+'"][data-id="'+selection.roomId+'"]');
  else if(selection.type==='wing-room')n=document.querySelector('.wing-room[data-wing="'+selection.wingId+'"][data-id="'+selection.roomId+'"]');
  if(n)n.classList.add('selected');
}

function updateDetail(f){
  $('detail-title').textContent=f.title;
  $('detail-stage').textContent=f.stageName;
  const list=f.rooms.map(r=>{
    const tag=r.kind==='secret-dead'?' [СЕКРЕТ · ТУПИК]':r.kind==='boss'?' [БОСС]':r.kind==='lantern'?' [ФОНАРЬ]':r.kind==='shortcut'?' [ШОРТКАТ]':'';
    return '<div class="editor-detail-room" data-detail-floor="'+esc(f.id)+'" data-detail-room="'+esc(r.id)+'"><b '+H+'>'+esc(r.name)+esc(tag)+'</b><br>⚔ '+esc(r.enemies)+'<br>◆ '+esc(r.items)+'</div>';
  }).join('');
  $('detail-copy').innerHTML='<b '+H+'>Маршрут:</b><br>'+esc(f.description)+'<br><br><b '+H+'>Комнаты (нажмите для подробностей):</b><br>'+list+'<br><b '+H+'>Связи:</b><br>Лифт и верёвочная лестница стоят в противоположных углах, двусторонние между открытыми уровнями.';
  $('detail-copy').scrollTop=0;
}

function roomCard(title,sub,kindText,enemies,items,back){
  $('detail-title').textContent=title;
  $('detail-stage').textContent=sub;
  $('detail-copy').innerHTML='<b '+H+'>Тип:</b> '+esc(kindText)+'<br><br><b '+H+'>⚔ Враги (спавн):</b><br>'+esc(enemies)+'<br><br><b '+H+'>◆ Предметы:</b><br>'+esc(items)+'<br><br>'+back;
  $('detail-copy').scrollTop=0;
}

function selectFloor(id){
  const f=state.floors.filter(x=>x.id===id)[0];if(!f)return;
  selection={type:'floor',floorId:id};
  render();
  updateDetail(f);
  if(editMode){openDrawer();buildFloorEditor(f);}
}

function selectRoom(floorId,roomId){
  const f=state.floors.filter(x=>x.id===floorId)[0];if(!f)return;
  const room=f.rooms.filter(x=>x.id===roomId)[0];if(!room)return;
  selection={type:'room',floorId:floorId,roomId:roomId};
  render();
  roomCard(room.name,f.title+' · '+f.stageName,kindNames[room.kind]||'обычная комната',room.enemies,room.items,
    '<a href="#" class="editor-floor-link" data-detail-floor="'+esc(f.id)+'">← ко всему этажу</a>');
  if(editMode){openDrawer();buildRoomEditor(room,{type:'floor',floor:f});}
}

function selectWingRoom(wingId,roomId){
  const w=state.wings.filter(x=>x.id===wingId)[0];if(!w)return;
  const room=w.rooms.filter(x=>x.id===roomId)[0];if(!room)return;
  selection={type:'wing-room',wingId:wingId,roomId:roomId};
  render();
  const f=state.floors.filter(x=>x.stage===w.stage)[0]||state.floors[0];
  roomCard(room.name,w.title,kindNames[room.kind]||'внешняя комната',room.enemies,room.items,
    '<a href="#" class="editor-floor-link" data-detail-floor="'+esc(f.id)+'">← к этажу</a>');
  if(editMode){openDrawer();buildRoomEditor(room,{type:'wing',wing:w});}
}

