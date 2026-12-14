function restoreSelection(){
  document.querySelectorAll('.selected').forEach(n=>n.classList.remove('selected'));
  const selected=multiSelection.length?multiSelection:(selection?[selection]:[]);
  if(!selected.length)return;
  selected.forEach(item=>{
    let node=null;
    if(item.type==='room')node=document.querySelector('.room[data-floor="'+item.floorId+'"][data-id="'+item.roomId+'"]');
    else if(item.type==='wing-room')node=document.querySelector('.wing-room[data-wing="'+item.wingId+'"][data-id="'+item.roomId+'"]');
    if(node)node.classList.add('selected');
  });
  if(multiSelection.length>1){const status=$('selection-status');if(status)status.textContent='Выбрано комнат: '+multiSelection.length+' · Shift-клик добавляет или убирает комнату';return;}
  let n=null;
  if(selection.type==='floor')n=document.querySelector('.floor[data-floor="'+selection.floorId+'"]');
  else if(selection.type==='room')n=document.querySelector('.room[data-floor="'+selection.floorId+'"][data-id="'+selection.roomId+'"]');
  else if(selection.type==='wing-room')n=document.querySelector('.wing-room[data-wing="'+selection.wingId+'"][data-id="'+selection.roomId+'"]');
  if(n)n.classList.add('selected');
  const status=$('selection-status');if(status)status.textContent='Shift-клик: выбрать несколько комнат для группового перемещения';
}

function toggleRoomSelection(item){
  const key=JSON.stringify(item),index=multiSelection.findIndex(candidate=>JSON.stringify(candidate)===key);
  if(index>=0)multiSelection.splice(index,1);else multiSelection.push(item);
  selection=multiSelection[multiSelection.length-1]||null;
  render();
  if(selection?.type==='room')selectRoom(selection.floorId,selection.roomId,false,true);
  else if(selection?.type==='wing-room')selectWingRoom(selection.wingId,selection.roomId,false,true);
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
  multiSelection=[];
  selection={type:'floor',floorId:id};
  render();
  updateDetail(f);
  if(editMode){openDrawer();buildFloorEditor(f);}
}

function selectRoom(floorId,roomId,addToGroup=false,keepGroup=false){
  const f=state.floors.filter(x=>x.id===floorId)[0];if(!f)return;
  const room=f.rooms.filter(x=>x.id===roomId)[0];if(!room)return;
  const item={type:'room',floorId:floorId,roomId:roomId};
  if(addToGroup)toggleRoomSelection(item);else if(!keepGroup){multiSelection=[item];selection=item;}else selection=item;
  render();
  roomCard(room.name,f.title+' · '+f.stageName,kindNames[room.kind]||'обычная комната',room.enemies,room.items,
    '<a href="#" class="editor-floor-link" data-detail-floor="'+esc(f.id)+'">← ко всему этажу</a>');
  if(editMode){openDrawer();if(multiSelection.length>1)buildGroupEditor();else buildRoomEditor(room,{type:'floor',floor:f});}
}

function selectWingRoom(wingId,roomId,addToGroup=false,keepGroup=false){
  const w=state.wings.filter(x=>x.id===wingId)[0];if(!w)return;
  const room=w.rooms.filter(x=>x.id===roomId)[0];if(!room)return;
  const item={type:'wing-room',wingId:wingId,roomId:roomId};
  if(addToGroup)toggleRoomSelection(item);else if(!keepGroup){multiSelection=[item];selection=item;}else selection=item;
  render();
  const f=state.floors.filter(x=>x.stage===w.stage)[0]||state.floors[0];
  roomCard(room.name,w.title,kindNames[room.kind]||'внешняя комната',room.enemies,room.items,
    '<a href="#" class="editor-floor-link" data-detail-floor="'+esc(f.id)+'">← к этажу</a>');
  if(editMode){openDrawer();if(multiSelection.length>1)buildGroupEditor();else buildRoomEditor(room,{type:'wing',wing:w});}
}
