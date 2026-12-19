function getFloorHeightAt(x,z,currentY=0,previousZ=z,previousX=x){
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET&&typeof getDevSandboxFloorHeightAt==='function'){
    const sandboxFloor=getDevSandboxFloorHeightAt(x,z,currentY,previousZ);
    if(sandboxFloor!==null)return sandboxFloor;
  }
  for(const elevator of stageElevators){
    if(elevator.topCover?.visible&&Math.abs(x-elevator.x)<=3.25&&Math.abs(z-elevator.z)<=3.25&&Math.abs(currentY-elevator.upperY)<2.8) return elevator.upperY;
    if(Math.abs(x-elevator.x)<=2.35&&Math.abs(z-elevator.z)<=2.35&&Math.abs(currentY-(elevator.currentY+0.4))<2.8) return elevator.currentY+0.4;
  }
  if(currentLocation===1&&typeof getCathedralExteriorFloorAt==='function'){
    const exteriorFloor=getCathedralExteriorFloorAt(x,z,currentY);
    if(exteriorFloor!==null)return exteriorFloor;
  }
  let inLowerVoid=false;
  if(currentLocation===2){
    for(let i=0;i<mountainFloorVoids.length;i++){
      const hole=mountainFloorVoids[i];
      if(x>=hole.x0&&x<=hole.x1&&z>=hole.z0&&z<=hole.z1){inLowerVoid=true;break;}
    }
  }
  let hasReachable=false,highestReachable=-Infinity;
  for(let i=0;i<FLOOR_LEVELS.length;i++){
    const y=FLOOR_LEVELS[i];
    if(y>currentY+0.6||y<currentY-1.35||(y===0&&inLowerVoid))continue;
    let excludedByStair=false;
    for(let j=0;j<stairs.length;j++){
      const stair=stairs[j];
      if(stair.type==='spiral'){
        const distance=Math.hypot(x-stair.x,z-stair.z);
        if(distance<=stair.radius+stair.width/2+1.8&&Math.abs(y-stair.upperY)<0.001){excludedByStair=true;break;}
        continue;
      }
      const side=stair.axis==='x'?Math.abs(z-stair.z):Math.abs(x-stair.x),along=(stair.axis==='x'?x-stair.x:z-stair.z);
      if(side<=stair.width/2+0.8&&along>=-1&&along<=stair.run+1&&Math.abs(y-stair.upperY)<0.001){excludedByStair=true;break;}
    }
    if(!excludedByStair&&(!hasReachable||y>highestReachable)){hasReachable=true;highestReachable=y;}
  }
  for(let i=0;i<stairs.length;i++){
    const stair=stairs[i];
    if(stair.type==='spiral'){
      if(Math.hypot(x-stair.x,z-stair.z)>stair.radius+stair.width/2+1.8)continue;
      const spiralY=getSpiralStairHeight(stair,x,z,currentY);
      if(spiralY!==null&&spiralY<=currentY+0.8&&spiralY>=currentY-2.0&&(!hasReachable||spiralY>highestReachable)){hasReachable=true;highestReachable=spiralY;}
      continue;
    }
    const side=stair.axis==='x'?Math.abs(z-stair.z):Math.abs(x-stair.x),along=(stair.axis==='x'?x-stair.x:z-stair.z);
    if(side>stair.width/2+0.8||along< -1||along>stair.run+1)continue;
    const previousAlong=stair.axis==='x'?previousX-stair.x:previousZ-stair.z;
    const t=Math.max(0,Math.min(1,along/stair.run));
    const stairY=stair.lowerY+(stair.upperY-stair.lowerY)*t;
    if((stairY<=currentY+0.6&&stairY>=currentY-1.35&&(stairY<=currentY+0.0001||along>previousAlong+0.0001))||stairY<currentY-1.35){
      if(!hasReachable||stairY>highestReachable){hasReachable=true;highestReachable=stairY;}
    }
  }
  if(currentLocation===2){
    for(let i=0;i<mountainWalkableSurfaces.length;i++){
      const surface=mountainWalkableSurfaces[i];
      if(x>=surface.minX&&x<=surface.maxX&&z>=surface.minZ&&z<=surface.maxZ&&surface.y<=currentY+0.6&&surface.y>=currentY-1.35&&(!hasReachable||surface.y>highestReachable)){
        hasReachable=true;highestReachable=surface.y;
      }
    }
  }
  if(hasReachable)return highestReachable;
  if(inLowerVoid&&currentY>=-0.6) return -0.7;
  if(currentLocation===2&&currentY<0) return currentY;
  let closest=FLOOR_LEVELS[0],closestDistance=Math.abs(closest-currentY);
  for(let i=1;i<FLOOR_LEVELS.length;i++){
    const y=FLOOR_LEVELS[i],distance=Math.abs(y-currentY);
    if(distance<closestDistance){closest=y;closestDistance=distance;}
  }
  return closest;
}

