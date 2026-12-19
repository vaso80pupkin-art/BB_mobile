let nextBreakableBarrelId=1;

const BREAKABLE_BARREL_RADIUS=1.28;
const BREAKABLE_BARREL_HEIGHT=2.9;
const BREAKABLE_BARREL_LOCK_RANGE=25;
const BREAKABLE_BARREL_MAX_HP=3;

function createBreakableBarrelCollider(x,z,floorY){
  return {
    minX:x-BREAKABLE_BARREL_RADIUS,maxX:x+BREAKABLE_BARREL_RADIUS,
    minY:floorY,maxY:floorY+BREAKABLE_BARREL_HEIGHT,
    minZ:z-BREAKABLE_BARREL_RADIUS,maxZ:z+BREAKABLE_BARREL_RADIUS,
    cx:x,cy:floorY+BREAKABLE_BARREL_HEIGHT*0.5,cz:z,
    w:BREAKABLE_BARREL_RADIUS*2,h:BREAKABLE_BARREL_HEIGHT,d:BREAKABLE_BARREL_RADIUS*2,
    floorY,breakableBarrel:true
  };
}

function createBreakableBarrelVisual(x,z,floorY,hasChest=false){
  const group=new THREE.Group();
  const wood=new THREE.MeshStandardMaterial({color:hasChest?0x777b80:0x49352a,roughness:0.86,flatShading:true});
  const iron=new THREE.MeshStandardMaterial({color:0x3e3a36,metalness:0.76,roughness:0.42,flatShading:true});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(1.16,1.28,2.9,10),wood);
  body.position.y=1.45;body.castShadow=true;body.receiveShadow=true;group.add(body);
  for(const y of [0.48,2.42]){
    const band=new THREE.Mesh(new THREE.TorusGeometry(1.18,0.075,6,12),iron);
    band.rotation.x=Math.PI/2;band.position.y=y;band.castShadow=true;group.add(band);
  }
  group.position.set(x,floorY,z);
  group.userData={isBreakableBarrel:true,containsChest:hasChest};
  return group;
}

function spawnBreakableBarrel(x,z,floorY=0,options={}){
  if(!scene||!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(floorY))return null;
  const containedChest=takeHiddenChestForBarrel(options.roomIndex,options.floorIndex);
  const mesh=createBreakableBarrelVisual(x,z,floorY,!!containedChest);
  const collider=createBreakableBarrelCollider(x,z,floorY);
  const barrel={
    id:'barrel-'+nextBreakableBarrelId++,type:'barrel',mesh,collider,
    x,z,floorY,radius:BREAKABLE_BARREL_RADIUS,hp:BREAKABLE_BARREL_MAX_HP,
    maxHp:BREAKABLE_BARREL_MAX_HP,broken:false,roomIndex:options.roomIndex,
    floorIndex:options.floorIndex,containedChest
  };
  mesh.userData.barrel=barrel;
  scene.add(mesh);
  envObjects.push({mesh,breakableBarrel:barrel});
  wallColliders.push(collider);
  breakableBarrels.push(barrel);
  return barrel;
}

function spawnBarrelFragments(position){
  if(!scene)return;
  const group=new THREE.Group(),fragments=[];
  const geometry=new THREE.BoxGeometry(0.42,0.22,0.16);
  const material=new THREE.MeshStandardMaterial({color:0x5a3825,roughness:0.9,flatShading:true,transparent:true,opacity:1,depthWrite:false});
  for(let i=0;i<7;i++){
    const fragment=new THREE.Mesh(geometry,material);
    fragment.position.set((Math.random()-0.5)*1.5,0.35+Math.random()*1.65,(Math.random()-0.5)*1.5);
    fragment.scale.set(0.7+Math.random()*0.9,0.7+Math.random()*1.3,0.7+Math.random()*0.9);
    fragment.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI);
    // Это краткоживущий прозрачный эффект: shadow pass здесь дороже самого эффекта.
    fragment.castShadow=false;
    fragments.push({
      mesh:fragment,
      velocity:new THREE.Vector3((Math.random()-0.5)*3.8,1.8+Math.random()*3.4,(Math.random()-0.5)*3.8),
      spin:new THREE.Vector3((Math.random()-0.5)*14,(Math.random()-0.5)*14,(Math.random()-0.5)*14)
    });
    group.add(fragment);
  }
  group.position.copy(position);scene.add(group);
  bloodParticles.push({mesh:group,fragments,material,life:1.35,maxLife:1.35});
}

