function toUser(e){
  const ctm=svg.getScreenCTM();
  if(!ctm)return{x:e.clientX,y:e.clientY};
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse());
  return{x:p.x,y:p.y};
}
function attachRoomEvents(g,room,ctx){
  g.addEventListener('click',e=>{
    if(justDragged){justDragged=false;return;}
    e.stopPropagation();
    if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id,e.shiftKey);
    else selectWingRoom(ctx.wing.id,room.id,e.shiftKey);
  });
  if(!editMode)return;
  let dragging=false,startPt=null,startC=0,startR=0,moved=false,historySnapshot=null,groupStart=[];
  g.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(e.shiftKey)return;
    e.stopPropagation();e.preventDefault();
    const p=toUser(e);
    startPt=p;startC=room.c;startR=room.r;dragging=true;moved=false;
    const current={type:ctx.type==='floor'?'room':'wing-room',...(ctx.type==='floor'?{floorId:ctx.floor.id}:{wingId:ctx.wing.id}),roomId:room.id};
    if(!multiSelection.some(item=>JSON.stringify(item)===JSON.stringify(current)))multiSelection=[current];
    groupStart=multiSelection.map(item=>{const owner=item.type==='room'?state.floors.find(f=>f.id===item.floorId):state.wings.find(w=>w.id===item.wingId);const target=owner?.rooms.find(candidate=>candidate.id===item.roomId);return {item,room:target,c:target?.c,r:target?.r};}).filter(entry=>entry.room);
    historySnapshot=historyStateJSON();captureHistory();
    try{g.setPointerCapture(e.pointerId)}catch(err){}
  });
  g.addEventListener('pointermove',e=>{
    if(!dragging)return;
    const p=toUser(e);
    const dx=p.x-startPt.x,dy=p.y-startPt.y;
    if(Math.abs(dx)>3||Math.abs(dy)>3)moved=true;
    groupStart.forEach(entry=>{const selector=entry.item.type==='room'?'.room[data-floor="'+entry.item.floorId+'"][data-id="'+entry.item.roomId+'"]':'.wing-room[data-wing="'+entry.item.wingId+'"][data-id="'+entry.item.roomId+'"]';document.querySelector(selector)?.setAttribute('transform','translate('+dx+' '+dy+')');});
  });
  const finish=e=>{
    if(!dragging)return;
    dragging=false;
    try{g.releasePointerCapture(e.pointerId)}catch(err){}
    if(!moved){g.removeAttribute('transform');discardLastHistorySnapshot(historySnapshot);historySnapshot=null;return;}
    justDragged=true;
    setTimeout(()=>{justDragged=false;},350);
    const p=toUser(e);
    const dx=p.x-startPt.x,dy=p.y-startPt.y;
    const sx=ctx.type==='floor'?60:46, sy=ctx.type==='floor'?25:21;
    const dc=(dx/sx+dy/sy)/2, dr=(dy/sy-dx/sx)/2;
    groupStart.forEach(entry=>{entry.room.c=Math.round((entry.c+dc)*4)/4;entry.room.r=Math.round((entry.r+dr)*4)/4;});
    if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id,false,true);
    else selectWingRoom(ctx.wing.id,room.id,false,true);
    groupStart=[];
    historySnapshot=null;
  };
  g.addEventListener('pointerup',finish);
  g.addEventListener('pointercancel',()=>{dragging=false;g.removeAttribute('transform');discardLastHistorySnapshot(historySnapshot);historySnapshot=null});
}

/* ================= ПАНЕЛЬ РЕДАКТОРА ================= */