function startStairFallAnimation(targetY,options={}){
  if(!hunter||stairFallAnimation)return false;
  stairFallAnimation={startY:hunter.position.y,targetY,elapsed:0,duration:1,...options};
  player.isAttacking=false;player.isDodging=false;
  player.currentAttack=null;player.attackBuffer=false;player.dodgeBuffer=false;player.invincible=false;
  if(typeof cancelActiveAttackCharge==='function')cancelActiveAttackCharge();
  else player.isCharging=false;
  if(typeof moveData.cancel==='function')moveData.cancel();
  else{moveData.active=false;moveData.x=0;moveData.y=0;}
  player.sprintTime=0;
  return true;
}

function updateHunterFloor(previousZ,previousX=hunter?hunter.position.x:0){
  if(!hunter) return;
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET){
    hunter.position.y=getFloorHeightAt(hunter.position.x,hunter.position.z,hunter.position.y,previousZ,previousX);
    if(typeof updateDevSandboxLocationLabel==='function')updateDevSandboxLocationLabel(false);
    return;
  }
  if(currentLocation===1&&!stairFallAnimation&&typeof getCathedralFatalFallAt==='function'){
    const fall=getCathedralFatalFallAt(hunter.position.x,hunter.position.z,hunter.position.y);
    if(fall){
      stairFallAnimation={startY:hunter.position.y,targetY:fall.targetY,elapsed:0,duration:1,fatalFall:true,bloodStainPosition:fall.bloodStainPosition};
      player.isAttacking=false;player.isDodging=false;player.currentAttack=null;player.attackBuffer=false;player.dodgeBuffer=false;player.invincible=false;
      if(typeof cancelActiveAttackCharge==='function')cancelActiveAttackCharge();else player.isCharging=false;
      if(typeof moveData.cancel==='function')moveData.cancel();else{moveData.active=false;moveData.x=0;moveData.y=0;}
      player.sprintTime=0;return;
    }
  }
  if(currentLocation===2){
    const fall=mountainFallZones.find(zone=>hunter.position.x>=zone.minX&&hunter.position.x<=zone.maxX&&hunter.position.z>=zone.minZ&&hunter.position.z<=zone.maxZ&&
      (!zone.centerX||Math.hypot(hunter.position.x-zone.centerX,hunter.position.z-zone.centerZ)>=zone.minRadius)&&hunter.position.y>=zone.minY&&hunter.position.y<=zone.maxY);
    if(fall){
      const checkpoint=player.respawnPoint&&(player.respawnPoint.loc===undefined||player.respawnPoint.loc===currentLocation)?player.respawnPoint:null;
      const respawn=checkpoint||{x:stageBounds.minX+cellSize*1.5,z:stageBounds.minZ+cellSize*1.5,y:0};
      player.hp=Math.max(1,player.hp-(fall.damage||25));
      hunter.position.set(respawn.x,respawn.y||0,respawn.z);
      player.screenShake=0.55;
      if(typeof damageFlash==='function') damageFlash();
      sfx('hit');updateHUD();notify('СОРВАЛИСЬ С ОБРЫВА — ВОЗВРАЩЕНИЕ К ПОСЛЕДНЕМУ ФОНАРЮ');
    }
  }
  const x=hunter.position.x,z=hunter.position.z,previousY=hunter.position.y;
  const floorY=getFloorHeightAt(x,z,previousY,Number.isFinite(previousZ)?previousZ:z,Number.isFinite(previousX)?previousX:x);
  let landedOnStair=false;
  for(let i=0;i<stairs.length;i++){
    const stair=stairs[i];
    if(stair.type==='spiral'){
      const spiralY=getSpiralStairHeight(stair,x,z,previousY);
      if(Math.hypot(x-stair.x,z-stair.z)<=stair.radius+stair.width/2+1.8&&spiralY!==null&&Math.abs(floorY-spiralY)<0.35){landedOnStair=true;break;}
      continue;
    }
    const along=stair.axis==='x'?x-stair.x:z-stair.z,side=stair.axis==='x'?Math.abs(z-stair.z):Math.abs(x-stair.x);
    if(side>stair.width/2+0.8||along<0.25||along>stair.run+0.8)continue;
    const stairY=stair.lowerY+(stair.upperY-stair.lowerY)*Math.max(0,Math.min(1,along/stair.run));
    if(stairY>stair.lowerY+0.15&&Math.abs(floorY-stairY)<0.2){landedOnStair=true;break;}
  }
  if(previousY-floorY>1.35&&!stairFallAnimation){
    const damageOnLanding = previousY>=FLOOR_LEVELS[1]-1.35
      && Math.abs(floorY-FLOOR_LEVELS[0])<0.05 && !landedOnStair;
    startStairFallAnimation(floorY,{damageOnLanding});
    return;
  }
  hunter.position.y=floorY;
  const nextFloor=Math.abs(hunter.position.y-FLOOR_LEVELS[1])<FLOOR_HEIGHT/2?1:0;
  if(nextFloor!==currentFloorIndex){ currentFloorIndex=nextFloor; updateStageLocationLabel(true); }
}

