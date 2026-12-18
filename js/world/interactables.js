function createGateLever(parent,gate,localX,localZ,floorY,side,worldX,worldZ){
  const group=new THREE.Group();
  const metal=new THREE.MeshStandardMaterial({color:0x534631,metalness:0.78,roughness:0.36});
  const brass=new THREE.MeshStandardMaterial({color:0x9b783f,metalness:0.82,roughness:0.3,emissive:0x241605});
  const base=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.34,0.25,10),metal);
  base.position.y=0.13;group.add(base);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,0.92,8),metal);
  post.position.y=0.68;group.add(post);
  const handle=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.72,0.18),brass);
  handle.position.set(0.22,0.88,0);handle.rotation.z=-0.48;group.add(handle);
  group.position.set(localX,0,localZ);parent.add(group);
  const interactable={type:'gateLever',gate,group,handle,x:worldX,z:worldZ,y:floorY,side};
  gate.levers.push(interactable);worldInteractables.push(interactable);
}

function addShortcutGate(x,z,floorY,locationIndex,floorIndex,options={}){
  const group=new THREE.Group();
  const normalAxisX=options.normalAxis==='x';
  const frameMat=new THREE.MeshStandardMaterial({color:0x302b2e,metalness:0.48,roughness:0.7});
  const panelMat=new THREE.MeshStandardMaterial({color:0x4a292a,metalness:0.38,roughness:0.68});
  const width=5.45,height=10.6,thickness=0.46;
  const gateSpan=width+2*0.26+0.42,gateDepth=Math.max(thickness,0.62);
  const gateX=Number.isFinite(options.postTargetX)?options.postTargetX-(width/2+0.26):x;
  const gateZ=Number.isFinite(options.postTargetZ)?options.postTargetZ:z;
  group.position.set(gateX,floorY,gateZ);group.rotation.y=normalAxisX?Math.PI/2:0;
  const postGeo=new THREE.BoxGeometry(0.42,height+0.5,0.62);
  for(const side of [-1,1]){
    const post=new THREE.Mesh(postGeo,frameMat);post.position.set(side*(width/2+0.26),(height+0.5)/2,0);post.castShadow=true;group.add(post);
  }
  const lintel=new THREE.Mesh(new THREE.BoxGeometry(width+0.95,0.55,0.72),frameMat);
  lintel.position.set(0,height+0.16,0);lintel.castShadow=true;group.add(lintel);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(width,height,thickness),panelMat);
  panel.position.set(0,height/2,0);panel.castShadow=true;panel.receiveShadow=true;group.add(panel);
  const collider=normalAxisX
    ?{minX:gateX-gateDepth/2,maxX:gateX+gateDepth/2,minY:floorY,maxY:floorY+height,minZ:gateZ-gateSpan/2,maxZ:gateZ+gateSpan/2,cx:gateX,cy:floorY+height/2,cz:gateZ,w:gateDepth,h:height,d:gateSpan,floorY}
    :{minX:gateX-gateSpan/2,maxX:gateX+gateSpan/2,minY:floorY,maxY:floorY+height,minZ:gateZ-gateDepth/2,maxZ:gateZ+gateDepth/2,cx:gateX,cy:floorY+height/2,cz:gateZ,w:gateSpan,h:height,d:gateDepth,floorY};
  scene.add(group);envObjects.push({mesh:group});wallColliders.push(collider);
  const gate={group,panel,collider,levers:[],opened:false,opening:false,openElapsed:0,panelStartY:panel.position.y,panelRise:height+0.7,locationIndex,floorIndex,routeRooms:options.routeRooms||[]};
  shortcutGates.push(gate);
  const addLever=(localZ,side)=>createGateLever(group,gate,0,localZ,floorY,side,normalAxisX?gateX+localZ:gateX,normalAxisX?gateZ:gateZ+localZ);
  if(options.farSideOnly) addLever(3.45,normalAxisX?'east':'north');
  else{
    addLever(-3.45,normalAxisX?'west':'south');
    addLever(3.45,normalAxisX?'east':'north');
  }
  const savedGateKey=`${locationIndex}:${floorIndex}`;
  if(campaignProgress?.shortcutGates?.[savedGateKey]){
    gate.opened=true;
    gate.panel.position.y=gate.panelStartY+gate.panelRise;
    wallColliders=wallColliders.filter(box=>box!==gate.collider);
    worldInteractables=worldInteractables.filter(entry=>entry.gate!==gate);
    rebuildWallCollisionGrid();
  }
  return gate;
}

