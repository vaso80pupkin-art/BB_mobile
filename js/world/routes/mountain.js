function addBreakableStoneWall(id,x,z,floorY){
  if(campaignProgress.brokenSecrets[id])return;
  const group=new THREE.Group(),stone=new THREE.MeshStandardMaterial({color:0x514b47,roughness:1}),crack=new THREE.MeshBasicMaterial({color:0x181719});
  for(let i=0;i<7;i++){const b=new THREE.Mesh(new THREE.DodecahedronGeometry(0.75+(i%3)*0.12,0),stone);b.position.set((i%3-1)*0.8,0.6+Math.floor(i/3)*0.68,(i%2)*0.2);b.castShadow=false;group.add(b);}
  const fissure=new THREE.Mesh(new THREE.BoxGeometry(0.07,1.1,0.08),crack);fissure.position.set(0,1,0.4);group.add(fissure);
  group.position.set(x,floorY,z);scene.add(group);envObjects.push({mesh:group});
  const collider={minX:x-1.35,maxX:x+1.35,minY:floorY,maxY:floorY+2.2,minZ:z-0.55,maxZ:z+0.55,cx:x,cy:floorY+1.1,cz:z,w:2.7,h:2.2,d:1.1,floorY};wallColliders.push(collider);
  const barrier={id,x,z,y:floorY,group,collider,hp:2};breakableBarriers.push(barrier);
  const interactable={type:'secretWall',x,z,y:floorY,barrier};worldInteractables.push(interactable);
}
function getMountainRouteLayout(ox,oz){
  const bridgeX=ox+3.5*ROOM_WORLD_SIZE,bridgeZ=oz+ROOM_WORLD_SIZE/2;
  const wellX=ox+1.5*ROOM_WORLD_SIZE,wellZ=oz+ROOM_WORLD_SIZE+7;
  const spiralX=ox+3*ROOM_WORLD_SIZE+8,spiralZ=oz+ROOM_WORLD_SIZE*1.5;
  const fallOpenings=[
    {x0:bridgeX-16,x1:bridgeX+16,z0:bridgeZ-5.4,z1:bridgeZ-2.55},
    {x0:bridgeX-16,x1:bridgeX+16,z0:bridgeZ+2.55,z1:bridgeZ+5.4}
  ];
  return {
    bridgeX,bridgeZ,wellX,wellZ,spiralX,spiralZ,
    valleyX:ox+ROOM_WORLD_SIZE/2,valleyZ:oz+ROOM_WORLD_SIZE*1.5,
    lookoutX:bridgeX,lookoutZ:bridgeZ,
    gateX:ox+3.5*ROOM_WORLD_SIZE,gateZ:oz+ROOM_WORLD_SIZE+42,
    wellOpening:{x0:wellX-3.1,x1:wellX+3.1,z0:wellZ-1,z1:wellZ+22},
    spiralOpening:{x0:spiralX-6.8,x1:spiralX+6.8,z0:spiralZ-6.8,z1:spiralZ+6.8},
    fallOpenings,
    fallZones:[
      ...fallOpenings.map(hole=>({minX:hole.x0,maxX:hole.x1,minZ:hole.z0,maxZ:hole.z1,minY:8,maxY:23,damage:25})),
      {minX:spiralX-6.8,maxX:spiralX+6.8,minZ:spiralZ-6.8,maxZ:spiralZ-5.4,minY:-0.5,maxY:1.5,damage:25},
      {minX:spiralX-6.8,maxX:spiralX+6.8,minZ:spiralZ+5.4,maxZ:spiralZ+6.8,minY:-0.5,maxY:1.5,damage:25},
      {minX:spiralX-6.8,maxX:spiralX-5.4,minZ:spiralZ-5.4,maxZ:spiralZ+5.4,minY:-0.5,maxY:1.5,damage:25},
      {minX:spiralX+5.4,maxX:spiralX+6.8,minZ:spiralZ-5.4,maxZ:spiralZ+5.4,minY:-0.5,maxY:1.5,damage:25},
      {minX:ox+119,maxX:ox+149,minZ:oz+70,maxZ:oz+79,minY:-8.5,maxY:-6.4,damage:25},
      {minX:ox+119,maxX:ox+149,minZ:oz+83,maxZ:oz+92,minY:-8.5,maxY:-6.4,damage:25}
    ]
  };
}

function addMountainFloorPatch(x,z,width,depth,floorY,material){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,0.2,depth),material);
  mesh.position.set(x,floorY-0.1,z);mesh.receiveShadow=true;scene.add(mesh);envObjects.push({mesh});
  mountainWalkableSurfaces.push({minX:x-width/2,maxX:x+width/2,minZ:z-depth/2,maxZ:z+depth/2,y:floorY});
  return mesh;
}