function updateStairFallAnimation(dt){
  const fall=stairFallAnimation;
  if(!fall||!hunter) return false;
  fall.elapsed=Math.min(fall.duration,fall.elapsed+Math.max(0,dt));
  const t=fall.duration>0?fall.elapsed/fall.duration:1;
  const eased=t*t*(3-2*t);
  hunter.position.y=fall.startY+(fall.targetY-fall.startY)*eased;
  if(t<1) return true;
  hunter.position.y=fall.targetY;
  stairFallAnimation=null;
  if(fall.fatalFall){die({respawnAtCheckpoint:true,bloodStainPosition:fall.bloodStainPosition});return true;}
  if(fall.damageOnLanding){
    player.hp=Math.max(0,player.hp-(Number.isFinite(fall.damage)?fall.damage:10));
    player.screenShake=Math.max(player.screenShake,0.2);
    if(typeof damageFlash==='function') damageFlash();
    sfx('hit');updateHUD();
  }
  const nextFloor=Math.abs(hunter.position.y-FLOOR_LEVELS[1])<FLOOR_HEIGHT/2?1:0;
  if(nextFloor!==currentFloorIndex){ currentFloorIndex=nextFloor; updateStageLocationLabel(true); }
  if(player.hp<=0&&!player.isDead) die();
  return true;
}

function updateStageLocationLabel(show=false){
  if(!scene || gameMode!==GameMode.PLAYING || !hunter) return;
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET&&typeof updateDevSandboxLocationLabel==='function'){
    updateDevSandboxLocationLabel(show);
    return;
  }
  recordStageRouteRoom();
  const room=roomAtWorldPosition(hunter.position.x,hunter.position.z),label=currentLocation+'-'+currentFloorIndex+'-'+room;
  if(label===lastRoomNotice) return;
  lastRoomNotice=label;
  $('locName').textContent=LOCATIONS[currentLocation]+' · ЭТАЖ '+(currentFloorIndex+1)+' · КОМНАТА '+String(room+1).padStart(2,'0');
  if(show){ $('locName').classList.remove('show'); void $('locName').offsetWidth; $('locName').classList.add('show'); }
}
