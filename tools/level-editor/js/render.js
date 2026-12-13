function render(){
  ['shafts','voids','deck-shells','corridors','wings','rooms','icons','labels'].forEach(id=>{const n=$(id);if(n)n.innerHTML=''});
  drawLegend();
  drawShafts();
  drawFloors();
  drawWings();
  drawFinal();
  applyFilters();
  restoreSelection();
  if(typeof refreshValidationHighlights==='function')refreshValidationHighlights();
}

function refreshValidationHighlights(){
  document.querySelectorAll('[data-id].room,[data-id].wing-room').forEach(node=>{
    const level=validationIssueRooms?.get(node.dataset.id);
    node.classList.toggle('validation-room-error',level==='error');
    node.classList.toggle('validation-room-warning',level==='warning');
  });
  document.querySelectorAll('[data-validation-object-id]').forEach(node=>node.classList.toggle('validation-object-error',validationIssueObjects?.has(node.dataset.validationObjectId)));
  document.querySelectorAll('[data-grid-x][data-grid-z]').forEach(node=>{
    const roomId=node.closest('[data-validation-room-id]')?.dataset.validationRoomId;
    const key=node.dataset.gridX+','+node.dataset.gridZ;
    node.classList.toggle('validation-cell-error',!!roomId&&validationIssueCells?.get(roomId)?.has(key));
  });
}

function drawLegend(){
  const legend=$('legend');if(!legend)return;legend.innerHTML='';
  state.floors.forEach((f,i)=>{
    const y=60+i*23;
    el('rect',{x:20,y:y-12,width:15,height:15,rx:2,fill:f.color,stroke:f.edge,'stroke-width':1.3},legend);
    text(legend,48,y,f.title,{'font-size':11.5,fill:'#cbd3cf'});
  });
}

function isCloneConnection(a,b){
  return !!a&&!!b&&(a.cloneOf===b.id||b.cloneOf===a.id);
}

function drawShafts(){
  const F=state.floors;
  for(let i=0;i<F.length-1;i++){
    const a=F[i],b=F[i+1];
    el('path',{d:'M'+(a.cx-205)+' '+(a.cy+58)+' L'+(b.cx-205)+' '+(b.cy+58),fill:'none',stroke:'#e7ece3','stroke-width':4,'marker-start':'url(#bothLift)','marker-end':'url(#bothLift)',opacity:.78},$('shafts'));
    el('path',{d:'M'+(a.cx+205)+' '+(a.cy+58)+' L'+(b.cx+205)+' '+(b.cy+58),fill:'none',stroke:'#eacb86','stroke-width':3.5,'stroke-dasharray':'7 5','marker-start':'url(#bothRope)','marker-end':'url(#bothRope)',opacity:.88},$('shafts'));
  }
  if(F.length>1){
    const lower=F[0],first=F[1];
    el('path',{d:'M'+(lower.cx-226)+' '+(lower.cy+65)+' L'+(first.cx-226)+' '+(first.cy+65),fill:'none',stroke:'#f3e1b4','stroke-width':5,'marker-end':'url(#short)'},$('shafts'));
    text($('labels'),lower.cx-234,(lower.cy+first.cy)/2+62,'СТАРТОВЫЙ ПОДЪЁМ',{'text-anchor':'end',fill:'#f6e8c8','font-size':9,'font-weight':800});
  }
  for(let i=1;i<F.length-1;i++){
    const a=F[i],b=F[i+1],x=800+242,y=(a.cy+b.cy)/2+55;
    el('path',{d:'M'+x+' '+(y+18)+' L'+x+' '+(y-18),fill:'none',stroke:'#f1a45f','stroke-width':4,'marker-end':'url(#unlock)'},$('shafts'));
    el('circle',{cx:x+24,cy:y,r:13,fill:'#3a231f',stroke:'#f1a45f','stroke-width':1.8},$('shafts'));
    text($('shafts'),x+24,y+4,'B',{'text-anchor':'middle',fill:'#ffe0c3','font-size':10,'font-weight':900});
    text($('shafts'),x+44,y+3,'БОСС → ЭТАЖ '+(i+1),{fill:'#f2bd83','font-size':8.5,'font-weight':800});
  }
}