function addMountainCliffWall(group,x,y,z,width,height,depth,material){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),material);
  mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  wallColliders.push({minX:x-width/2,maxX:x+width/2,minY:y-height/2,maxY:y+height/2,minZ:z-depth/2,maxZ:z+depth/2,cx:x,cy:y,cz:z,w:width,h:height,d:depth,floorY:y-height/2});
  return mesh;
}

function addMountainSpiralStair(x,z,lowerY=-8,upperY=0){
  const group=new THREE.Group(),stone=new THREE.MeshStandardMaterial({color:0x55504a,roughness:0.92,bumpMap:createSurfaceTextures().wallBump,bumpScale:0.08});
  const treadGeometry=new THREE.BoxGeometry(1.9,0.2,1.45),steps=40,radius=4.5;
  for(let i=0;i<steps;i++){
    const t=(i+1)/steps,angle=-Math.PI/2+t*Math.PI*3,y=lowerY+(upperY-lowerY)*t;
    const px=x+Math.cos(angle)*radius,pz=z+Math.sin(angle)*radius;
    const tread=new THREE.Mesh(treadGeometry,stone);tread.position.set(px,y-0.1,pz);tread.rotation.y=-angle;tread.castShadow=true;tread.receiveShadow=true;group.add(tread);
    addStairBodyCollider(px,y-0.1,pz,1.9,0.2,1.45,{stairStepTopY:y,spiralStairBody:true},-angle);
    mountainWalkableSurfaces.push({minX:px-1.05,maxX:px+1.05,minZ:pz-0.85,maxZ:pz+0.85,y,spiralStairSurface:true});
  }
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.58,8.4,10),stone);pole.position.set(x,-3.8,z);pole.castShadow=true;group.add(pole);
  wallColliders.push({minX:x-0.58,maxX:x+0.58,minY:lowerY,maxY:upperY,minZ:z-0.58,maxZ:z+0.58,cx:x,cy:(lowerY+upperY)/2,cz:z,w:1.16,h:upperY-lowerY,d:1.16,floorY:lowerY,stairCylinderRadius:0.58});
  scene.add(group);envObjects.push({mesh:group});
}

function buildMountainBridge(x,z,floorY,width,length,material,underground=false){
  const group=new THREE.Group(),plankGeometry=new THREE.BoxGeometry(1.85,0.18,width),count=Math.floor(length/1.72);
  for(let i=0;i<count;i++){
    const px=x-length/2+0.9+i*1.72,plank=new THREE.Mesh(plankGeometry,material);
    plank.position.set(px,floorY-0.09,z);plank.rotation.y=(i%4===0?0.025:0);plank.castShadow=true;plank.receiveShadow=true;group.add(plank);
    mountainWalkableSurfaces.push({minX:px-1.05,maxX:px+1.05,minZ:z-width/2-0.12,maxZ:z+width/2+0.12,y:floorY});
  }
  if(underground){
    const support=new THREE.Mesh(new THREE.BoxGeometry(0.42,3.8,0.42),material);support.position.set(x-length/2+2,floorY-2,z);group.add(support);
    const support2=support.clone();support2.position.x=x+length/2-2;group.add(support2);
  } else {
    const rope=new THREE.MeshStandardMaterial({color:0x44342b,roughness:1});
    for(const side of [-1,1]){
      const rail=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,length,7),rope);rail.rotation.z=Math.PI/2;rail.position.set(x,floorY+1.15,z+side*(width/2+0.25));group.add(rail);
      for(let i=0;i<=count;i+=3){const post=new THREE.Mesh(new THREE.BoxGeometry(0.12,1.25,0.12),rope);post.position.set(x-length/2+i*1.72,floorY+0.62,z+side*(width/2+0.25));group.add(post);}
    }
  }
  scene.add(group);envObjects.push({mesh:group});
}

