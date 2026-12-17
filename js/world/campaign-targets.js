let worldTutorialTimers=[];
let chainTarget=null;
let breakableBarriers=[];
const STREET_COURT_ROCK_REWARD_KEY='street-court-rock-vials';

function buildCampaignTargets(locationIndex,ox,oz){
  if(locationIndex===0){
    if(campaignProgress.brokenSecrets['street-court'])spawnStreetCourtRockRewardChest();
    else addBreakableStoneWall('street-court',ox+ROOM_WORLD_SIZE*2.5,oz+ROOM_WORLD_SIZE*0.55,0);
  }
  if(locationIndex===2){
    addBreakableStoneWall('mountain-cave',ox+ROOM_WORLD_SIZE*3.7,oz+ROOM_WORLD_SIZE*0.8,0);
    const route=getMountainRouteLayout(ox,oz),x=route.gateX,z=route.gateZ,y=0;
    const frame=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0x343039,metalness:0.65,roughness:0.56}),gold=new THREE.MeshStandardMaterial({color:0x80613b,metalness:0.8,roughness:0.35});
    for(const side of [-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(0.8,8,0.8),mat);post.position.set(side*4,4,0);frame.add(post);}
    const lintel=new THREE.Mesh(new THREE.BoxGeometry(8.8,0.8,0.8),mat);lintel.position.y=8;frame.add(lintel);
    const bars=new THREE.Mesh(new THREE.BoxGeometry(7.2,6.5,0.35),mat);bars.position.set(0,3.5,0);frame.add(bars);
    const chain=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.11,5.5,8),gold);chain.position.set(0,6.5,0.28);frame.add(chain);frame.position.set(x,y,z);scene.add(frame);envObjects.push({mesh:frame});
    const gateCollider={minX:x-3.6,maxX:x+3.6,minY:y,maxY:y+6.5,minZ:z-0.2,maxZ:z+0.2,cx:x,cy:y+3.25,cz:z,w:7.2,h:6.5,d:0.4,floorY:y};
    const gateOpen=!!campaignProgress.castleChainShot;bars.visible=!gateOpen;chain.visible=!gateOpen;
    if(!gateOpen)wallColliders.push(gateCollider);
    chainTarget={x,y:y+6.5,z:z+0.3,mesh:chain,gate:bars,collider:gateCollider};
    worldInteractables.push({type:'campaignExit',destination:3,x,z:z-2,y});
  }
}
function isStreetCourtRockBarrier(wall){
  return wall?.id==='street-court'&&Math.hypot(wall.x,wall.z+24.1)<=1.5;
}
function spawnStreetCourtRockRewardChest(){
  if(campaignProgress.brokenSecrets[STREET_COURT_ROCK_REWARD_KEY]||chests.some(chest=>chest.uniqueRewardKey===STREET_COURT_ROCK_REWARD_KEY))return null;
  spawnChest(0,-24.1,0,{type:'vial',amount:10});
  const chest=chests[chests.length-1];
  if(chest)chest.uniqueRewardKey=STREET_COURT_ROCK_REWARD_KEY;
  return chest||null;
}
function destroyStreetCourtRockBarrier(wall){
  if(!isStreetCourtRockBarrier(wall)||campaignProgress.brokenSecrets[wall.id])return false;
  campaignProgress.brokenSecrets[wall.id]=true;wall.hp=0;
  if(wall.group.parent)wall.group.parent.remove(wall.group);
  wallColliders=wallColliders.filter(collider=>collider!==wall.collider);
  worldInteractables=worldInteractables.filter(item=>item.barrier!==wall);
  rebuildWallCollisionGrid();
  const debrisPoint=new THREE.Vector3(0,0.6,-24.1);
  spawnRockFragments(debrisPoint,8);spawnBlood(debrisPoint,10,0x68747a);sfx('break');
  spawnStreetCourtRockRewardChest();
  player.screenShake=Math.max(player.screenShake,0.3);
  notify('КАМНИ РАЗРУШЕНЫ — НАЙДЕН СУНДУК');
  SaveSystem.save();
  return true;
}
function breakStreetCourtRockBarrierFromPistol(pAng){
  if(gameMode!==GameMode.PLAYING||currentLocation!==0||!scene||!hunter)return false;
  const wall=breakableBarriers.find(isStreetCourtRockBarrier);
  if(!wall||campaignProgress.brokenSecrets[wall.id])return false;
  const dx=-hunter.position.x,dz=-24.1-hunter.position.z;
  const dy=0.6-(hunter.position.y+0.6),sin=Math.sin(pAng),cos=Math.cos(pAng);
  const along=dx*sin+dz*cos,missX=dx-sin*along,missZ=dz-cos*along;
  if(along<=0||along>22||missX*missX+dy*dy+missZ*missZ>2.25)return false;
  return destroyStreetCourtRockBarrier(wall);
}
function buildCastleInterior(floorRooms,bossRoom){
  const bossY=bossRoom.floorY;
  const webMat=new THREE.MeshBasicMaterial({color:0xb8b2b7,transparent:true,opacity:0.28,side:THREE.DoubleSide,depthWrite:false});
  const webGeo=new THREE.BufferGeometry(),points=[];
  for(let i=0;i<7;i++){const a=i*Math.PI/3;points.push(0,0,0,Math.cos(a)*3,Math.sin(a)*3,0);}
  for(let r=1;r<=3;r++)for(let i=0;i<6;i++){const a=i*Math.PI/3,b=(i+1)*Math.PI/3;points.push(Math.cos(a)*r,Math.sin(a)*r,0,Math.cos(b)*r,Math.sin(b)*r,0);}
  webGeo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const webs=new THREE.Group();
  [[bossRoom.roomX+1,bossRoom.roomZ+1,Math.PI/2],[bossRoom.roomX+ROOM_WORLD_SIZE-1,bossRoom.roomZ+1,Math.PI/2],[bossRoom.roomX+1,bossRoom.roomZ+ROOM_WORLD_SIZE-1,0],[bossRoom.roomX+ROOM_WORLD_SIZE-1,bossRoom.roomZ+ROOM_WORLD_SIZE-1,0]].forEach(([x,z,yaw])=>{
    const web=new THREE.LineSegments(webGeo,webMat);web.position.set(x,bossY+7,z);web.rotation.y=yaw;webs.add(web);
  });
  const cocoonMat=new THREE.MeshStandardMaterial({color:0x665b5c,roughness:0.95});
  [[bossRoom.roomX+12,bossRoom.roomZ+13],[bossRoom.roomX+ROOM_WORLD_SIZE-13,bossRoom.roomZ+ROOM_WORLD_SIZE-12]].forEach(([x,z])=>{
    const cocoon=new THREE.Mesh(new THREE.SphereGeometry(0.75,10,8),cocoonMat);cocoon.position.set(x,bossY+1.6,z);cocoon.scale.y=2.1;cocoon.castShadow=true;webs.add(cocoon);
    const bone=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,1.4,6),cocoonMat);bone.position.set(x+1,bossY+0.3,z+1);bone.rotation.z=0.7;webs.add(bone);
  });
  scene.add(webs);envObjects.push({mesh:webs});
  [floorRooms[0][2],floorRooms[0][7]].filter(room=>room&&(room.floorIndex!==bossRoom.floorIndex||room.roomIndex!==bossRoom.roomIndex)).forEach(room=>{
    const point=roomSpawnPoint(room,room.roomIndex+4901,{type:'spider'});
    const secondPoint=roomSpawnPoint(room,room.roomIndex+5901,{type:'spider',avoidPoints:[{x:point.x,z:point.z,radius:roomSpawnRadius('spider')}]});
    [point,secondPoint].forEach(spawnPoint=>{
      const before=enemies.length;spawnEnemy('spider',spawnPoint.x,spawnPoint.z,room.floorY,roomSpawnRotation(room,spawnPoint));
      const ambush=enemies[before];if(ambush){ambush.ceilingAmbush=true;ambush.ambushRange=8;ambush.ambushDrop=0;}
    });
  });
}
function damageBreakableBarrier(attack){
  if(!hunter)return;
  for(const wall of breakableBarriers){
    if(campaignProgress.brokenSecrets[wall.id]||attack.hitEnv.has(wall.id))continue;
    const dx=wall.x-hunter.position.x,dz=wall.z-hunter.position.z,d=Math.hypot(dx,dz);
    let a=Math.atan2(dx,dz)-attack.facingAngle;while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;
    if(d<attack.attackRange+1.8&&Math.abs(a)<Math.max(attack.attackAngle/2,0.6)&&Math.abs(hunter.position.y-wall.y)<2.5){
      if(isStreetCourtRockBarrier(wall)){attack.hitEnv.add(wall.id);destroyStreetCourtRockBarrier(wall);continue;}
      attack.hitEnv.add(wall.id);wall.hp--;wall.group.children.forEach((piece,i)=>{piece.rotation.z+=(i%2?1:-1)*0.06;});
      if(wall.hp<=0){campaignProgress.brokenSecrets[wall.id]=true;wallColliders=wallColliders.filter(c=>c!==wall.collider);rebuildWallCollisionGrid();wall.group.children.forEach((piece,i)=>{piece.position.y-=0.18+(i%3)*0.12;});sfx('break');player.screenShake=0.3;notify('КАМЕННЫЙ ЗАВАЛ РАЗРУШЕН — СЕКРЕТНЫЙ ПРОХОД ОТКРЫТ');SaveSystem.save();}
    }
  }
}