function addStageElevator(x,z,lowerY,upperY,coverUpperShaft=true){
  const group=new THREE.Group();
  const chapelMaps=typeof getChapelTextureAssets==='function'?getChapelTextureAssets():null;
  const surfaces=typeof createSurfaceTextures==='function'?createSurfaceTextures():null;
  const stone=new THREE.MeshStandardMaterial({color:0x5c5e66,map:chapelMaps?.wall,normalMap:surfaces?.wallNormal,normalScale:new THREE.Vector2(0.48,0.48),roughnessMap:surfaces?.wallRoughness,roughness:0.97,metalness:0.02});
  const brass=new THREE.MeshStandardMaterial({color:0x8b6e3e,metalness:0.78,roughness:0.34});
  const shaftHeight=upperY-lowerY+5;
  const railColliders=[];
  const addPlatformRail=(width,height,depth,localX,localZ)=>{
    const rail=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),stone);
    rail.position.set(localX,0.9,localZ);cabin.add(rail);
    const collider={minX:x+localX-width/2,maxX:x+localX+width/2,minY:lowerY+0.475,maxY:lowerY+1.325,minZ:z+localZ-depth/2,maxZ:z+localZ+depth/2,cx:x+localX,cy:lowerY+0.9,cz:z+localZ,w:width,h:height,d:depth,floorY:lowerY,elevatorRail:true};
    railColliders.push(collider);wallColliders.push(collider);
  };
  for(const sx of [-2.85,2.85]) for(const sz of [-2.85,2.85]){
    const beam=new THREE.Mesh(new THREE.BoxGeometry(0.28,shaftHeight,0.28),stone);
    beam.position.set(x+sx,lowerY+shaftHeight/2-0.3,z+sz);beam.castShadow=true;group.add(beam);
  }
  for(const y of [lowerY+0.25,upperY+0.25]){
    for(const side of [-1,1]){
      const across=new THREE.Mesh(new THREE.BoxGeometry(5.9,0.22,0.22),stone);
      across.position.set(x,y,z+side*2.95);group.add(across);
      const along=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.22,5.9),stone);
      along.position.set(x+side*2.95,y,z);group.add(along);
    }
  }
  const cabin=new THREE.Group();
  const platform=new THREE.Mesh(new THREE.BoxGeometry(5.25,0.45,5.25),stone);
  platform.position.y=0.22;platform.castShadow=true;platform.receiveShadow=true;cabin.add(platform);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(4.85,0.08,4.85),stone);
  deck.position.y=0.48;deck.receiveShadow=true;cabin.add(deck);
  for(const side of [-1,1])addPlatformRail(4.7,0.85,0.14,0,side*2.35);
  addPlatformRail(0.14,0.85,4.7,-2.35,0);
  addPlatformRail(0.14,0.85,3.0,2.35,-0.85);
  let topCover=null;
  if(coverUpperShaft){
    topCover=new THREE.Mesh(new THREE.BoxGeometry(6.5,0.14,6.5),stone);
    topCover.position.set(x,upperY-0.07,z);topCover.castShadow=false;topCover.receiveShadow=true;
    topCover.visible=lowerY<upperY-0.7;group.add(topCover);
  }
  cabin.position.set(x,lowerY,z);group.add(cabin);
  scene.add(group);envObjects.push({mesh:group});
  const rideButton=new THREE.Group();
  const button=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.24,0.12,10),brass);button.position.y=0.64;rideButton.add(button);cabin.add(rideButton);
  const elevator={x,z,lowerY,upperY,currentY:lowerY,targetY:lowerY,moving:false,rider:false,group,cabin,topCover,speed:8.5,plateButton:button,plateBaseY:0.64,plateArmed:true,platePressed:false,railColliders};
  stageElevators.push(elevator);
  for(let floorIndex=0;floorIndex<2;floorIndex++){
    const floorY=FLOOR_LEVELS[floorIndex],panelGroup=new THREE.Group(),panelX=x+3.45,panelZ=z+2.95;
    const base=new THREE.Mesh(new THREE.BoxGeometry(0.68,1.25,0.4),stone);base.position.y=0.63;panelGroup.add(base);
    const callButton=new THREE.Mesh(new THREE.SphereGeometry(0.14,10,8),brass);callButton.position.set(0,0.82,0.24);panelGroup.add(callButton);
    panelGroup.position.set(panelX,floorY,panelZ);group.add(panelGroup);
    worldInteractables.push({type:'elevatorCall',elevator,group:panelGroup,x:panelX,z:panelZ,y:floorY,floorIndex});
  }
  return elevator;
}
function addCampaignExit(destination,x,z,floorY){
  const group=new THREE.Group();
  const stone=new THREE.MeshStandardMaterial({color:0x403943,roughness:0.84,metalness:0.12});
  const trim=new THREE.MeshStandardMaterial({color:0x806343,roughness:0.58,metalness:0.62});
  const glow=new THREE.MeshBasicMaterial({color:0x49304f,transparent:true,opacity:0.44,side:THREE.DoubleSide,depthWrite:false});
  for(const side of [-1,1]){
    const post=new THREE.Mesh(new THREE.BoxGeometry(0.42,4.2,0.52),stone);
    post.position.set(side*1.72,2.1,0);post.castShadow=true;group.add(post);
  }
  const lintel=new THREE.Mesh(new THREE.BoxGeometry(4.05,0.5,0.58),trim);
  lintel.position.set(0,4.3,0);lintel.castShadow=true;group.add(lintel);
  const portal=new THREE.Mesh(new THREE.PlaneGeometry(2.75,3.35),glow);
  portal.position.set(0,1.9,0.08);group.add(portal);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.48,0.075,8,24),trim);
  ring.position.set(0,2.05,0.18);group.add(ring);
  group.position.set(x,floorY,z);scene.add(group);envObjects.push({mesh:group});
  const exit={type:'campaignExit',destination,x,z,y:floorY,group};
  worldInteractables.push(exit);
  return exit;
}
function campaignExitPrompt(destination){
  if(destination===0&&currentLocation===LOCATIONS.length-1&&campaignProgress.castleBoss)return 'ВЫХОД — НАЧАТЬ NG+';
  if(destination===1&&!campaignProgress.cityBoss)return 'ВЫХОД ЗАКРЫТ — ПОБЕДИТЕ БОССА';
  if(destination===2){
    if(!campaignProgress.buildingBoss)return 'ВЫХОД ЗАКРЫТ — ПОБЕДИТЕ БОССА';
    if(!campaignProgress.liftActivated)return 'ВЫХОД ЗАКРЫТ — СНАЧАЛА АКТИВИРУЙТЕ ЛИФТ';
  }
  if(destination===3){
    if(!campaignProgress.mountainBoss)return 'ВЫХОД ЗАКРЫТ — ПОБЕДИТЕ БОССА';
    if(!campaignProgress.castleChainShot)return 'ВЫХОД ЗАКРЫТ — СТРЕЛЯЙТЕ ПО ЦЕПИ';
  }
  return 'ПЕРЕЙТИ: '+LOCATIONS[destination];
}