function drawRoomShape(g,room,pos,w,h,edge,fs,cls){
  const kind=room.kind||'room';
  const st=KIND_STYLE[kind]||{};
  const fill=st.fill||'#1d292e';
  const stroke=st.stroke||edge;
  el('polygon',{points:roomShape(pos.x,pos.y,w,h),fill:fill,stroke:stroke,'stroke-width':(kind==='boss')?2.3:1.8,opacity:.98},g);
  text(g,pos.x,pos.y+3,room.name,{'text-anchor':'middle',class:cls||'',fill:kind==='boss'?'#ffe0c5':'#f0eee5','font-size':fs});
  if(kind==='lantern')lantern(g,pos.x-27,pos.y-12);
  if(kind==='dead'||kind==='secret-dead')deadmark(g,pos.x,pos.y);
  if(kind==='secret'||kind==='secret-dead'){el('circle',{cx:pos.x-31,cy:pos.y-11,r:7,fill:'#2d1f35',stroke:'#e3c1f5','stroke-width':1.2},g);text(g,pos.x-31,pos.y-8,'✦',{'text-anchor':'middle',fill:'#f0d8ff','font-size':8,'font-weight':900})}
  if(kind==='shortcut'){el('circle',{cx:pos.x+31,cy:pos.y-11,r:8,fill:'#1e3021',stroke:'#a9d38f','stroke-width':1.3},g);text(g,pos.x+31,pos.y-8,'↩',{'text-anchor':'middle',fill:'#d7efc7','font-size':8,'font-weight':900})}
  if(kind==='boss'){el('circle',{cx:pos.x+31,cy:pos.y-11,r:8,fill:'#281b19',stroke:'#f3a164','stroke-width':1.3},g);text(g,pos.x+31,pos.y-8,'B',{'text-anchor':'middle',fill:'#ffd4ad','font-size':8,'font-weight':900})}
}

function drawFloors(){
  for(const f of state.floors){
    const g=el('g',{class:'floor','data-floor':f.id,'data-stage':f.stage,tabindex:0,role:'button','aria-label':f.title+': выбрать уровень'},$('deck-shells'));
    el('path',{d:'M'+(f.cx-220)+' '+(f.cy+52)+' L'+f.cx+' '+(f.cy+135)+' L'+f.cx+' '+(f.cy+153)+' L'+(f.cx-220)+' '+(f.cy+70)+'Z',fill:'#202b31',stroke:'#182126'},g);
    el('path',{d:'M'+(f.cx+220)+' '+(f.cy+52)+' L'+f.cx+' '+(f.cy+135)+' L'+f.cx+' '+(f.cy+153)+' L'+(f.cx+220)+' '+(f.cy+70)+'Z',fill:'#263239',stroke:'#182126'},g);
    el('path',{d:'M'+f.cx+' '+(f.cy-35)+' L'+(f.cx+220)+' '+(f.cy+52)+' L'+f.cx+' '+(f.cy+135)+' L'+(f.cx-220)+' '+(f.cy+52)+'Z',class:'shell-top',fill:f.color,stroke:f.edge,'stroke-width':2.3,opacity:.42},g);
    text(g,f.cx,f.cy-17,f.title,{'text-anchor':'middle',fill:'#fff0d8','font-size':13,'font-weight':850,'letter-spacing':'.8'});
    text(g,f.cx+220,f.cy+88,f.stageName,{'text-anchor':'end',fill:f.edge,'font-size':8.5,'font-weight':750,'letter-spacing':'.4'});

    const pos={},pts=f.rooms.map(r=>xy(f.cx,f.cy,r.c,r.r));
    f.rooms.forEach((r,i)=>{pos[r.id]=pts[i]});
    for(const e of f.edges){
      const a=pos[e[0]],b=pos[e[1]];if(!a||!b)continue;
      const ar=f.rooms.find(room=>room.id===e[0]),br=f.rooms.find(room=>room.id===e[1]),clone=isCloneConnection(ar,br);
      el('path',{d:'M'+a.x+' '+a.y+' L'+b.x+' '+b.y,fill:'none',stroke:clone?'#e7a9f5':'#f2ebdb','stroke-width':clone?7:5,'stroke-linecap':'round','stroke-dasharray':clone?'5 5':'none',opacity:clone?.98:.82,'data-clone-edge':clone?'true':'false'},$('corridors'));
      if(clone)el('circle',{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,r:6,fill:'#261b2d',stroke:'#e7a9f5','stroke-width':2,'data-clone-marker':'true'},$('corridors'));
    }
    const rg=el('g',{class:'floor-rooms','data-parent':f.id},$('rooms'));
    f.rooms.forEach(r=>{
      const p=pos[r.id];
      const node=el('g',{class:'room','data-id':r.id,'data-floor':f.id,'data-stage':f.stage,'data-types':roomTypes(r.kind)},rg);
      drawRoomShape(node,r,p,82,40,f.edge,9.5,'roomtext');
      attachRoomEvents(node,r,{type:'floor',floor:f});
    });

    const transport=el('g',{class:'transport-icons','data-floor':f.id},$('icons'));
    el('rect',{x:f.cx-216,y:f.cy+48,width:22,height:22,rx:3,fill:'#152025',stroke:'#ecede2','stroke-width':2},transport);
    text(transport,f.cx-205,f.cy+63,'L',{'text-anchor':'middle',fill:'#f2f0e6','font-size':12,'font-weight':900});
    el('circle',{cx:f.cx+205,cy:f.cy+59,r:12,fill:'#152025',stroke:'#eacb86','stroke-width':2},transport);
    text(transport,f.cx+205,f.cy+63,'↕',{'text-anchor':'middle',fill:'#f4d99c','font-size':13,'font-weight':900});
    lantern(transport,f.cx-158,f.cy-9);
    text(transport,f.cx-143,f.cy-6,'ВОЗРОЖДЕНИЕ',{'text-anchor':'start',fill:'#ffe0a0','font-size':8.5,'font-weight':850,'letter-spacing':'.2'});
    if(f.stage===1&&f.id===state.floors[0].id)text(transport,f.cx-158,f.cy+9,'ТОЧКА СТАРТА',{'text-anchor':'start',fill:'#d9c799','font-size':8});
  }
}

