function loadLocation(idx,options={}){
  const isDevDungeonPreset=options.devDungeonPreset===true&&idx===3&&window.devSandboxActive&&window.BB_ACTIVE_DUNGEON_PRESET>0;
  if(window.devSandboxActive&&!isDevDungeonPreset){notify('СЮЖЕТНЫЕ ЛОКАЦИИ ОТКЛЮЧЕНЫ В ТЕСТОВОЙ КАРТЕ');return false;}
  idx=Math.max(0,Math.min(LOCATIONS.length-1,idx|0));
  if(!isDevDungeonPreset&&!canEnterLocation(idx)){notify('СЮЖЕТНЫЙ ПУТЬ ЕЩЁ ЗАКРЫТ');return false;}
  generatedDungeonLoadToken++;
  clearWorld();
  if(isDevDungeonPreset)window.devSandboxActive=true;
  gameMode = GameMode.PLAYING;
  currentLocation = idx;
  currentFloorIndex=0; lastRoomNotice='';
  stageBounds={minX:-STAGE_WORLD_WIDTH/2,minZ:-STAGE_WORLD_DEPTH/2,maxX:STAGE_WORLD_WIDTH/2,maxZ:STAGE_WORLD_DEPTH/2};
  const mood = LOCATION_MOODS[idx] || LOCATION_MOODS[0];
  currentSkyColor = mood.sky;
  currentFogDensity = mood.fog*0.62;
  scene.background = new THREE.Color(currentSkyColor).multiplyScalar(skyBrightness);
  scene.fog = new THREE.FogExp2(currentSkyColor, currentFogDensity);
  scene.fog.color.copy(scene.background);
  if(lightingRefs.moonMesh){lightingRefs.moonMesh.visible=true;lightingRefs.moonMesh.scale.setScalar(idx===2?0.55:1);}
  if(lightingRefs.glow){lightingRefs.glow.visible=true;lightingRefs.glow.scale.setScalar(idx===2?0.62:1);}
  if(window._rainMesh)window._rainMesh.visible=idx!==2;

  $('locName').textContent = LOCATIONS[idx];
  $('locName').classList.remove('show'); void $('locName').offsetWidth;
  $('locName').classList.add('show');
  $('bossWrap').classList.remove('show');
  const ox=stageBounds.minX,oz=stageBounds.minZ;
  let cathedralExteriorBossSpawn=null;
  const mountainRoute=idx===2?getMountainRouteLayout(ox,oz):null;
  const gothicLayout=idx===2?getGothicChasmLayout(ox,oz):null;
  const floorRooms=[buildStageFloor(idx,0,ox,oz),buildStageFloor(idx,1,ox,oz)];
  const generatedStaircases=idx===3?window.BB_GENERATED_DUNGEON_LAYOUT?.staircases:null;
  const stairSpecs=generatedStaircases&&generatedStaircases.length
    ?generatedStaircases.map(stair=>({...stair,style:'stone'}))
    :idx===2?[]
    :[
      {col:2,row:0,run:28,width:4.8,style:'stone'},
      {col:0,row:1,run:25,width:4.6,style:'wood'},
      {col:4,row:0,run:28,width:3.4,style:'rope'}
    ];
  const stairHoles=stairSpecs.map(spec=>{
    if(spec.col!==undefined){
      const roomX=ox+spec.col*ROOM_WORLD_SIZE,roomZ=oz+spec.row*ROOM_WORLD_SIZE;
      spec.x=roomX+ROOM_WORLD_SIZE/2;spec.z=roomZ+12;
    }
    return {x0:spec.x-spec.width/2-0.8,x1:spec.x+spec.width/2+0.8,z0:spec.z-1,z1:spec.z+spec.run+1};
  });
  const elevatorX=ox+3*ROOM_WORLD_SIZE+ROOM_WORLD_SIZE/2;
  const elevatorZ=oz+ROOM_WORLD_SIZE+ROOM_WORLD_SIZE/2;
  stairHoles.push({x0:elevatorX-3.25,x1:elevatorX+3.25,z0:elevatorZ-3.25,z1:elevatorZ+3.25});
  const cathedralExitX=ox+4*ROOM_WORLD_SIZE+ROOM_WORLD_SIZE/2,cathedralExitZ=oz+STAGE_WORLD_DEPTH/2;
  const cathedralExitVoid=idx===1?{x0:ox+4*ROOM_WORLD_SIZE-10,x1:ox+5*ROOM_WORLD_SIZE+10,z0:cathedralExitZ,z1:cathedralExitZ+10.1}:null;
  const exteriorVoids=cathedralExitVoid?[cathedralExitVoid]:[];
  const lowerFloorOpenings=idx===2?[mountainRoute.wellOpening,mountainRoute.spiralOpening,gothicLayout.void]:exteriorVoids;
  mountainFloorVoids=idx===2?lowerFloorOpenings:[];
  const upperFloorHoles=stairHoles.concat(mountainRoute?mountainRoute.fallOpenings:[],idx===2?[{x0:gothicLayout.void.x0-4,x1:gothicLayout.void.x1+4,z0:gothicLayout.void.z0-4,z1:gothicLayout.void.z1+4}]:[],exteriorVoids);
  stageSpawnExclusionsByFloor=[lowerFloorOpenings,upperFloorHoles];
  stageSpawnFacingTargets=Object.create(null);
  stairSpecs.forEach(spec=>{
    const target={x:spec.x,z:spec.z+spec.run*0.5};
    if(spec.col!==undefined&&spec.row!==undefined){
      const roomIndex=spec.row*ROOM_COLS+spec.col;
      stageSpawnFacingTargets[`0:${roomIndex}`]=target;
      stageSpawnFacingTargets[`1:${roomIndex}`]=target;
    }else{
      floorRooms.flat().forEach(room=>{
        const centerX=room.roomX+ROOM_WORLD_SIZE/2,centerZ=room.roomZ+ROOM_WORLD_SIZE/2;
        if(Math.hypot(centerX-spec.x,centerZ-spec.z)<ROOM_WORLD_SIZE*0.55){
          stageSpawnFacingTargets[`${room.floorIndex}:${room.roomIndex}`]=target;
        }
      });
    }
  });
  stageSpawnFacingTargets[`0:${ROOM_COLS+3}`]={x:elevatorX,z:elevatorZ};
  stageSpawnFacingTargets[`1:${ROOM_COLS+3}`]={x:elevatorX,z:elevatorZ};
  const floorMargin=10;
  const floorSegmentSpacing=idx===2?6:3;
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[0],lowerFloorOpenings,false,floorSegmentSpacing);
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[1],upperFloorHoles,false,floorSegmentSpacing);
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[1]-1.5,upperFloorHoles,true,floorSegmentSpacing);
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[0]+FLOOR_HEIGHT-1.5,stairHoles.concat(exteriorVoids),true,floorSegmentSpacing);
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[1]+FLOOR_HEIGHT-1.5,[],true,floorSegmentSpacing);
  applyUnifiedCathedralSurfaces();
  stairSpecs.forEach(spec=>{
    const isSketchedUpperPassage=idx===1&&spec===stairSpecs[0]&&!(generatedStaircases&&generatedStaircases.length);
    const topOffset=((spec.z+spec.run-oz)%ROOM_WORLD_SIZE+ROOM_WORLD_SIZE)%ROOM_WORLD_SIZE;
    const upperPassageFenceLength=isSketchedUpperPassage?ROOM_WORLD_SIZE-topOffset:0;
    if(generatedStaircases&&generatedStaircases.length){
      if(window.BB_ACTIVE_DUNGEON_PRESET===2)addWalkableStaircase(spec.x,spec.z,spec.lower_y,spec.upper_y,spec.run,spec.width,'stone');
      else registerGeneratedDungeonStaircase(spec);
    }
    else addWalkableStaircase(spec.x,spec.z,FLOOR_LEVELS[0],FLOOR_LEVELS[1],spec.run,spec.width,spec.style,{upperPassageFenceLength});
  });
  if(idx===3&&window.BB_ACTIVE_DUNGEON_PRESET===2)buildGeneratedDungeonBridgeRailings(window.BB_GENERATED_DUNGEON_LAYOUT);
  addStageElevator(elevatorX,elevatorZ,FLOOR_LEVELS[0],FLOOR_LEVELS[1],idx>0);
  if(idx!==3&&idx!==2) buildGothicRoomArchitecture(floorRooms,idx,stairSpecs,elevatorX,elevatorZ);
  const shortcutX=idx===2?gothicLayout.centerX+66:ox+2.5*ROOM_WORLD_SIZE;
  const shortcutZ=idx===2?gothicLayout.lowerZ+18:oz+ROOM_WORLD_SIZE;
  const generatedShortcuts=idx===3?window.BB_GENERATED_DUNGEON_LAYOUT?.shortcuts:null;
  if(generatedShortcuts&&generatedShortcuts.length){
    generatedShortcuts.forEach(gate=>addShortcutGate(gate.world_x,gate.world_z,FLOOR_LEVELS[gate.floor],idx,gate.floor,{farSideOnly:gate.opens_from==='far_side'}));
  }else{
    for(let floor=0;floor<FLOOR_LEVELS.length;floor++) addShortcutGate(shortcutX,shortcutZ,FLOOR_LEVELS[floor],idx,floor);
  }
  if(idx===0) buildOedonChapelFoyer(floorRooms[0][0],FLOOR_LEVELS[0]);
  scatterCryptAtmosphere(floorRooms,idx);
  buildLocationLandmarks(idx,ox,oz);
  buildCampaignTargets(idx,ox,oz);
  if(idx===2){
    buildMountainRoute(ox,oz);loadCathedralHallSlice(gothicLayout.centerX,0,gothicLayout.lowerZ,2,1.0);
  }
  buildRegionalVisuals(idx,floorRooms,ox,oz);
  if(idx===1) loadCathedralGroundSlice(floorRooms[0]&&floorRooms[0][0]);
  if(idx===1) cathedralExteriorBossSpawn=buildCathedralExteriorRoute(cathedralExitX,cathedralExitZ).bossSpawn;
  createDistantHorizon(idx);
  rebuildWallCollisionGrid();
  spawnDustMotes(60);
  if(idx===3&&window.BB_ACTIVE_DUNGEON_PRESET!==2) loadGeneratedDungeonArt();
  const startRoom=floorRooms[0][0];
  const spawnX=startRoom.roomX+cellSize*3.5;
  const spawnZ=startRoom.roomZ+cellSize*3.5;
  spawnLantern(spawnX+2.4,spawnZ+1.0,true,FLOOR_LEVELS[0]);
  player.respawnPoint={x:spawnX,z:spawnZ,y:FLOOR_LEVELS[0],loc:idx,floor:0};
  if(hunter){
    hunter.position.set(spawnX,FLOOR_LEVELS[0],spawnZ);
    hunter.rotation.x = 0;
    hunter.rotation.y = Math.PI;
  }
  camera.position.set(spawnX,FLOOR_LEVELS[0]+cameraHeight,spawnZ+cameraDistance);
  cameraAngle = 0;
  const bossNames=['CLERIC BEAST','BLOOD-STARVED BEAST','SHADOW OF YHARNAM','MOON PRESENCE'];
  const enemyPalettes=[
    ['spider'],
    ['spider','beast','beast','hunter'],
    ['beast','hunter','hunter','spider'],
    ['hunter','beast','spider','hunter']
  ];
  for(let floor=0;floor<FLOOR_LEVELS.length;floor++){
    for(const room of floorRooms[floor]){
      const index=room.roomIndex,isStart=floor===0&&index===0,isBoss=floor===1&&index===ROOMS_PER_FLOOR-1;
      if(isStart) continue;
      if(!isBoss){
        const palette=enemyPalettes[idx]||enemyPalettes[0];
        const useDarkSpider=idx===3 && floor===1 && index===ROOMS_PER_FLOOR-2;
        const type=useDarkSpider?'spider':palette[(index+floor*2)%palette.length];
        const point=roomSpawnPoint(room,(idx+1)*100003+(floor+1)*19997+(index+1)*7919,{type});
        // На первом этапе пауки изначально обращены к точке появления охотника.
        const spawnRotation = idx===0 && type==='spider'
          ? Math.atan2(spawnX-point.x,spawnZ-point.z)
          : roomSpawnRotation(room,point);
        spawnEnemy(type,point.x,point.z,room.floorY,spawnRotation,useDarkSpider?'dark':'default');
        if(index%2===1){
          const chestPoint=roomSpawnPoint(room,(idx+1)*65537+(floor+1)*8123+index*1973,{avoidPoints:[{x:point.x,z:point.z,radius:roomSpawnRadius(type)}]});
          spawnChest(chestPoint.x,chestPoint.z,room.floorY);
        }
        if((floor===0&&index===4)||(floor===1&&index===4)) spawnLantern(point.x,point.z,false,room.floorY);
      } else if(index%2===1){
        const chestPoint=roomSpawnPoint(room,(idx+1)*65537+(floor+1)*8123+index*1973,{type:'hunter'});
        spawnChest(chestPoint.x,chestPoint.z,room.floorY);
      }
    }
  }
  const goblinRoomIndicesByLocation=[[2,6,8],[4,6,8],[7,2,8],[3,2,8]];
  const goblinSpawnRadius=3.0,goblinBodyHeight=7.5;
  const goblinRoomIndices=idx===3&&window.BB_ACTIVE_DUNGEON_PRESET===2?[1,7,8]:(goblinRoomIndicesByLocation[idx]||[2,6,8]);
  for(const [slot,goblinRoomIndex] of goblinRoomIndices.entries()){
    const goblinRoom=floorRooms[0][goblinRoomIndex];
    if(!goblinRoom) continue;
    const roomMaxX=goblinRoom.roomX+ROOM_WORLD_SIZE,roomMaxZ=goblinRoom.roomZ+ROOM_WORLD_SIZE;
    const roomEnemies=enemies.filter(enemy=>Math.abs(enemy.floorY-goblinRoom.floorY)<0.1&&
      enemy.mesh.position.x>=goblinRoom.roomX&&enemy.mesh.position.x<roomMaxX&&
      enemy.mesh.position.z>=goblinRoom.roomZ&&enemy.mesh.position.z<roomMaxZ);
    const goblinPoint=roomSpawnPoint(goblinRoom,(idx+1)*104729+65537+(slot+1)*8191,{
      type:'goblin',radius:goblinSpawnRadius,bodyHeight:goblinBodyHeight,
      avoidPoints:roomEnemies.map(enemy=>({x:enemy.mesh.position.x,z:enemy.mesh.position.z,radius:enemy.radius}))
    });
    spawnEnemy('goblin',goblinPoint.x,goblinPoint.z,goblinRoom.floorY,roomSpawnRotation(goblinRoom,goblinPoint));
  }
  const centralStair=stairSpecs[0];
  if(centralStair)spawnLantern(centralStair.x,centralStair.z+centralStair.run+2,false,FLOOR_LEVELS[1]);
  const bossRoom=floorRooms[1][ROOMS_PER_FLOOR-1];
  const bossCell=Math.floor(mazeSize/2)+0.5;
  const bossPoint=roomSpawnPoint(bossRoom,(idx+1)*999983,{type:'boss'});
  const bx=bossPoint.x;
  const bz=bossPoint.z;
  const bossSpawn=idx===1&&cathedralExteriorBossSpawn?cathedralExteriorBossSpawn:{x:bx,z:bz,y:FLOOR_LEVELS[1],rotationY:roomSpawnRotation(bossRoom,bossPoint)};
  stageSpawnFacingTargets[`1:${ROOMS_PER_FLOOR-1}`]={x:bx-3,z:bz};
  if(idx===3) buildCastleInterior(floorRooms,bossRoom);
  spawnBoss(idx===3?'ПАУЧЬЯ МАТРИАРХА':(bossNames[idx]||bossNames[0]),bossSpawn.x,bossSpawn.z,bossSpawn.y,bossSpawn.rotationY);
  if(idx<2)addCampaignExit(idx+1,bx-3,bz,FLOOR_LEVELS[1]);
  updateStageLocationLabel(true);

  if(bloodStain && bloodStain.loc === idx){
    createBloodStain(bloodStain.x,bloodStain.z,bloodStain.echoes,bloodStain.loc,bloodStain.floorY||0);
  }

  worldTutorialTimers=[2500,5500,8500].map((delay,i)=>setTimeout(()=>showTutorial(['Свайп по пустой части — поворот камеры','Двойной тап — перекат','Заряжайте атаку для ×3 урона!'][i]),delay));
  applyBrightness();
  return true;
}
