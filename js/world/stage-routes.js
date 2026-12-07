const STAGE_BOSS_ARENA_INNER_CELLS={min:2,max:6};

function classifyStageRouteTransition(previous,next,visited=new Set()){
  if(!previous||!next)return null;
  if(next.floor===1&&next.room===8&&visited.has('0:5'))return 'safe';
  if(next.floor===1&&next.room===9)return 'short';
  return null;
}

function resetStageRouteTracking(enabled=true){
  stageBossRoutesEnabled=!!enabled;stageRouteBranch=null;stageRoutePreviousRoom=null;
  stageRouteRooms=new Set();stageRouteExit=null;
}

function getStageBossArenaCandidates(locationIndex=currentLocation){
  const candidates=[{floor:1,room:8},{floor:1,room:9}];
  if(!stageBossRoutesEnabled)return [{floor:1,room:9}];
  const layout=locationIndex===3?window.BB_GENERATED_DUNGEON_LAYOUT:null;
  if(locationIndex===3&&Array.isArray(layout?.shortcuts)){
    layout.shortcuts.forEach(shortcut=>{
      const floor=Number(shortcut.floor);
      const room=Number(shortcut.rooms?.[1]);
      if(Number.isInteger(room))candidates.push({floor,room});
    });
  }else candidates.push({floor:0,room:7},{floor:1,room:7});
  const seen=new Set();
  return candidates.filter(candidate=>{
    if(!Number.isInteger(candidate.floor)||candidate.floor<0||candidate.floor>1||
      !Number.isInteger(candidate.room)||candidate.room<0||candidate.room>=ROOMS_PER_FLOOR)return false;
    const key=`${candidate.floor}:${candidate.room}`;
    if(seen.has(key))return false;
    seen.add(key);return true;
  });
}

function getStageBossArena(branch=stageRouteBranch,arrival=null){
  if(branch==='secret'&&stageRouteExit)return {...stageRouteExit};
  if(branch==='safe'&&arrival&&arrival.floor===1&&arrival.room===8)return {...arrival};
  if(branch==='safe')return {floor:1,room:8};
  if(branch==='short')return {floor:1,room:9};
  return null;
}

function recordStageRouteRoom(){
  if(!stageBossRoutesEnabled||!hunter||typeof roomAtWorldPosition!=='function')return;
  const next={floor:currentFloorIndex,room:roomAtWorldPosition(hunter.position.x,hunter.position.z)};
  const key=`${next.floor}:${next.room}`;
  if(!stageRouteRooms)stageRouteRooms=new Set();
  const previous=stageRoutePreviousRoom;
  if(previous&&(previous.floor!==next.floor||previous.room!==next.room)&&!stageRouteBranch){
    const branch=classifyStageRouteTransition(previous,next,stageRouteRooms);
    if(branch&&typeof activateStageBossArena==='function')activateStageBossArena(branch,getStageBossArena(branch,next));
  }
  stageRouteRooms.add(key);stageRoutePreviousRoom=next;
}

function markStageShortcutRoute(gate){
  if(!stageBossRoutesEnabled||!gate||stageRouteBranch==='secret'||enemies.some(enemy=>enemy.type==='boss'))return false;
  const rooms=gate.routeRooms||[],room=Number.isInteger(rooms[1])?rooms[1]:7;
  stageRouteBranch='secret';stageRouteExit={floor:gate.floorIndex,room};
  if(typeof activateStageBossArena==='function')activateStageBossArena('secret',stageRouteExit);
  return true;
}

function getStageBossArenaBounds(floor,room,margin=0){
  const col=room%ROOM_COLS,row=Math.floor(room/ROOM_COLS);
  const roomX=stageBounds.minX+col*ROOM_WORLD_SIZE,roomZ=stageBounds.minZ+row*ROOM_WORLD_SIZE;
  const cellMin=STAGE_BOSS_ARENA_INNER_CELLS.min*cellSize-margin;
  const cellMax=(STAGE_BOSS_ARENA_INNER_CELLS.max+1)*cellSize+margin;
  return {minX:roomX+cellMin,maxX:roomX+cellMax,minZ:roomZ+cellMin,maxZ:roomZ+cellMax,
    minY:FLOOR_LEVELS[floor]-0.2,maxY:FLOOR_LEVELS[floor]+10.8,floor,room};
}