function buildMountainRoute(ox,oz){
  const route=getMountainRouteLayout(ox,oz),floorY=-8;
  const mx=x=>x+ox+135,mz=z=>z+oz+54;
  mountainFallZones.push(...route.fallZones);
  const rock=new THREE.MeshStandardMaterial({color:0x202a31,roughness:0.98,bumpMap:createSurfaceTextures().wallBump,bumpScale:0.1});
  const wetRock=new THREE.MeshStandardMaterial({color:0x17262b,roughness:0.72,metalness:0.08,emissive:0x061112,emissiveIntensity:0.18});
  const wood=new THREE.MeshStandardMaterial({color:0x49362a,roughness:0.9});
  const cave=new THREE.Group();
  addMountainFloorPatch(mx(-48),mz(27),64,26,floorY,rock);
  addMountainFloorPatch(mx(-22),mz(27),26,26,floorY,wetRock);
  addMountainFloorPatch(mx(24),mz(27),20,26,floorY,rock);
  addMountainFloorPatch(route.spiralX,route.spiralZ,22,24,floorY,rock);
  addMountainCliffWall(cave,mx(-70),-4.9,mz(14.2),24,6,0.6,rock);
  addMountainCliffWall(cave,mx(-33.8),-4.9,mz(14.2),33,6,0.6,rock);
  addMountainCliffWall(cave,mx(-49),-4.9,mz(39.8),65,6,0.6,rock);
  addMountainCliffWall(cave,mx(-81),-4.9,mz(27),0.6,6,26,rock);
  addMountainCliffWall(cave,mx(45),-4.9,mz(27),0.6,6,26,rock);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(35,0.35,26),rock);roof.position.set(mx(-23.5),-2.4,mz(27));cave.add(roof);
  const campRoof=new THREE.Mesh(new THREE.BoxGeometry(20,0.35,26),rock);campRoof.position.set(mx(24),-2.4,mz(27));cave.add(campRoof);
  for(let i=0;i<9;i++){
    const spike=new THREE.Mesh(new THREE.ConeGeometry(0.38+(i%3)*0.12,1.8+(i%2)*0.7,7),rock);
    spike.position.set(mx(-39+(i%5)*6),-3.15,mz(17+Math.floor(i/5)*15));spike.rotation.x=Math.PI;spike.castShadow=true;cave.add(spike);
  }
  scene.add(cave);envObjects.push({mesh:cave});

  addWalkableStaircase(route.wellX,route.wellZ,0,floorY,21,4.8,'stone');
  buildMountainBridge(mx(-1),mz(27),floorY,3.7,30,wood,true);
  addMountainSpiralStair(route.spiralX,route.spiralZ,floorY,0);
  buildMountainBridge(route.bridgeX,route.bridgeZ,FLOOR_HEIGHT,5.1,31,wood,false);

  const trailMaterial=new THREE.MeshStandardMaterial({color:0x565047,roughness:0.95});
  addMountainFloorPatch(route.spiralX,route.spiralZ,10.8,10.8,0,trailMaterial);
  for(let i=0;i<7;i++){
    const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(0.72+(i%3)*0.14,0),trailMaterial);
    stone.position.set(route.valleyX+7+i*6,0.15,route.valleyZ-5-i*2.3);stone.scale.set(1.45,0.45,0.85);stone.rotation.y=i*0.43;stone.receiveShadow=true;cave.add(stone);
  }

  const sceneDress=new THREE.Group(),boulderGeo=new THREE.DodecahedronGeometry(1.4,0),pineGeo=new THREE.ConeGeometry(1.8,5.5,6);
  const pineMat=new THREE.MeshStandardMaterial({color:0x24342b,roughness:1}),trunkMat=new THREE.MeshStandardMaterial({color:0x34281f,roughness:1});
  for(let i=0;i<8;i++){
    const px=route.valleyX-11+(i%4)*7,pz=route.valleyZ-5+Math.floor(i/4)*9;
    const boulder=new THREE.Mesh(boulderGeo,rock);boulder.position.set(px,0.55,pz);boulder.scale.set(1.4+0.2*(i%3),0.8,1.1);boulder.rotation.y=i*0.68;sceneDress.add(boulder);
  }
  for(const [tx,tz] of [[route.valleyX-12,route.valleyZ+8],[route.valleyX+12,route.valleyZ-8],[route.valleyX+20,route.valleyZ+3]]){
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.45,3.6,6),trunkMat);trunk.position.set(tx,1.8,tz);sceneDress.add(trunk);
    const pine=new THREE.Mesh(pineGeo,pineMat);pine.position.set(tx,5.5,tz);pine.castShadow=false;sceneDress.add(pine);
  }
  const tentMat=new THREE.MeshStandardMaterial({color:0x473b36,roughness:1,side:THREE.DoubleSide});
  for(const [tx,tz] of [[route.valleyX+2,route.valleyZ+5],[route.valleyX+10,route.valleyZ+4]]){
    const tent=new THREE.Mesh(new THREE.ConeGeometry(3.2,3.7,4),tentMat);tent.position.set(tx,1.85,tz);tent.rotation.y=Math.PI/4;sceneDress.add(tent);
  }
  const fire=new THREE.Group();
  for(let i=0;i<5;i++){const log=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,1.55,7),wood);log.rotation.z=Math.PI/2;log.rotation.y=i*Math.PI/5;log.position.set(route.valleyX+7,0.22,route.valleyZ+1);fire.add(log);}
  const glow=new THREE.PointLight(0xc05c24,1.3,13,2);glow.position.set(route.valleyX+7,1.2,route.valleyZ+1);fire.add(glow);sceneDress.add(fire);
  scene.add(sceneDress);envObjects.push({mesh:sceneDress});
  const cloudMat=new THREE.MeshBasicMaterial({color:0x4f6270,transparent:true,opacity:0.12,depthWrite:false,side:THREE.DoubleSide});
  for(const [cx,cy,cz,sx,sy] of [[-12,18,-42,92,13],[28,23,-68,120,17],[-42,30,-92,150,20],[0,2,-16,70,8],[-24,5,-34,54,7]]){
    const cloud=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),cloudMat);cloud.position.set(mx(cx),cy,mz(cz));cloud.rotation.z=0.08;scene.add(cloud);envObjects.push({mesh:cloud});
  }

  const puddle=new THREE.Mesh(new THREE.CircleGeometry(2.8,24),new THREE.MeshStandardMaterial({map:getPuddleWaterTexture(),color:0x839aa3,roughness:0.25,metalness:0.2,transparent:true,opacity:0.72}));
  puddle.scale.setScalar(3);
  puddle.rotation.x=-Math.PI/2;puddle.position.set(mx(-33),floorY+0.015,mz(27));cave.add(puddle);
  const slime=new THREE.Mesh(new THREE.CircleGeometry(1.6,20),new THREE.MeshStandardMaterial({color:0x3b5936,roughness:0.35,transparent:true,opacity:0.62,emissive:0x17220c}));
  slime.rotation.x=-Math.PI/2;slime.position.set(mx(22),floorY+0.02,mz(31));cave.add(slime);
  const torchMat=new THREE.MeshStandardMaterial({color:0x6f5231,emissive:0x321706,emissiveIntensity:0.45});
  for(const [tx,tz] of [[-40,18],[-19,36],[21,18]]){
    const x=mx(tx),z=mz(tz);
    const torch=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.18,1.2,7),torchMat);torch.position.set(x,-5.8,z);cave.add(torch);
    const light=new THREE.PointLight(0x8a4624,0.55,9,2);light.position.set(x,-4.9,z);cave.add(light);
  }
  const random=seededRandom(0x4d4f554e);
  addBatSwarm({floorY},mx(-28),mz(27),random);addBatSwarm({floorY},mx(-47),mz(27),random);
  spawnEnemy('spider',mx(-35),mz(23),floorY);spawnEnemy('spider',mx(-22),mz(31),floorY);
  spawnEnemy('hunter',mx(20),mz(23),floorY);spawnEnemy('hunter',mx(28),mz(32),floorY);
  spawnChest(route.lookoutX+6,route.lookoutZ+5,FLOOR_HEIGHT);
  if(!campaignProgress.brokenSecrets['mountain-cave-reward']){
    const secretX=ox+ROOM_WORLD_SIZE*3.7+7,secretZ=oz+ROOM_WORLD_SIZE*0.8-9;
    const secretLight=new THREE.PointLight(0x5a78b8,0.85,10,2);secretLight.position.set(secretX,2,secretZ);scene.add(secretLight);envObjects.push({mesh:secretLight});
    spawnChest(secretX,secretZ,0);
    const chest=chests[chests.length-1];chest.uniqueRewardKey='mountain-cave-reward';chest.loot={type:'gem',gem:BLOOD_GEMS[2]};
    const crystalMat=new THREE.MeshStandardMaterial({color:0x586da3,emissive:0x182a57,emissiveIntensity:0.7,roughness:0.35,metalness:0.35});
    const crystalGeo=new THREE.OctahedronGeometry(0.72,0),crystals=new THREE.Group();
    for(let i=0;i<4;i++){const crystal=new THREE.Mesh(crystalGeo,crystalMat);crystal.position.set(secretX-3+i*1.8,0.8+(i%2)*0.5,secretZ-3);crystal.rotation.z=0.2*(i%2?1:-1);crystals.add(crystal);}
    scene.add(crystals);envObjects.push({mesh:crystals});
  }
  for(let i=0;i<9;i++){
    const t=i/8,px=route.spiralX+(route.gateX-route.spiralX)*t,pz=route.spiralZ+(route.gateZ-route.spiralZ)*t;
    const trailStone=new THREE.Mesh(new THREE.DodecahedronGeometry(0.62,0),trailMaterial);
    trailStone.position.set(px,0.08,pz);trailStone.scale.set(1.65,0.16,1.05);trailStone.rotation.y=t*1.4;trailStone.receiveShadow=true;scene.add(trailStone);envObjects.push({mesh:trailStone});
  }
}