function setElevatorPlatePressed(elevator,pressed){
  if(elevator.platePressed===pressed)return;
  elevator.platePressed=pressed;
  if(elevator.plateButton?.material?.emissive)elevator.plateButton.material.emissive.setHex(pressed?0x38220a:0x241605);
}

function updateStageMechanics(dt){
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET)return;
  if(gameMode===GameMode.PLAYING&&hunter&&!stairFallAnimation){
    for(const elevator of stageElevators){
      const overShaft=Math.abs(hunter.position.x-elevator.x)<=3.25&&Math.abs(hunter.position.z-elevator.z)<=3.25;
      const atUpperShaft=Math.abs(hunter.position.y-elevator.upperY)<1.35;
      const covered=!!elevator.topCover?.visible;
      const onPlatform=Math.abs(hunter.position.x-elevator.x)<=2.35&&Math.abs(hunter.position.z-elevator.z)<=2.35&&Math.abs(hunter.position.y-(elevator.currentY+0.4))<2.8;
      const atUpperLanding=!elevator.moving&&!elevator.rider&&Math.abs(elevator.currentY-elevator.upperY)<0.05;
      if(overShaft&&atUpperShaft&&!covered&&!onPlatform&&!atUpperLanding){
        elevator.rider=false;
        startStairFallAnimation(elevator.lowerY,{damageOnLanding:true,damage:50});
        break;
      }
    }
  }
  shortcutGates.forEach(gate=>{
    if(!gate.opening) return;
    gate.openElapsed+=dt;
    const t=Math.min(1,gate.openElapsed/1.5),eased=t*t*(3-2*t);
    gate.panel.position.y=gate.panelStartY+gate.panelRise*eased;
    if(t>=1){
      gate.opening=false;gate.opened=true;
      wallColliders=wallColliders.filter(box=>box!==gate.collider);
      rebuildWallCollisionGrid();
      notify('КОРОТКИЙ ПУТЬ ОТКРЫТ');SaveSystem.save();
    }
  });
  stageElevators.forEach(elevator=>{
    elevator.railColliders.forEach(collider=>{
      collider.minY=elevator.currentY+0.475;collider.maxY=elevator.currentY+1.325;collider.cy=elevator.currentY+0.9;collider.floorY=elevator.currentY;
    });
    const onPlate=gameMode===GameMode.PLAYING&&hunter&&Math.hypot(hunter.position.x-elevator.x,hunter.position.z-elevator.z)<0.78&&Math.abs(hunter.position.y-(elevator.currentY+0.4))<1.25;
    if(!onPlate&&!elevator.moving)elevator.plateArmed=true;
    if(onPlate&&!elevator.moving&&elevator.plateArmed){
      elevator.plateArmed=false;
      elevator.targetY=elevator.currentY<(elevator.lowerY+elevator.upperY)/2?elevator.upperY:elevator.lowerY;
      elevator.rider=true;elevator.moving=true;setElevatorPlatePressed(elevator,true);sfx('liftStart');
    }
    const buttonBlend=Math.min(1,dt*18),buttonY=elevator.plateBaseY+(elevator.platePressed?-0.055:0);
    elevator.plateButton.position.y+=(buttonY-elevator.plateButton.position.y)*buttonBlend;
    const buttonScale=elevator.platePressed?0.72:1;
    elevator.plateButton.scale.y+=(buttonScale-elevator.plateButton.scale.y)*buttonBlend;
    const coverVisible=!elevator.rider&&elevator.currentY<elevator.upperY-0.7;
    if(elevator.topCover&&elevator.topCover.visible!==coverVisible)elevator.topCover.visible=coverVisible;
    if(!elevator.moving) return;
    const direction=Math.sign(elevator.targetY-elevator.currentY);
    elevator.currentY+=direction*elevator.speed*dt;
    if((direction>0&&elevator.currentY>=elevator.targetY)||(direction<0&&elevator.currentY<=elevator.targetY)){
      elevator.currentY=elevator.targetY;elevator.moving=false;
      if(elevator.rider){
        hunter.position.y=elevator.currentY+0.4;
        if(currentLocation===1&&!campaignProgress.liftActivated){campaignProgress.liftActivated=true;SaveSystem.save();notify('ЛИФТ АКТИВИРОВАН — ВЕРХНИЙ ВЫХОД ДОСТУПЕН');}
        currentFloorIndex=elevator.currentY>=(elevator.lowerY+elevator.upperY)/2?1:0;
        updateStageLocationLabel(true);
      }
      elevator.rider=false;
      setElevatorPlatePressed(elevator,false);
      sfx('liftStop');
      notify('ЛИФТ ПРИБЫЛ');
    }
    elevator.cabin.position.y=elevator.currentY;
    if(elevator.rider) hunter.position.y=elevator.currentY+0.4;
  });
}

