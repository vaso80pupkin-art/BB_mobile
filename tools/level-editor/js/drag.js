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
    if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);
    else selectWingRoom(ctx.wing.id,room.id);
  });
  if(!editMode)return;
  let dragging=false,startPt=null,startC=0,startR=0,moved=false,historySnapshot=null;
  g.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    e.stopPropagation();e.preventDefault();
    const p=toUser(e);
    startPt=p;startC=room.c;startR=room.r;dragging=true;moved=false;
    historySnapshot=historyStateJSON();captureHistory();
    try{g.setPointerCapture(e.pointerId)}catch(err){}
  });
  g.addEventListener('pointermove',e=>{
    if(!dragging)return;
    const p=toUser(e);
    const dx=p.x-startPt.x,dy=p.y-startPt.y;
    if(Math.abs(dx)>3||Math.abs(dy)>3)moved=true;
    g.setAttribute('transform','translate('+dx+' '+dy+')');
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
    room.c=Math.round((startC+dc)*4)/4;
    room.r=Math.round((startR+dr)*4)/4;
    if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);
    else selectWingRoom(ctx.wing.id,room.id);
    historySnapshot=null;
  };
  g.addEventListener('pointerup',finish);
  g.addEventListener('pointercancel',()=>{dragging=false;g.removeAttribute('transform');discardLastHistorySnapshot(historySnapshot);historySnapshot=null});
}

/* ================= ПАНЕЛЬ РЕДАКТОРА ================= */