function damageChapelMoonBreach(attack){
  if(!attack||!hunter||currentLocation!==0||campaignProgress.brokenSecrets[CHAPEL_MOON_BREACH_KEY])return false;
  const chapel=envObjects.find(entry=>entry.mesh&&entry.mesh.userData&&entry.mesh.userData.isOedonChapelFoyer)?.mesh;
  const breach=chapel?.userData?.moonBreach;
  if(!breach?.mesh||!breach.mesh.parent)return false;
  attack.hitEnv=attack.hitEnv||new Set();
  if(attack.hitEnv.has(CHAPEL_MOON_BREACH_KEY)||hunter.position.z<breach.wallZ+0.2)return false;
  if(Math.abs(hunter.position.y-breach.floorY)>1.6)return false;
  const dx=breach.centerX-hunter.position.x,dz=breach.wallZ-hunter.position.z,distance=Math.hypot(dx,dz);
  if(distance>attack.attackRange+1.0)return false;
  let angle=Math.atan2(dx,dz)-attack.facingAngle;
  while(angle>Math.PI)angle-=Math.PI*2;
  while(angle<-Math.PI)angle+=Math.PI*2;
  if(Math.abs(angle)>attack.attackAngle/2)return false;
  if(!attack.isCharged){
    attack.hitEnv.add(CHAPEL_MOON_BREACH_KEY);
    return false;
  }
  attack.hitEnv.add(CHAPEL_MOON_BREACH_KEY);
  const savedHits=Number(campaignProgress.chapelMoonBreachHits),hits=Math.max(0,Math.min(CHAPEL_MOON_BREACH_HITS_REQUIRED-1,Number.isFinite(savedHits)?Math.floor(savedHits):0))+1;
  campaignProgress.chapelMoonBreachHits=hits;
  if(hits<CHAPEL_MOON_BREACH_HITS_REQUIRED){
    sfx('hit');player.screenShake=Math.max(player.screenShake||0,0.2);breach.hits=hits;
    spawnRockFragments(new THREE.Vector3(breach.centerX,breach.floorY+2.3,breach.wallZ),5);
    SaveSystem.save();
    return true;
  }

  campaignProgress.brokenSecrets[CHAPEL_MOON_BREACH_KEY]=true;
  const barrier=breach.mesh,removedColliders=new Set(breach.colliders);
  if(barrier.parent)barrier.parent.remove(barrier);
  barrier.geometry.dispose();
  wallColliders=wallColliders.filter(collider=>!removedColliders.has(collider));
  breach.mesh=null;breach.colliders=[];rebuildWallCollisionGrid();
  addChapelMoonBreachRubble(chapel,breach);
  spawnRockFragments(new THREE.Vector3(breach.centerX,breach.floorY,breach.wallZ),28,{duration:1.6,collapse:{width:1.7,height:5.95,depth:0.72,outwardZ:-1}});
  sfx('break');player.screenShake=Math.max(player.screenShake||0,0.48);
  SaveSystem.save();
  return true;
}