function isStageBossArenaPoint(x,z,y){
  return getStageBossArenaCandidates(currentLocation).some(candidate=>{
    const bounds=getStageBossArenaBounds(candidate.floor,candidate.room,0);
    return x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ&&y>=bounds.minY&&y<=bounds.maxY;
  });
}

function carveStageBossArenaGrid(grid,floor,room){
  if(!stageBossRoutesEnabled||!getStageBossArenaCandidates(currentLocation).some(candidate=>candidate.floor===floor&&candidate.room===room))return;
  const {min,max}=STAGE_BOSS_ARENA_INNER_CELLS;
  for(let z=min;z<=max;z++)for(let x=min;x<=max;x++)grid[z][x]=0;
  const layout=currentLocation===3?window.BB_GENERATED_DUNGEON_LAYOUT:null;
  if(!layout)return;
  const row=Math.floor(room/ROOM_COLS),col=room%ROOM_COLS,globalGrid=layout.layers?.[floor]?.grid;
  if(globalGrid)for(let z=min;z<=max;z++)for(let x=min;x<=max;x++)if(globalGrid[row*mazeSize+z])globalGrid[row*mazeSize+z][col*mazeSize+x]=0;
  const authored=layout.rooms?.[floor]?.[room]?.grid;
  if(authored)for(let z=min;z<=max;z++)for(let x=min;x<=max;x++)authored[z][x]=0;
}

function carveStageBossArenaVisuals(root){
  if(!stageBossRoutesEnabled||currentLocation!==3||!root)return;
  root.updateMatrixWorld(true);
  const bounds=getStageBossArenaCandidates(currentLocation).map(candidate=>getStageBossArenaBounds(candidate.floor,candidate.room,0));
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),normal=new THREE.Vector3(),edge=new THREE.Vector3();
  root.traverse(object=>{
    if(!object.isMesh||!object.geometry?.attributes?.position)return;
    const source=object.geometry;
    if(!source.boundingBox)source.computeBoundingBox();
    const worldBox=source.boundingBox.clone().applyMatrix4(object.matrixWorld);
    if(!bounds.some(arena=>worldBox.max.x>=arena.minX&&worldBox.min.x<=arena.maxX&&worldBox.max.z>=arena.minZ&&worldBox.min.z<=arena.maxZ&&worldBox.max.y>=arena.minY&&worldBox.min.y<=arena.maxY))return;
    const index=source.index,position=source.attributes.position,count=index?index.count:position.count;
    const ranges=source.groups.length?source.groups:[{start:0,count,materialIndex:0}],kept=[],newGroups=[];
    ranges.forEach(group=>{
      const start=kept.length,end=Math.min(count,group.start+group.count);
      for(let i=group.start;i+2<end;i+=3){
        const ia=index?index.getX(i):i,ib=index?index.getX(i+1):i+1,ic=index?index.getX(i+2):i+2;
        a.fromBufferAttribute(position,ia).applyMatrix4(object.matrixWorld);
        b.fromBufferAttribute(position,ib).applyMatrix4(object.matrixWorld);
        c.fromBufferAttribute(position,ic).applyMatrix4(object.matrixWorld);
        normal.subVectors(b,a).cross(edge.subVectors(c,a)).normalize();
        const mx=(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3,mz=(a.z+b.z+c.z)/3;
        const cut=Math.abs(normal.y)<0.58&&bounds.some(arena=>mx>=arena.minX&&mx<=arena.maxX&&mz>=arena.minZ&&mz<=arena.maxZ&&my>=arena.minY&&my<=arena.maxY);
        if(cut)continue;
        kept.push(ia,ib,ic);
      }
      if(kept.length>start)newGroups.push({start,count:kept.length-start,materialIndex:group.materialIndex||0});
    });
    if(kept.length===count)return;
    const carved=source.clone();carved.setIndex(kept);carved.clearGroups();
    newGroups.forEach(group=>carved.addGroup(group.start,group.count,group.materialIndex));
    object.geometry=carved;
  });
}