function drawWings(){
  for(const w of state.wings){
    const cx=w.cx,cy=w.cy;
    const vg=el('g',{'data-stage':w.stage,'data-wing':w.id},$('voids'));
    el('path',{d:'M'+(cx-132)+' '+(cy-34)+' L'+(cx-34)+' '+(cy-82)+' L'+(cx+126)+' '+(cy-26)+' L'+(cx+103)+' '+(cy+66)+' L'+(cx-28)+' '+(cy+89)+' L'+(cx-136)+' '+(cy+34)+'Z',fill:'#0a1116',stroke:w.edge,'stroke-width':1.5,'stroke-dasharray':'6 5',opacity:.88},vg);

    const g=el('g',{class:'wing','data-stage':w.stage,'data-wing':w.id,tabindex:0,role:'button','aria-label':w.title},$('wings'));
    text(g,cx,cy-94,w.title,{'text-anchor':'middle',fill:w.edge,'font-size':9.5,'font-weight':850,'letter-spacing':'.5'});

    const pos={},ps=w.rooms.map(r=>wingXY(w,r.c,r.r));
    w.rooms.forEach((r,i)=>{pos[r.id]=ps[i]});

    for(const e of w.edges){
      const a=pos[e[0]],b=pos[e[1]];if(!a||!b)continue;
      const sc=w.shortcuts.some(s=>(s[0]===e[0]&&s[1]===e[1])||(s[0]===e[1]&&s[1]===e[0]));
      const ar=w.rooms.find(room=>room.id===e[0]),br=w.rooms.find(room=>room.id===e[1]),clone=isCloneConnection(ar,br);
      el('path',{d:'M'+a.x+' '+a.y+' L'+b.x+' '+b.y,fill:'none',stroke:clone?'#e7a9f5':(sc?'#a9d38f':'#d8c8ed'),'stroke-width':clone?7:(sc?5:4),'stroke-linecap':'round','stroke-dasharray':clone?'5 5':'none','marker-end':clone?'none':(sc?'url(#short)':'none'),opacity:clone?.98:.9,'data-clone-edge':clone?'true':'false'},$('corridors'));
      if(clone)el('circle',{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,r:6,fill:'#261b2d',stroke:'#e7a9f5','stroke-width':2,'data-clone-marker':'true'},$('corridors'));
    }

    const main=state.floors.filter(f=>f.stage===w.stage)[0]||state.floors[0];
    const first=w.rooms[0],last=w.rooms[w.rooms.length-1];
    if(main&&first&&last){
      const start=pos[first.id],finish=pos[last.id];
      let entry,back;
      if(w.shape==='east'){entry={x:main.cx+187,y:main.cy+30};back={x:main.cx+170,y:main.cy+98}}
      else{entry={x:main.cx-187,y:main.cy+30};back={x:main.cx-170,y:main.cy+98}}
      el('path',{d:'M'+entry.x+' '+entry.y+' L'+start.x+' '+start.y,fill:'none',stroke:'#d8c8ed','stroke-width':4},$('corridors'));
      el('path',{d:'M'+finish.x+' '+finish.y+' L'+back.x+' '+back.y,fill:'none',stroke:'#a9d38f','stroke-width':5,'marker-end':'url(#short)'},$('corridors'));
    }

    w.rooms.forEach(r=>{
      const p=pos[r.id];
      const node=el('g',{class:'wing-room','data-id':r.id,'data-wing':w.id,'data-stage':w.stage,'data-types':roomTypes(r.kind)},$('rooms'));
      drawRoomShape(node,r,p,68,34,w.edge,8.5,'');
      attachRoomEvents(node,r,{type:'wing',wing:w});
    });

    for(let i=0;i<3;i++){const tx=cx-18+i*17,ty=cy-4+(i%2)*20;el('path',{d:'M'+tx+' '+(ty+13)+' l8 -15 l9 15Z',fill:'#414853',stroke:'#737b88','stroke-width':.8},g)}
    text(g,cx+4,cy+62,'ОБРЫВ / МОСТ',{'text-anchor':'middle',fill:'#dfd1f3','font-size':8,'font-weight':800});
  }
}