function damageChapelBossExitBreach(attack){
  if(!attack||!hunter||currentLocation!==0||campaignProgress.brokenSecrets[CHAPEL_BOSS_EXIT_BREACH_KEY])return false;
  const group=envObjects.find(entry=>entry.mesh?.userData?.isChapelBossExitBreach)?.mesh;
  const breach=group?.userData?.chapelBossExitBreach;
  if(!breach?.mesh||!breach.mesh.parent)return false;
  attack.hitEnv=attack.hitEnv||new Set();
  // Facing is measured toward the breach, so attacks from either side are valid.
  if(attack.hitEnv.has(CHAPEL_BOSS_EXIT_BREACH_KEY))return false;
  if(Math.abs(hunter.position.y-breach.floorY)>1.6)return false;
  const dx=breach.centerX-hunter.position.x,dz=breach.wallZ-hunter.position.z,distance=Math.hypot(dx,dz);
  if(distance>attack.attackRange+1.0)return false;
  let angle=Math.atan2(dx,dz)-attack.facingAngle;
  while(angle>Math.PI)angle-=Math.PI*2;
  while(angle<-Math.PI)angle+=Math.PI*2;
  if(Math.abs(angle)>attack.attackAngle/2)return false;
  if(!attack.isCharged){attack.hitEnv.add(CHAPEL_BOSS_EXIT_BREACH_KEY);return false;}
  attack.hitEnv.add(CHAPEL_BOSS_EXIT_BREACH_KEY);
  const savedHits=Number(campaignProgress.chapelBossExitBreachHits),hits=Math.max(0,Math.min(CHAPEL_BOSS_EXIT_BREACH_HITS_REQUIRED-1,Number.isFinite(savedHits)?Math.floor(savedHits):0))+1;
  campaignProgress.chapelBossExitBreachHits=hits;
  if(hits<CHAPEL_BOSS_EXIT_BREACH_HITS_REQUIRED){
    sfx('hit');player.screenShake=Math.max(player.screenShake||0,0.2);breach.hits=hits;
    spawnRockFragments(new THREE.Vector3(breach.centerX,breach.floorY+2.5,breach.wallZ),5);
    SaveSystem.save();return true;
  }
  campaignProgress.brokenSecrets[CHAPEL_BOSS_EXIT_BREACH_KEY]=true;
  const barrier=breach.mesh,removedColliders=new Set(breach.colliders);
  if(barrier.parent)barrier.parent.remove(barrier);
  barrier.geometry.dispose();wallColliders=wallColliders.filter(collider=>!removedColliders.has(collider));
  breach.mesh=null;breach.colliders=[];rebuildWallCollisionGrid();addChapelBossExitRubble(breach);
  spawnRockFragments(new THREE.Vector3(breach.centerX,breach.floorY,breach.wallZ),28,{duration:1.6,collapse:{width:4.8,height:7.4,depth:0.72,outwardZ:1}});
  sfx('break');player.screenShake=Math.max(player.screenShake||0,0.48);SaveSystem.save();
  return true;
}
