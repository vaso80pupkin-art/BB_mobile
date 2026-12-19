let stageRouteRoomCache=null,stageBossSpawnPosition=null,stageRouteExitCreated=false,stageCastleInteriorBuilt=false;
let cathedralExteriorLegacyBossSpawnPosition=null;
// Координаты прохода из снимка координатного режима: сюда переносится центр нижних ворот.
const STAGE0_SHORTCUT_GATE_PASSAGE_TARGET={x:12.0875,z:-5.3265};
// Проход второго этапа: карман 6x6 между стенами X=609..615 и Z=-6..0 комнаты 2 охотника.
// Центр = тот же проход, что у этапа 1 (12.0875/-5.3265) со сдвигом локации +600; стойки уходят в стены без щелей.
// Верхние и нижние ворота используют одну вертикальную линию прохода.
const STAGE1_SHORTCUT_GATE_PASSAGE_TARGET={x:612.0875,z:-5.3265};

function activateStageBossArena(branch,arena){
  if(!stageBossRoutesEnabled||!branch||!arena||stageRouteBranch)return false;
  const room=stageRouteRoomCache?.[1]?.[ROOMS_PER_FLOOR-1];
  if(!room)return false;
  stageRouteBranch=branch;stageRouteExit={floor:1,room:ROOMS_PER_FLOOR-1};
  notify(branch==='secret'?'СЕКРЕТНЫЙ ПУТЬ К АРЕНЕ ОТКРЫТ':branch==='safe'?'ВЫБРАН БЕЗОПАСНЫЙ ПУТЬ К АРЕНЕ':'ВЫБРАН КОРОТКИЙ ПУТЬ К АРЕНЕ');
  return true;
}

function spawnStageBossCampaignExit(){
  if(!stageBossRoutesEnabled||stageRouteExitCreated||!stageBossSpawnPosition)return null;
  const room=stageBossSpawnPosition.room;
  const x=stageBossSpawnPosition.x-3,z=stageBossSpawnPosition.z+4;
  const destination=currentLocation===LOCATIONS.length-1?0:currentLocation+1;
  const exit=addCampaignExit(destination,x,z,stageBossSpawnPosition.y??room.floorY);
  exit.stageBossExit=true;stageRouteExitCreated=true;
  notify('ВЫХОД ПОЯВИЛСЯ РЯДОМ С АРЕНОЙ');
  return exit;
}

function restoreStageBossCampaignExit(locationIndex){
  if(!stageBossRoutesEnabled)return false;
  const defeated=['cityBoss','buildingBoss','mountainBoss','castleBoss'][locationIndex];
  if(!campaignProgress[defeated])return false;
  const saved=campaignProgress.stageBossRoutes?.[locationIndex];
  const arena={floor:1,room:ROOMS_PER_FLOOR-1};
  const room=stageRouteRoomCache?.[arena.floor]?.[arena.room];
  if(!room)return false;
  stageRouteBranch=saved?.branch||'short';stageRouteExit={floor:arena.floor,room:ROOMS_PER_FLOOR-1};
  const savedSpawn=saved?.spawn,fallback=stageBossSpawnPosition,legacy=cathedralExteriorLegacyBossSpawnPosition;
  const savedOffset=getStageCoordinateOffset(locationIndex);
  const normalizedSavedX=Number.isFinite(savedSpawn?.x)?savedSpawn.x+(savedOffset&&savedSpawn.x<300?savedOffset:0):NaN;
  const legacyCathedralSpawn=locationIndex===1&&legacy&&Number.isFinite(normalizedSavedX)&&Number.isFinite(savedSpawn?.z)&&
    Math.hypot(normalizedSavedX-legacy.x,savedSpawn.z-legacy.z)<0.5&&(!Number.isFinite(savedSpawn?.y)||Math.abs(savedSpawn.y-legacy.y)<0.5);
  const activeSavedSpawn=legacyCathedralSpawn?null:savedSpawn;
  stageBossSpawnPosition={
    x:Number.isFinite(activeSavedSpawn?.x)?activeSavedSpawn.x+(getStageCoordinateOffset(locationIndex)&&activeSavedSpawn.x<300?getStageCoordinateOffset(locationIndex):0):(fallback?.x??room.roomX+ROOM_WORLD_SIZE/2),
    z:Number.isFinite(activeSavedSpawn?.z)?activeSavedSpawn.z:(fallback?.z??room.roomZ+ROOM_WORLD_SIZE/2),
    y:Number.isFinite(activeSavedSpawn?.y)?activeSavedSpawn.y:(fallback?.y??room.floorY),room
  };
  spawnStageBossCampaignExit();
  return true;
}