function setElevatorCallPromptLayout(prompt){
  const buttonRect=prompt.getBoundingClientRect();
  const range=document.createRange();
  range.selectNodeContents(prompt);
  const textRect=range.getBoundingClientRect();
  if(!buttonRect.width||!buttonRect.height||!textRect.width)return;
  const scaledTextLeft=buttonRect.left+(textRect.left-buttonRect.left)*0.5;
  prompt.style.setProperty('--elevator-call-shift-x',`${textRect.right-scaledTextLeft}px`);
  prompt.style.setProperty('--elevator-call-shift-y',`${-buttonRect.height}px`);
  prompt.classList.add('elevator-call-prompt');
}

function resetElevatorCallPromptLayout(prompt){
  prompt.classList.remove('elevator-call-prompt');
  prompt.style.removeProperty('--elevator-call-shift-x');
  prompt.style.removeProperty('--elevator-call-shift-y');
}

function checkWorldInteractableProximity(){
  nearbyWorldInteractable=null;
  if(!hunter||gameMode!==GameMode.PLAYING) return;
  const prompt=$('worldInteractPrompt');
  const menuOpen=['lanternMenu','weaponMenu','gemMenu','teleportMenu','pauseMenu','settingsMenu'].some(id=>$(id)?.classList.contains('active'));
  let nearestSq=4.0*4.0;
  if(!menuOpen&&!player.isAttacking&&!player.isDodging){
    worldInteractables.forEach(item=>{
      if(item.type==='secretWall')return;
      const dx=hunter.position.x-item.x,dz=hunter.position.z-item.z;
      const distanceSq=dx*dx+dz*dz;
      if(distanceSq<nearestSq&&Math.abs(hunter.position.y-item.y)<2.8){nearestSq=distanceSq;nearbyWorldInteractable=item;}
    });
  }
  if(nearbyWorldInteractable){
    if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET&&typeof handleDevSandboxInteraction==='function'){
      const labels={devTravel:nearbyWorldInteractable.label,devShortcut:nearbyWorldInteractable.label,devBossExit:nearbyWorldInteractable.label,devItem:'ПОДОБРАТЬ: '+nearbyWorldInteractable.label,devObject:nearbyWorldInteractable.used?'УЖЕ ИСПОЛЬЗОВАНО':nearbyWorldInteractable.label};
      resetElevatorCallPromptLayout(prompt);
      prompt.textContent=labels[nearbyWorldInteractable.type]||'ИСПОЛЬЗОВАТЬ';
      prompt.classList.add('show');
      return;
    }
    const isElevatorCall=nearbyWorldInteractable.type==='elevatorCall';
    const needsElevatorLayout=isElevatorCall&&!prompt.classList.contains('elevator-call-prompt');
    if(!isElevatorCall)resetElevatorCallPromptLayout(prompt);
    prompt.textContent=nearbyWorldInteractable.type==='gateLever'?'РЫЧАГ — ОТКРЫТЬ КОРОТКИЙ ПУТЬ':
      nearbyWorldInteractable.type==='campaignExit'?campaignExitPrompt(nearbyWorldInteractable.destination):
      nearbyWorldInteractable.type==='elevatorCall'?'ВЫЗВАТЬ ЛИФТ':
      nearbyWorldInteractable.elevator.moving?'ЛИФТ ДВИЖЕТСЯ':'ЛИФТ — ПОДЪЁМ / СПУСК';
    prompt.classList.add('show');
    if(needsElevatorLayout)setElevatorCallPromptLayout(prompt);
  } else {
    resetElevatorCallPromptLayout(prompt);
    prompt.classList.remove('show');
  }
}