function drawFinal(){
  const finalG=el('g',{class:'final-zone','data-stage':'final'},$('wings'));
  el('path',{d:'M1005 397 C1140 367 1250 363 1382 350',fill:'none',stroke:'#f1a45f','stroke-width':5,'marker-end':'url(#unlock)'},finalG);
  text(finalG,1200,345,'ПОСЛЕ БОССА 4-ГО ЭТАЖА',{'text-anchor':'middle',fill:'#ffc08a','font-size':10,'font-weight':850});
  el('path',{d:'M1400 286 L1600 286 L1655 335 L1600 385 L1400 385 L1360 335Z',fill:'#241b22',stroke:'#e5a276','stroke-width':2.2},finalG);
  text(finalG,1505,316,'ФИНАЛЬНАЯ',{'text-anchor':'middle',fill:'#f2d7bf','font-size':11,'font-weight':800});
  text(finalG,1505,340,'АРЕНА · БОСС',{'text-anchor':'middle',fill:'#ffe3c7','font-size':13,'font-weight':900});
  text(finalG,1505,365,'ВНЕ ЭТАЖА 4',{'text-anchor':'middle',fill:'#bf9c87','font-size':9,'font-weight':800});
  el('path',{d:'M1655 335 H1701',fill:'none',stroke:'#e8c77f','stroke-width':4,'marker-end':'url(#unlock)'},finalG);
  el('rect',{x:1705,y:302,width:145,height:66,rx:5,fill:'#253126',stroke:'#a9d38f','stroke-width':1.8},finalG);
  text(finalG,1777,329,'ПОБЕДА',{'text-anchor':'middle',fill:'#d8edc9','font-size':11,'font-weight':850});
  text(finalG,1777,350,'→ NEW GAME',{'text-anchor':'middle',fill:'#eff8e8','font-size':13,'font-weight':900});
}

/* ================= ВЫДЕЛЕНИЕ / ПАНЕЛЬ ================= */