function loadLocation(idx,options={}){
  const isDevDungeonPreset=options.devDungeonPreset===true&&idx===3&&window.devSandboxActive&&window.BB_ACTIVE_DUNGEON_PRESET>0;
  if(window.devSandboxActive&&!isDevDungeonPreset){notify('СЮЖЕТНЫЕ ЛОКАЦИИ ОТКЛЮЧЕНЫ В ТЕСТОВОЙ КАРТЕ');return false;}
  idx=Math.max(0,Math.min(LOCATIONS.length-1,idx|0));
  if(!isDevDungeonPreset&&!canEnterLocation(idx)){notify('СЮЖЕТНЫЙ ПУТЬ ЕЩЁ ЗАКРЫТ');return false;}
  generatedDungeonLoadToken++;
  clearWorld();
  stageRouteRoomCache=null;stageBossSpawnPosition=null;stageRouteExitCreated=false;stageCastleInteriorBuilt=false;cathedralExteriorLegacyBossSpawnPosition=null;
  if(isDevDungeonPreset)window.devSandboxActive=true;
  gameMode = GameMode.PLAYING;
  currentLocation = idx;
  resetStageRouteTracking(!window.devSandboxActive&&!isDevDungeonPreset);
  currentFloorIndex=0; lastRoomNotice='';
  const stageOffsetX=getStageCoordinateOffset(idx);
  stageBounds={minX:-STAGE_WORLD_WIDTH/2+stageOffsetX,minZ:-STAGE_WORLD_DEPTH/2,maxX:STAGE_WORLD_WIDTH/2+stageOffsetX,maxZ:STAGE_WORLD_DEPTH/2};
  if(stageOffsetX&&bloodStain&&bloodStain.loc===idx&&bloodStain.x<300)bloodStain.x+=stageOffsetX;
  if(idx===3&&window.BB_GENERATED_DUNGEON_LAYOUT){
    const layout=window.BB_GENERATED_DUNGEON_LAYOUT,world=layout.world;
    const dx=world?stageBounds.minX-world.origin_x:0,dz=world?stageBounds.minZ-world.origin_z:0;
    if(dx||dz)window.BB_GENERATED_DUNGEON_LAYOUT=translateDungeonLayoutForStage(layout,dx,dz);
  }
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
  const ox=stageBounds.minX,oz=stageBounds.minZ,floorMargin=10;
  let cathedralExteriorBossSpawn=null;
  const mountainRoute=idx===2?getMountainRouteLayout(ox,oz):null;
  const gothicLayout=idx===2?getGothicChasmLayout(ox,oz):null;
  const floorRooms=[buildStageFloor(idx,0,ox,oz),buildStageFloor(idx,1,ox,oz)];
  const difficultySeed=(seed,duplicate=false)=>seed+(selectedDifficulty==='hard'?10000019:0)+(duplicate?(selectedDifficulty==='hard'?17000003:11000007):0);
  const findRoomForEnemy=enemy=>floorRooms.flat().find(room=>Math.abs(room.floorY-enemy.floorY)<0.1&&enemy.homeX>=room.roomX&&enemy.homeX<room.roomX+ROOM_WORLD_SIZE&&enemy.homeZ>=room.roomZ&&enemy.homeZ<room.roomZ+ROOM_WORLD_SIZE);
  stageRouteRoomCache=floorRooms;
  const generatedStaircases=idx===3?window.BB_GENERATED_DUNGEON_LAYOUT?.staircases:null;
  const stairSpecs=generatedStaircases&&generatedStaircases.length
    ?generatedStaircases.map(stair=>({...stair,style:'stone'}))
    :idx===2?[]
    :[
      ...(idx===0?[{col:2,row:0,type:'spiral',radius:7.2,width:3.8,turns:1.22,insetZ:18,topLanding:{from:{x:7.5757768315,z:-38.1338279427},to:{x:10.2098539683,z:-37.5352239221}}}]:[{col:2,row:0,run:28,width:4.8,style:'stone'}]),
      {col:0,row:1,run:25,width:4.6,style:'wood'},
      {col:4,row:0,run:28,width:3.4,style:'rope'}
    ];
  const chapelExteriorStair=idx===0?getChapelExteriorBossStairSpec(ox,oz):null;
  if(chapelExteriorStair)stairSpecs.push(chapelExteriorStair);
  const stairHoles=stairSpecs.map(spec=>{
    if(spec.col!==undefined){
      const roomX=ox+spec.col*ROOM_WORLD_SIZE,roomZ=oz+spec.row*ROOM_WORLD_SIZE;
      spec.x=roomX+ROOM_WORLD_SIZE/2;spec.z=roomZ+(spec.insetZ??12);
    }
    if(spec.type==='spiral')return {x0:spec.x-spec.radius-spec.width/2-1,x1:spec.x+spec.radius+spec.width/2+1,z0:spec.z-spec.radius-spec.width/2-1,z1:spec.z+spec.radius+spec.width/2+1};
    if(spec.axis==='x')return {x0:spec.x-1,x1:spec.x+spec.run+1,z0:spec.z-spec.width/2-0.8,z1:spec.z+spec.width/2+0.8};
    return {x0:spec.x-spec.width/2-0.8,x1:spec.x+spec.width/2+0.8,z0:spec.z-1,z1:spec.z+spec.run+1};
  });
  const elevatorX=ox+3*ROOM_WORLD_SIZE+ROOM_WORLD_SIZE/2;
  const elevatorZ=oz+ROOM_WORLD_SIZE+ROOM_WORLD_SIZE/2;
  stairHoles.push({x0:elevatorX-3.25,x1:elevatorX+3.25,z0:elevatorZ-3.25,z1:elevatorZ+3.25});
  const cathedralExitX=ox+4*ROOM_WORLD_SIZE+ROOM_WORLD_SIZE/2;
  const cathedralExitZ=oz+STAGE_WORLD_DEPTH/2;
  const cathedralEntryPosition=idx===1?{x:stageBounds.maxX+CATHEDRAL_EXTERIOR_ENTRY_OFFSET_X,z:CATHEDRAL_EXTERIOR_ENTRY_Z,rotationY:CATHEDRAL_EXTERIOR_ENTRY_ROTATION_Y}:null;
  const cathedralExitVoid=idx===1?{x0:stageBounds.maxX-1,x1:stageBounds.maxX+floorMargin,z0:cathedralEntryPosition.z-CATHEDRAL_EXTERIOR_ENTRY_PASSAGE_HALF_WIDTH,z1:cathedralEntryPosition.z+CATHEDRAL_EXTERIOR_ENTRY_PASSAGE_HALF_WIDTH}:null;
  const exteriorVoids=cathedralExitVoid?[cathedralExitVoid]:[];
  const lowerFloorOpenings=idx===2?[mountainRoute.wellOpening,mountainRoute.spiralOpening,gothicLayout.void]:exteriorVoids;
  mountainFloorVoids=idx===2?lowerFloorOpenings:[];
  const upperFloorHoles=stairHoles.concat(mountainRoute?mountainRoute.fallOpenings:[],idx===2?[{x0:gothicLayout.void.x0-4,x1:gothicLayout.void.x1+4,z0:gothicLayout.void.z0-4,z1:gothicLayout.void.z1+4}]:[],exteriorVoids);
  stageSpawnExclusionsByFloor=[lowerFloorOpenings,upperFloorHoles];
  stageSpawnFacingTargets=Object.create(null);
  stairSpecs.forEach(spec=>{
    const target=spec.axis==='x'?{x:spec.x+spec.run*0.5,z:spec.z}:{x:spec.x,z:spec.z+(spec.type==='spiral'?spec.radius:spec.run*0.5)};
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
      if(window.BB_ACTIVE_DUNGEON_PRESET===2||window.BB_GENERATED_DUNGEON_LAYOUT?.visual_mode==='procedural')addWalkableStaircase(spec.x,spec.z,spec.lower_y,spec.upper_y,spec.run,spec.width,'stone');
      else registerGeneratedDungeonStaircase(spec);
    }
    else if(spec.type==='spiral')addWalkableSpiralStaircase(spec.x,spec.z,FLOOR_LEVELS[0],FLOOR_LEVELS[1],spec.radius,spec.width,spec.turns,spec);
    else addWalkableStaircase(spec.x,spec.z,spec.lowerY??FLOOR_LEVELS[0],spec.upperY??FLOOR_LEVELS[1],spec.run,spec.width,spec.style,{upperPassageFenceLength,axis:spec.axis,openSide:spec.openSide,chapelWall:spec.chapelWall});
  });
  if(idx===3&&window.BB_ACTIVE_DUNGEON_PRESET===2)buildGeneratedDungeonBridgeRailings(window.BB_GENERATED_DUNGEON_LAYOUT);
  addStageElevator(elevatorX,elevatorZ,FLOOR_LEVELS[0],FLOOR_LEVELS[1],idx>0);
  if(idx!==3&&idx!==2) buildGothicRoomArchitecture(floorRooms,idx,stairSpecs,elevatorX,elevatorZ);
  const shortcutX=ox+2.5*ROOM_WORLD_SIZE;
  const shortcutZ=oz+ROOM_WORLD_SIZE;
  const generatedShortcuts=idx===3?window.BB_GENERATED_DUNGEON_LAYOUT?.shortcuts:null;
  if(generatedShortcuts&&generatedShortcuts.length){
    generatedShortcuts.forEach(gate=>addShortcutGate(gate.world_x,gate.world_z,FLOOR_LEVELS[gate.floor],idx,gate.floor,{farSideOnly:gate.opens_from==='far_side',routeRooms:gate.rooms}));
  }else if(idx===2){
    const arenaApproach=floorRooms[1][ROOMS_PER_FLOOR-1];
    const passageX=arenaApproach.roomX,passageZ=arenaApproach.roomZ+ROOM_WORLD_SIZE/2;
    for(let floor=0;floor<FLOOR_LEVELS.length;floor++) addShortcutGate(passageX,passageZ,FLOOR_LEVELS[floor],idx,floor,{normalAxis:'x'});
  }else{
    const lowerPlacement=idx===0
      ?STAGE0_SHORTCUT_GATE_PASSAGE_TARGET
      :idx===1
        ?STAGE1_SHORTCUT_GATE_PASSAGE_TARGET
        :{x:shortcutX,z:shortcutZ};
    const lowerOptions=idx===0?{farSideOnly:true}:{};
    addShortcutGate(lowerPlacement.x,lowerPlacement.z,FLOOR_LEVELS[0],idx,0,lowerOptions);
    addShortcutGate(lowerPlacement.x,lowerPlacement.z,FLOOR_LEVELS[1],idx,1);
  }
  if(idx===0){
    buildOedonChapelFoyer(floorRooms[0][0],FLOOR_LEVELS[0]);
    buildChapelBossExitBreach(floorRooms[1][ROOMS_PER_FLOOR-1]);
  }
  scatterCryptAtmosphere(floorRooms,idx);
  buildLocationLandmarks(idx,ox,oz);
  buildCampaignTargets(idx,ox,oz);
  if(idx===2){
    buildMountainRoute(ox,oz);loadCathedralHallSlice(gothicLayout.centerX,0,gothicLayout.lowerZ,2,1.0);
  }
  buildRegionalVisuals(idx,floorRooms,ox,oz);
  if(idx===1) loadCathedralGroundSlice(floorRooms[0]&&floorRooms[0][0]);
  if(idx===1){
    const exteriorRoute=buildCathedralExteriorRoute(cathedralExitX,cathedralExitZ,cathedralEntryPosition);
    cathedralExteriorBossSpawn=exteriorRoute.bossSpawn;
    cathedralExteriorLegacyBossSpawnPosition=exteriorRoute.legacyBossSpawn;
  }
  createDistantHorizon(idx);
  rebuildWallCollisionGrid();
  spawnDustMotes(60);
  if(idx===3&&window.BB_ACTIVE_DUNGEON_PRESET!==2) loadGeneratedDungeonArt();
  const startRoom=floorRooms[0][0];
  const startOffset=idx===0?ROOM_WORLD_SIZE/2:cellSize*3.5;
  // Keep the first spawn clear of the centered lamp; leave all other locations unchanged.
  const chapelSpawnClearance=idx===0?1.8:0;
  const spawnX=startRoom.roomX+startOffset-chapelSpawnClearance;
  const spawnZ=startRoom.roomZ+startOffset;
  const lanternX=idx===0?startRoom.roomX+ROOM_WORLD_SIZE/2:spawnX+2.4;
  const lanternZ=idx===0?startRoom.roomZ+ROOM_WORLD_SIZE/2:spawnZ+1.0;
  spawnLantern(lanternX,lanternZ,true,FLOOR_LEVELS[0]);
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
      const index=room.roomIndex,isStart=floor===0&&index===0;
      const isBoss=!stageBossRoutesEnabled&&floor===1&&index===ROOMS_PER_FLOOR-1;
      const isArenaCandidate=stageBossRoutesEnabled&&getStageBossArenaCandidates(idx).some(candidate=>candidate.floor===floor&&candidate.room===index);
      if(isStart) continue;
      if(!isBoss&&!isArenaCandidate){
        const palette=enemyPalettes[idx]||enemyPalettes[0];
        const useDarkSpider=idx===3 && floor===1 && index===ROOMS_PER_FLOOR-2;
        const type=useDarkSpider?'spider':palette[(index+floor*2)%palette.length];
        const point=roomSpawnPoint(room,difficultySeed((idx+1)*100003+(floor+1)*19997+(index+1)*7919),{type});
        // На первом этапе пауки изначально обращены к точке появления охотника.
        const spawnRotation = idx===0 && type==='spider'
          ? Math.atan2(spawnX-point.x,spawnZ-point.z)
          : roomSpawnRotation(room,point);
        spawnEnemy(type,point.x,point.z,room.floorY,spawnRotation,useDarkSpider?'dark':'default');
        if(stageBossRoutesEnabled&&floor===1&&[3,4,6,7].includes(index)){
          const threatType=palette.includes('hunter')?'hunter':'beast';
          const threatPoint=roomSpawnPoint(room,difficultySeed((idx+1)*310019+index*2081),{type:threatType,avoidPoints:[{x:point.x,z:point.z,radius:roomSpawnRadius(type)}]});
          spawnEnemy(threatType,threatPoint.x,threatPoint.z,room.floorY,roomSpawnRotation(room,threatPoint));
        }
        const safeSupplyRoom=stageBossRoutesEnabled&&floor===0&&[5,6,7,8].includes(index);
        if(index%2===1||safeSupplyRoom){
          const chestPoint=roomSpawnPoint(room,difficultySeed((idx+1)*65537+(floor+1)*8123+index*1973),{avoidPoints:[{x:point.x,z:point.z,radius:roomSpawnRadius(type)}]});
          spawnChest(chestPoint.x,chestPoint.z,room.floorY,null,{hiddenInBarrel:true,roomIndex:index,floorIndex:floor});
        }
        if((floor===0&&index===4)||(floor===1&&index===4)||(stageBossRoutesEnabled&&floor===0&&[5,6,7].includes(index))) spawnLantern(point.x,point.z,false,room.floorY);
      } else {
        if(index%2===1){
          const chestPoint=roomSpawnPoint(room,difficultySeed((idx+1)*65537+(floor+1)*8123+index*1973),{type:'hunter'});
          spawnChest(chestPoint.x,chestPoint.z,room.floorY,null,{hiddenInBarrel:true,roomIndex:index,floorIndex:floor});
        }
      }
      if(stageBossRoutesEnabled&&floor===1&&index===8){
        const roomEnemies=enemies.filter(enemy=>Math.abs(enemy.floorY-room.floorY)<0.1&&
          enemy.mesh.position.x>=room.roomX&&enemy.mesh.position.x<room.roomX+ROOM_WORLD_SIZE&&
          enemy.mesh.position.z>=room.roomZ&&enemy.mesh.position.z<room.roomZ+ROOM_WORLD_SIZE);
        const supplyPoint=roomSpawnPoint(room,(idx+1)*77123+index*2531,{type:'hunter',avoidPoints:roomEnemies.map(enemy=>({x:enemy.mesh.position.x,z:enemy.mesh.position.z,radius:enemy.radius}))});
        spawnChest(supplyPoint.x,supplyPoint.z,room.floorY,null,{hiddenInBarrel:true,roomIndex:index,floorIndex:floor});
        spawnLantern(supplyPoint.x+1.2,supplyPoint.z+1.2,false,room.floorY);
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
    const goblinPoint=roomSpawnPoint(goblinRoom,difficultySeed((idx+1)*104729+65537+(slot+1)*8191),{
      type:'goblin',radius:goblinSpawnRadius,bodyHeight:goblinBodyHeight,
      avoidPoints:roomEnemies.map(enemy=>({x:enemy.mesh.position.x,z:enemy.mesh.position.z,radius:enemy.radius}))
    });
    spawnEnemy('goblin',goblinPoint.x,goblinPoint.z,goblinRoom.floorY,roomSpawnRotation(goblinRoom,goblinPoint));
  }
  if(getDifficultyConfig().enemyCountMultiplier>1){
    const baseEnemies=enemies.filter(enemy=>enemy.type!=='boss');
    const roomCounts=new Map();
    enemies.filter(enemy=>enemy.type!=='boss').forEach(enemy=>{
      const room=findRoomForEnemy(enemy);if(room)roomCounts.set(room, (roomCounts.get(room)||0)+1);
    });
    baseEnemies.forEach((original,index)=>{
      const room=findRoomForEnemy(original);if(!room||(roomCounts.get(room)||0)>=4)return;
      const roomEnemies=enemies.filter(enemy=>enemy.type!=='boss'&&findRoomForEnemy(enemy)===room);
      const point=roomSpawnPoint(room,difficultySeed((idx+1)*401113+index*9973,true),{
        type:original.type,radius:original.radius,avoidPoints:roomEnemies.map(enemy=>({x:enemy.mesh.position.x,z:enemy.mesh.position.z,radius:enemy.radius}))
      });
      spawnEnemy(original.type,point.x,point.z,room.floorY,roomSpawnRotation(room,point),original.useDarkSpiderModel?'dark':'default');
      roomCounts.set(room,(roomCounts.get(room)||0)+1);
    });
  }
  spawnBreakableBarrelsForRooms(floorRooms,idx);
  const centralStair=stairSpecs[0];
  if(centralStair)spawnLantern(centralStair.x,centralStair.z+(centralStair.type==='spiral'?centralStair.radius+2:centralStair.run+2),false,FLOOR_LEVELS[1]);
  const bossRoom=floorRooms[1][ROOMS_PER_FLOOR-1],bossPoint=roomSpawnPoint(bossRoom,(idx+1)*999983,{type:'boss'});
  const bossSpawn=idx===1&&cathedralExteriorBossSpawn?cathedralExteriorBossSpawn:{x:bossPoint.x,z:bossPoint.z,y:bossRoom.floorY,rotationY:roomSpawnRotation(bossRoom,bossPoint)};
  stageRouteExit={floor:1,room:ROOMS_PER_FLOOR-1};
  stageBossSpawnPosition={x:bossSpawn.x,z:bossSpawn.z,y:bossSpawn.y,room:bossRoom};
  stageSpawnFacingTargets[`1:${ROOMS_PER_FLOOR-1}`]={x:bossSpawn.x-3,z:bossSpawn.z};
  if(idx===3){buildCastleInterior(floorRooms,bossRoom);stageCastleInteriorBuilt=true;}
  const defeatedFlags=['cityBoss','buildingBoss','mountainBoss','castleBoss'];
  if(stageBossRoutesEnabled&&campaignProgress[defeatedFlags[idx]]){
    if(!restoreStageBossCampaignExit(idx))spawnBoss(idx===3?'ПАУЧЬЯ МАТРИАРХА':(bossNames[idx]||bossNames[0]),bossSpawn.x,bossSpawn.z,bossSpawn.y,bossSpawn.rotationY);
  }else{
    spawnBoss(idx===3?'ПАУЧЬЯ МАТРИАРХА':(bossNames[idx]||bossNames[0]),bossSpawn.x,bossSpawn.z,bossSpawn.y,bossSpawn.rotationY);
  }
  updateStageLocationLabel(true);

  if(bloodStain && bloodStain.loc === idx){
    createBloodStain(bloodStain.x,bloodStain.z,bloodStain.echoes,bloodStain.loc,bloodStain.floorY||0);
  }

  worldTutorialTimers=[2500,5500,8500].map((delay,i)=>setTimeout(()=>showTutorial(['Свайп по пустой части — поворот камеры','Двойной тап — перекат','Заряжайте атаку для ×3 урона!'][i]),delay));
  applyBrightness();
  return true;
}