function activateNearbyWorldObject(){
  const item=nearbyWorldInteractable;
  if(!item||gameMode!==GameMode.PLAYING) return;
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET&&typeof handleDevSandboxInteraction==='function'){
    if(handleDevSandboxInteraction(item))return;
  }
  if(item.type==='secretWall')return;
  if(item.type==='gateLever'){
    const gate=item.gate;
    if(gate.opened||gate.opening){notify('ВОРОТА УЖЕ ОТКРЫВАЮТСЯ');return;}
    if(typeof markStageShortcutRoute==='function')markStageShortcutRoute(gate);
    gate.opening=true;gate.openElapsed=0;
    if(!campaignProgress.shortcutGates)campaignProgress.shortcutGates={};
    campaignProgress.shortcutGates[`${gate.locationIndex}:${gate.floorIndex}`]=true;
    gate.levers.forEach(lever=>lever.handle.material.color.setHex(0x44bb66));
    worldInteractables=worldInteractables.filter(entry=>entry.gate!==gate);
    sfx('lever');sfx('gateOpen');notify('ВОРОТА ОТКРЫВАЮТСЯ');SaveSystem.save();
    return;
  }
  if(item.type==='campaignExit'){
    if(!canEnterLocation(item.destination)){notify(campaignExitPrompt(item.destination));return;}
    const destinationName=LOCATIONS[item.destination];
    if(item.destination===0&&currentLocation===LOCATIONS.length-1){player.ngPlus++;unlockAchievement('ng_plus');notify('NG+'+player.ngPlus+' НАЧИНАЕТСЯ');}
    loadLocation(item.destination);SaveSystem.save();updateHUD();startAmbient();
    notify('ПЕРЕХОД: '+destinationName);
    return;
  }
  if(item.type!=='elevatorCall')return;
  const elevator=item.elevator;
  if(elevator.moving){notify('ЛИФТ УЖЕ ДВИЖЕТСЯ');return;}
  const onPlatform=Math.hypot(hunter.position.x-elevator.x,hunter.position.z-elevator.z)<2.1&&Math.abs(hunter.position.y-(elevator.currentY+0.4))<1.4;
  if(item.type==='elevatorCall'){
    const requestedY=FLOOR_LEVELS[item.floorIndex];
    if(Math.abs(elevator.currentY-requestedY)<0.8){
      if(onPlatform){
        elevator.targetY=item.floorIndex===0?elevator.upperY:elevator.lowerY;
        elevator.rider=true;
      } else {notify('ЛИФТ УЖЕ НА ЭТАЖЕ — ВСТАНЬТЕ НА ПЛАТФОРМУ');return;}
    } else {elevator.targetY=requestedY;elevator.rider=false;}
  }
  elevator.plateArmed=false;elevator.moving=true;sfx('liftStart');
}
