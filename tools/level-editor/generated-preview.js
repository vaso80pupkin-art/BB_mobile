/* Координатный просмотр игровых пресетов Паучьего замка для tools/level-editor/index.html. */
(()=>{
  const canvas=document.getElementById('canonical-map-canvas');
  const status=document.getElementById('canonical-map-status');
  const buttons=[...document.querySelectorAll('[data-world-preset]')];
  if(!canvas||!status||!buttons.length)return;
  const ctx=canvas.getContext('2d');
  const layouts=new Map();
  const canvasTargets=[];
  const palette={hunter:'#e2a45e',beast:'#c96f58',spider:'#c45164',goblin:'#8dbb65',boss:'#f5d681'};
  const BUILD_VERSION='editor-v2';
  const presets={
    1:{label:'Паучий замок · канон',file:'../../assets/levels/spider-castle/generated/dungeon-layout.json'},
    2:{label:'Паучий замок · альтернативная петля',file:'../../assets/levels/spider-castle/generated/dungeon-layout-preset2.json'}
  };
  const SCALE=2.1,MAP_Y=156,PANEL_W=760,PANEL_H=470;

  function seededRandom(seed){let state=(seed>>>0)||1;return ()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};}
  function box(minX,maxX,minY,maxY,minZ,maxZ,extra={}){return {minX,maxX,minY,maxY,minZ,maxZ,...extra};}
  function wallColliders(layout,includeLandingFences=true){
    const w=layout.world,cell=w.cell_size,width=w.width_cells,depth=w.depth_cells;
    const bridge=new Set((layout.bridge_cells||[]).map(([x,z])=>`${x}:${z}`)),boxes=[];
    layout.layers.forEach((layer,floorIndex)=>{
      const grid=layer.grid,floorY=layer.y;
      for(let z=0;z<depth;z++)for(let x=0;x<width;x++){
        if(grid[z][x]!==0)continue;
        const wx=w.origin_x+(x+.5)*cell,wz=w.origin_z+(z+.5)*cell;
        const isBridge=floorIndex===1&&bridge.has(`${x}:${z}`);
        for(const [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]]){
          const nx=x+dx,nz=z+dz;
          if(nx>=0&&nx<width&&nz>=0&&nz<depth&&grid[nz][nx]===0)continue;
          let cx,cz,bw,bd,h;
          if(isBridge){h=1.1;if(dx===0){cx=wx;cz=wz+dz*(cell*.5-.2);bw=cell;bd=.4;}else{cx=wx+dx*(cell*.5-.2);cz=wz;bw=.4;bd=cell;}}
          else{h=w.wall_height;if(dx===0){cx=wx;cz=wz+dz*(cell*.5-.12);bw=cell+.12;bd=.48;}else{cx=wx+dx*(cell*.5-.12);cz=wz;bw=.48;bd=cell+.12;}}
          boxes.push(box(cx-bw/2,cx+bw/2,floorY,floorY+h,cz-bd/2,cz+bd/2,{floorY,isBridge}));
        }
      }
    });
    if(includeLandingFences)(layout.staircases||[]).forEach(stair=>{
      const offset=stair.width/2+.25,half=.18,minZ=stair.z+stair.run-.12,maxZ=stair.z+stair.run+3.5+.12;
      for(const side of [-1,1]){const x=stair.x+side*offset;boxes.push(box(x-half,x+half,stair.upper_y,stair.upper_y+3.8,minZ,maxZ,{floorY:stair.upper_y,stairLandingFence:true}));}
    });
    return boxes;
  }
  function stairColliders(layout,presetId,boxes){
    (layout.staircases||[]).forEach(stair=>{
      const alternate=presetId===2,offset=stair.width/2+(alternate ? 0.12 : 0.25),half=alternate ? 0.24 : 0.225;
      for(const side of [-1,1]){
        const x=stair.x+side*offset;
        boxes.push(box(x-half,x+half,stair.lower_y,stair.upper_y+(alternate?1.4:0),stair.z-.2,stair.z+stair.run+.2,
          {floorY:stair.lower_y,stairGuard:true,stairX:stair.x,stairZ:stair.z,stairLowerY:stair.lower_y,stairUpperY:stair.upper_y,stairRun:stair.run}));
      }
      if(alternate){
        const sideOffset=stair.width/2+.14,halfWidth=.18,minZ=stair.z+stair.run-.12,maxZ=stair.z+stair.run+3.5+.12;
        for(const side of [-1,1]){const x=stair.x+side*sideOffset;boxes.push(box(x-halfWidth,x+halfWidth,stair.upper_y,stair.upper_y+3.8,minZ,maxZ,{floorY:stair.upper_y,stairLandingFence:true}));}
      }
    });
  }
  function shortcutColliders(layout){
    return (layout.shortcuts||[]).map(g=>{
      const floorY=layout.world.floor_levels[g.floor]??g.world_y??0,width=5.45,height=10.6,depth=.46;
      return box(g.world_x-width/2,g.world_x+width/2,floorY,floorY+height,g.world_z-depth/2,g.world_z+depth/2,
        {floorY,shortcutGate:true,id:g.id,cx:g.world_x,cy:floorY+height/2,cz:g.world_z,w:width,h:height,d:depth});
    });
  }
  function buildSpawnColliders(layout,presetId){
    const boxes=wallColliders(layout,false);stairColliders(layout,presetId,boxes);boxes.push(...shortcutColliders(layout));return boxes;
  }
  function collides(x,z,radius,floorY,bodyHeight,boxes){
    for(const w of boxes){
      if(floorY+bodyHeight<w.minY||floorY>w.maxY)continue;
      if(w.stairGuard&&w.stairRun>0){
        const along=Math.max(0,Math.min(1,(z-w.stairZ)/w.stairRun));
        const surface=w.stairLowerY+(w.stairUpperY-w.stairLowerY)*along;
        if(floorY+bodyHeight<surface-.35)continue;
      }
      if(x+radius>w.minX&&x-radius<w.maxX&&z+radius>w.minZ&&z-radius<w.maxZ)return true;
    }
    return false;
  }
  function enemySpawnPoints(layout,presetId){
    const w=layout.world,cell=w.cell_size,roomSize=w.room_size*cell,roomsX=w.room_cols;
    const roomGrid=(floor,index)=>{
      if(presetId!==2)return layout.rooms[floor][index].grid;
      const room=layout.rooms[floor][index],globalGrid=layout.layers[floor].grid;
      return Array.from({length:w.room_size},(_,localZ)=>globalGrid[room.row*w.room_size+localZ].slice(room.col*w.room_size,(room.col+1)*w.room_size));
    };
    const exclusions=[[],[]];
    (layout.staircases||[]).forEach(s=>exclusions[1].push({x0:s.x-s.width/2-.8,x1:s.x+s.width/2+.8,z0:s.z-1,z1:s.z+s.run+1}));
    const liftX=w.origin_x+3*roomSize+roomSize/2,liftZ=w.origin_z+roomSize+roomSize/2;
    exclusions[1].push({x0:liftX-3.25,x1:liftX+3.25,z0:liftZ-3.25,z1:liftZ+3.25});
    const boxes=buildSpawnColliders(layout,presetId),points=[];
    const radiusFor=type=>type==='boss'?4.2:type==='spider'?2.35:type==='beast'?1.65:1.05;
    const bodyHeightFor=type=>type==='boss'?9:5;
    const isExcluded=(x,z,e,pad)=>x>e.x0-pad&&x<e.x1+pad&&z>e.z0-pad&&z<e.z1+pad;
    function roomPoint(floor,index,seed,options={}){
      const room=layout.rooms[floor][index],roomX=w.origin_x+room.col*roomSize,roomZ=w.origin_z+room.row*roomSize;
      const radius=Number.isFinite(options.radius)?options.radius:radiusFor(options.type||'hunter');
      const bodyHeight=Number.isFinite(options.bodyHeight)?options.bodyHeight:bodyHeightFor(options.type);
      const random=seededRandom(seed),cells=[];
      const grid=roomGrid(floor,index);
      for(let y=1;y<w.room_size-1;y++)for(let x=1;x<w.room_size-1;x++)if(grid[y][x]===0){
        const wx=roomX+(x+.5)*cell,wz=roomZ+(y+.5)*cell;
        if(Math.hypot(wx-(roomX+roomSize/2),wz-(roomZ+roomSize/2))<=10)continue;
        if(exclusions[floor].some(e=>isExcluded(wx,wz,e,radius+.35)))continue;
        if((options.avoidPoints||[]).some(p=>Math.hypot(wx-p.x,wz-p.z)<radius+(p.radius||0)+.7))continue;
        if(collides(wx,wz,radius,w.floor_levels[floor],bodyHeight,boxes))continue;
        cells.push({x:wx,z:wz});
      }
      return cells.length?cells[Math.floor(random()*cells.length)]:{x:roomX+roomSize/2,z:roomZ+roomSize/2};
    }
    const palette=['hunter','beast','spider','hunter'];
    const actorRadii={hunter:.8,beast:1.4,spider:2.1,goblin:2.125};
    for(let floor=0;floor<2;floor++)for(const room of layout.rooms[floor]){
      const index=room.room,isStart=floor===0&&index===0,isBoss=floor===1&&index===w.room_cols*w.room_rows-1;
      if(isStart||isBoss)continue;
      const darkSpider=floor===1&&index===w.room_cols*w.room_rows-2;
      const type=darkSpider?'spider':palette[(index+floor*2)%palette.length];
      const p=roomPoint(floor,index,4*100003+(floor+1)*19997+(index+1)*7919,{type});
      points.push({type,darkSpider,floor,x:p.x,z:p.z,room:index,label:darkSpider?'Тёмный паук':type});
    }
    const goblinRooms=presetId===2?[1,7,8]:[3,2,8];
    for(const [slot,index] of goblinRooms.entries()){
      const room=layout.rooms[0][index],roomX=w.origin_x+room.col*roomSize,roomZ=w.origin_z+room.row*roomSize;
      const existing=points.filter(p=>p.floor===0&&p.x>=roomX&&p.x<roomX+roomSize&&p.z>=roomZ&&p.z<roomZ+roomSize);
      const p=roomPoint(0,index,4*104729+65537+(slot+1)*8191,{type:'goblin',radius:3,bodyHeight:7.5,avoidPoints:existing.map(e=>({x:e.x,z:e.z,radius:actorRadii[e.type]||.8}))});
      points.push({type:'goblin',floor:0,x:p.x,z:p.z,room:index,label:'Гоблин'});
    }
    for(const index of [2,7]){
      const first=roomPoint(0,index,index+4901,{type:'spider'});
      const second=roomPoint(0,index,index+5901,{type:'spider',avoidPoints:[{x:first.x,z:first.z,radius:radiusFor('spider')}]});
      points.push({type:'spider',floor:0,x:first.x,z:first.z,room:index,label:'Паук-засада'});
      points.push({type:'spider',floor:0,x:second.x,z:second.z,room:index,label:'Паук-засада'});
    }
    const bossIndex=w.room_cols*w.room_rows-1,boss=roomPoint(1,bossIndex,4*999983,{type:'boss'});
    points.push({type:'boss',floor:1,x:boss.x,z:boss.z,room:bossIndex,label:'Паучья матриарха'});
    return points;
  }
  function worldPoint(layout,panelX,x,z){
    const w=layout.world;
    return {x:panelX+(x-w.origin_x)*SCALE,y:MAP_Y+(z-w.origin_z)*SCALE};
  }
  function drawText(text,x,y,color='#d8d2c6',font='12px system-ui'){
    ctx.fillStyle=color;ctx.font=font;ctx.fillText(text,x,y);
  }
  function addTarget(layout,presetId,point,label){
    const screenPoint=worldPoint(layout,point.panelX,point.x,point.z);
    canvasTargets.push({...screenPoint,worldX:point.x,worldZ:point.z,worldY:point.y,label,floor:point.floor});
  }
  function drawPreset(layout,presetId){
    canvasTargets.length=0;ctx.clearRect(0,0,canvas.width,canvas.height);
    const w=layout.world,worldWidth=w.width_cells*w.cell_size,worldDepth=w.depth_cells*w.cell_size;
    const panels=[{x:32,floor:0,title:'ЭТАЖ 1 · Y=0'},{x:808,floor:1,title:'ЭТАЖ 2 · Y=17'}];
    const walls=wallColliders(layout,presetId!==2),stairBoxes=[];
    stairColliders(layout,presetId,stairBoxes);
    const spawns=enemySpawnPoints(layout,presetId),gates=shortcutColliders(layout);
    for(const panel of panels){
      ctx.fillStyle='#121a1d';ctx.fillRect(panel.x,18,PANEL_W,PANEL_H);
      ctx.strokeStyle='#35464a';ctx.lineWidth=1;ctx.strokeRect(panel.x+.5,18.5,PANEL_W-1,PANEL_H-1);
      drawText(panel.title,panel.x+18,48,'#e8d7b1','700 15px system-ui');
      const floorSpawns=spawns.filter(p=>p.floor===panel.floor);
      drawText(`${layout.rooms[panel.floor].length} комнат · ${floorSpawns.length} врагов · ${layout.layers[panel.floor].room_graph.length} связей`,panel.x+18,70,'#8f9fa0','11px system-ui');
      const mapX=panel.x+82;
      ctx.fillStyle='#0c1114';ctx.fillRect(mapX,MAP_Y,worldWidth*SCALE,worldDepth*SCALE);
      const grid=layout.layers[panel.floor].grid;
      for(let z=0;z<w.depth_cells;z++)for(let x=0;x<w.width_cells;x++)if(grid[z][x]===0){
        ctx.fillStyle=panel.floor===0?'#263c37':'#303a40';
        ctx.fillRect(mapX+x*w.cell_size*SCALE,MAP_Y+z*w.cell_size*SCALE,w.cell_size*SCALE,w.cell_size*SCALE);
      }
      ctx.save();ctx.setLineDash([4,4]);ctx.strokeStyle='#607076';ctx.lineWidth=.8;
      for(let col=1;col<w.room_cols;col++){
        const x=mapX+col*w.room_size*w.cell_size*SCALE;ctx.beginPath();ctx.moveTo(x,MAP_Y);ctx.lineTo(x,MAP_Y+worldDepth*SCALE);ctx.stroke();
      }
      for(let row=1;row<w.room_rows;row++){
        const y=MAP_Y+row*w.room_size*w.cell_size*SCALE;ctx.beginPath();ctx.moveTo(mapX,y);ctx.lineTo(mapX+worldWidth*SCALE,y);ctx.stroke();
      }
      ctx.restore();
      const floorY=w.floor_levels[panel.floor];
      walls.filter(b=>floorY>=b.minY-.001&&floorY<=b.maxY+.001).forEach(b=>{
        const p=worldPoint(layout,panel.x+82,b.cx??((b.minX+b.maxX)/2),b.cz??((b.minZ+b.maxZ)/2));
        ctx.fillStyle=b.stairLandingFence?'#d5b675':b.isBridge?'#9b8152':'#867b70';
        ctx.fillRect(p.x-(b.maxX-b.minX)*SCALE/2,p.y-(b.maxZ-b.minZ)*SCALE/2,Math.max(1,(b.maxX-b.minX)*SCALE),Math.max(1,(b.maxZ-b.minZ)*SCALE));
      });
      stairBoxes.filter(b=>b.stairLandingFence&&floorY>=b.minY-.001&&floorY<=b.maxY+.001).forEach(b=>{
        const p=worldPoint(layout,mapX,(b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2);ctx.fillStyle='#d5b675';
        ctx.fillRect(p.x-(b.maxX-b.minX)*SCALE/2,p.y-(b.maxZ-b.minZ)*SCALE/2,Math.max(1,(b.maxX-b.minX)*SCALE),Math.max(1,(b.maxZ-b.minZ)*SCALE));
      });
      const floorGates=gates.filter(g=>Math.abs(g.floorY-w.floor_levels[panel.floor])<.1);
      floorGates.forEach(g=>{
        const p=worldPoint(layout,mapX,g.cx,g.cz);ctx.fillStyle='#b56856';ctx.fillRect(p.x-g.w*SCALE/2,p.y-g.d*SCALE/2,Math.max(3,g.w*SCALE),Math.max(3,g.d*SCALE));
        drawText(g.id==='shortcut_f0'?'S1':'S2',p.x+6,p.y-5,'#f2c0a6','700 10px system-ui');
        addTarget(layout,presetId,{...p,panelX:mapX,x:g.cx,z:g.cz,y:w.floor_levels[panel.floor],floor:panel.floor},'Запертые ворота шортката '+g.id);
      });
      (layout.staircases||[]).forEach((stair,i)=>{
        const sideOffset=stair.width/2+(presetId===2 ? 0.12 : 0.25);
        for(const side of [-1,1]){
          const a=worldPoint(layout,mapX,stair.x+side*sideOffset,stair.z),b=worldPoint(layout,mapX,stair.x+side*sideOffset,stair.z+stair.run);
          ctx.strokeStyle='#cfad68';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        }
        const mid=worldPoint(layout,mapX,stair.x,stair.z+stair.run*.5);
        drawText(`Л${i+1} ↕`,mid.x+4,mid.y,'#f0d496','700 9px system-ui');
        addTarget(layout,presetId,{...mid,panelX:mapX,x:stair.x,z:stair.z+stair.run*.5,y:w.floor_levels[panel.floor],floor:panel.floor},`Лестница ${i+1}`);
      });
      const lift=layout.lift,liftPoint=worldPoint(layout,mapX,lift.x,lift.z);
      ctx.strokeStyle='#b9d9dc';ctx.lineWidth=2;ctx.beginPath();ctx.arc(liftPoint.x,liftPoint.y,3.25*SCALE,0,Math.PI*2);ctx.stroke();
      drawText('ЛИФТ ↕',liftPoint.x+6,liftPoint.y-6,'#c7e0e2','700 9px system-ui');
      addTarget(layout,presetId,{...liftPoint,panelX:mapX,x:lift.x,z:lift.z,y:w.floor_levels[panel.floor],floor:panel.floor},'Лифт');
      layout.rooms[panel.floor].forEach(room=>{
        const centerX=w.origin_x+(room.col+.5)*w.room_size*w.cell_size,centerZ=w.origin_z+(room.row+.5)*w.room_size*w.cell_size;
        const p=worldPoint(layout,mapX,centerX,centerZ);drawText(String(room.room+1),p.x-3,p.y+3,'#b4c0bb','9px system-ui');
      });
      floorSpawns.forEach((spawn,index)=>{
        const p=worldPoint(layout,mapX,spawn.x,spawn.z),r=spawn.type==='boss'?5.2:3.2;
        ctx.fillStyle=palette[spawn.type]||'#e2a45e';ctx.strokeStyle='#111719';ctx.lineWidth=1.2;
        ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
        if(spawn.type==='boss'){ctx.strokeStyle='#fff0b5';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(p.x,p.y,7.2,0,Math.PI*2);ctx.stroke();}
        canvasTargets.push({x:p.x,y:p.y,worldX:spawn.x,worldZ:spawn.z,floor:panel.floor,label:`${spawn.label} · комната ${spawn.room+1}`});
      });
      ctx.strokeStyle='#9aa6a1';ctx.lineWidth=1;ctx.strokeRect(mapX,MAP_Y,worldWidth*SCALE,worldDepth*SCALE);
    }
    const edgeCount=layout.layers.reduce((sum,layer)=>sum+layer.room_graph.length,0);
    const colliderCount=walls.length+gates.length+stairBoxes.length;
    status.textContent=`Preset ${presetId} · seed ${layout.seed} · origin (${w.origin_x}, ${w.origin_z}) · cell ${w.cell_size} · ${w.width_cells}×${w.depth_cells} cells · ${layout.rooms.flat().length} rooms · ${spawns.length} enemies · ${layout.staircases.length} stairs · ${gates.length} shortcuts · ${colliderCount} wall/rail/gate colliders · ${edgeCount} room links.`;
  }
  function drawPlaceholder(id){
    canvasTargets.length=0;ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#121a1d';ctx.fillRect(32,18,1536,470);ctx.strokeStyle='#35464a';ctx.strokeRect(32.5,18.5,1535,469);
    drawText(`PRESET ${id} · ЗАГОТОВКА`,86,92,'#e8d7b1','700 23px Georgia,serif');
    drawText('Слот зарезервирован под отдельный нелинейный маршрут. Игровая геометрия пока не создана.',86,132,'#c4ceca','15px system-ui');
    drawText('Сохраняемый координатный контракт: 45×18 клеток · клетка 6 ед. · уровни Y=0/17 · 3 лестницы · лифт · 2 шортката.',86,168,'#9fadaa','12px system-ui');
    drawText('Этот слот является редакторской заготовкой и не загружается в игровую сцену.',86,205,'#d09c79','12px system-ui');
    status.textContent=`Preset ${id} · заготовка без runtime-геометрии и врагов; игровой маршрут ещё не подключён.`;
  }
  async function selectPreset(id){
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.worldPreset===String(id))));
    if(!presets[id]){drawPlaceholder(Number(id));return;}
    status.textContent=`Загружаю Preset ${id}…`;
    try{
      let layout=layouts.get(Number(id));
      if(!layout){const response=await fetch(presets[id].file+'?v='+BUILD_VERSION,{cache:'no-cache'});if(!response.ok)throw new Error(`HTTP ${response.status} при загрузке ${presets[id].file}`);layout=await response.json();}
      if(layout.schema!=='bb-dungeon-layout/1'||layout.world?.origin_x!==-135||layout.world?.origin_z!==-54||layout.layers?.length!==2||layout.rooms?.length!==2)throw new Error('Layout не совпадает с координатным контрактом Паучьего замка.');
      layouts.set(Number(id),layout);drawPreset(layout,Number(id));
    }catch(error){ctx.clearRect(0,0,canvas.width,canvas.height);status.textContent=`Не удалось загрузить Preset ${id}: ${error.message}`;}
  }
  canvas.addEventListener('click',event=>{
    const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)*canvas.width/rect.width,y=(event.clientY-rect.top)*canvas.height/rect.height;
    let closest=null,distance=Infinity;
    canvasTargets.forEach(target=>{const d=Math.hypot(target.x-x,target.y-y);if(d<distance){distance=d;closest=target;}});
    if(closest&&distance<15)status.textContent=`${closest.label} · floor Y=${closest.floor*17} · world X=${closest.worldX.toFixed(2)}, Z=${closest.worldZ.toFixed(2)}.`;
  });
  buttons.forEach(button=>button.addEventListener('click',()=>selectPreset(Number(button.dataset.worldPreset))));
  selectPreset(1);
})();