function breakBreakableBarrel(barrel){
  if(!barrel||barrel.broken)return false;
  barrel.broken=true;barrel.hp=0;
  wallColliders=wallColliders.filter(collider=>collider!==barrel.collider);
  if(player.lockedTarget===barrel)player.lockedTarget=null;
  if(barrel.mesh){
    const position=barrel.mesh.getWorldPosition(new THREE.Vector3());
    scene.remove(barrel.mesh);
    // Ресурсы бочки создаются отдельно для каждого объекта. Не обходим все
    // загруженные GLB/кэши мира в критическом кадре разрушения.
    disposeWorldObjectResources(barrel.mesh,{geometries:new Set(),materials:new Set()},{geometries:new Set(),materials:new Set()});
    spawnBarrelFragments(position);
    spawnBlood(position.clone().setY(position.y+0.5),8,0x5a3825);
    revealChestFromBarrel(barrel,position);
  }
  rebuildWallCollisionGrid();
  sfx('break');
  player.screenShake=Math.max(player.screenShake,0.32);
  notify('БОЧКА РАЗБИТА');
  return true;
}

function damageBreakableBarrel(barrel,damage=1){
  if(!barrel||barrel.broken)return false;
  barrel.hp=Math.max(0,barrel.hp-Math.max(1,damage));
  if(barrel.hp<=0)return breakBreakableBarrel(barrel);
  player.screenShake=Math.max(player.screenShake,0.08);
  return true;
}

function barrelOnAttackLine(barrel,pAng,maxRange=22){
  const dx=barrel.x-hunter.position.x,dz=barrel.z-hunter.position.z;
  const along=dx*Math.sin(pAng)+dz*Math.cos(pAng);
  if(along<=0||along>maxRange)return false;
  const side=dx-Math.sin(pAng)*along,distance=dz-Math.cos(pAng)*along;
  return side*side+distance*distance<=(barrel.radius+0.45)*(barrel.radius+0.45);
}

function damageBreakableBarrelsFromMelee(attack){
  if(!attack?.hitEnv||!hunter)return false;
  let hit=false;
  const pAng=attack.facingAngle??hunter.rotation.y;
  breakableBarrels.forEach(barrel=>{
    if(barrel.broken||attack.hitEnv.has(barrel.id)||Math.abs(barrel.floorY-hunter.position.y)>FLOOR_HEIGHT*0.4)return;
    const dx=barrel.x-hunter.position.x,dz=barrel.z-hunter.position.z,d=Math.hypot(dx,dz);
    if(d>attack.attackRange+barrel.radius||d<0.25)return;
    let diff=Math.atan2(dx,dz)-pAng;
    while(diff>Math.PI)diff-=Math.PI*2;
    while(diff<-Math.PI)diff+=Math.PI*2;
    if(Math.abs(diff)>attack.attackAngle/2)return;
    attack.hitEnv.add(barrel.id);
    damageBreakableBarrel(barrel,attack.isCharged?3:(attack.isHeavy?2:1));
    sfx('hit');hit=true;
  });
  return hit;
}

function damageBreakableBarrelFromPistol(pAng){
  if(!hunter||gameMode!==GameMode.PLAYING)return false;
  const candidates=breakableBarrels.filter(barrel=>!barrel.broken&&Math.abs(barrel.floorY-hunter.position.y)<=FLOOR_HEIGHT*0.4&&barrelOnAttackLine(barrel,pAng));
  candidates.sort((a,b)=>Math.hypot(a.x-hunter.position.x,a.z-hunter.position.z)-Math.hypot(b.x-hunter.position.x,b.z-hunter.position.z));
  if(!candidates.length)return false;
  damageBreakableBarrel(candidates[0],1);sfx('hit');return true;
}

function getNearestBreakableBarrel(){
  if(!hunter)return null;
  let nearest=null,nearD=BREAKABLE_BARREL_LOCK_RANGE;
  breakableBarrels.forEach(barrel=>{
    if(barrel.broken||Math.abs(barrel.floorY-hunter.position.y)>FLOOR_HEIGHT*0.4)return;
    const d=Math.hypot(barrel.x-hunter.position.x,barrel.z-hunter.position.z);
    if(d<nearD){nearD=d;nearest=barrel;}
  });
  return nearest;
}

function spawnBreakableBarrelsForRooms(floorRooms,locationIndex){
  if(!Array.isArray(floorRooms))return;
  floorRooms.forEach(floorRoomsList=>floorRoomsList.forEach(room=>{
    if(!room||room.floorIndex===0&&room.roomIndex===0)return;
    const seed=(locationIndex+1)*900001+(room.floorIndex+1)*70001+(room.roomIndex+1)*3001;
    const point=roomSpawnPoint(room,seed,{radius:BREAKABLE_BARREL_RADIUS+0.22,bodyHeight:BREAKABLE_BARREL_HEIGHT});
    spawnBreakableBarrel(point.x,point.z,room.floorY,{roomIndex:room.roomIndex,floorIndex:room.floorIndex});
  }));
  rebuildWallCollisionGrid();
}
