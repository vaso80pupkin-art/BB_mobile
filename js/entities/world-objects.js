function spawnChest(x,z,floorY=0,lootOverride=null,options={}){
  if(!scene) return;
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({color:0x8a6828,metalness:0.85,roughness:0.4});
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3,0.75,0.9),mat);
  base.position.y = 0.38; base.castShadow = true; g.add(base);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.35,0.22,0.95),mat);
  lid.position.y = 0.82; g.add(lid);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.22,0.22,0.08), new THREE.MeshStandardMaterial({color:0xddb800,metalness:1,roughness:0.2}));
  lock.position.set(0,0.63,0.46); g.add(lock);
  const glow = new THREE.PointLight(0xddb800,1.0,5,2);
  glow.position.set(0,0.95,0); g.add(glow);
  g.position.set(x,floorY,z);
  const loots = [
    {type:'vial',amount:3},
    {type:'bullet',amount:5},
    {type:'shards',amount:1 + Math.floor(Math.random()*2)},
    {type:'gem',gem:BLOOD_GEMS[Math.floor(Math.random()*BLOOD_GEMS.length)]},
    {type:'tool',tool:['molotov','knife','firepaper'][Math.floor(Math.random()*3)],amount: 1 + Math.floor(Math.random()*2)}
  ];
  g.userData = {opened:false, loot:lootOverride||loots[Math.floor(Math.random()*loots.length)]};
  const chest={mesh:g,...g.userData,roomIndex:options.roomIndex,floorIndex:options.floorIndex,hiddenInBarrel:!!options.hiddenInBarrel};
  if(chest.hiddenInBarrel){ hiddenChestRecords.push(chest); return chest; }
  scene.add(g);
  chests.push(chest);
  return chest;
}

function takeHiddenChestForBarrel(roomIndex,floorIndex){
  const index=hiddenChestRecords.findIndex(chest=>chest.roomIndex===roomIndex&&chest.floorIndex===floorIndex);
  return index<0?null:hiddenChestRecords.splice(index,1)[0];
}

function revealChestFromBarrel(barrel,position){
  const chest=barrel&&barrel.containedChest;
  if(!chest||!chest.mesh||chest.opened)return null;
  chest.hiddenInBarrel=false;
  chest.mesh.position.set(position.x,barrel.floorY,position.z);
  scene.add(chest.mesh);
  chests.push(chest);
  return chest;
}
function spawnLantern(x,z,isRespawn=false,floorY=0){
  if(!scene) return null;
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({color:0x302921,metalness:0.72,roughness:0.46});
  const trimMat = new THREE.MeshStandardMaterial({color:0x76552c,metalness:0.76,roughness:0.34});
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.5,1.2,10),mat);
  base.position.y = 0.6; base.castShadow = true; g.add(base);
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.38,0.055,7,16),trimMat);
  baseTrim.rotation.x = Math.PI/2; baseTrim.position.y = 1.08; g.add(baseTrim);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.14,5.5,10),mat);
  pole.position.y = 3.95; pole.castShadow = true; g.add(pole);
  const glassMat = new THREE.MeshStandardMaterial({color:0x603818,emissive:0xff8a24,emissiveIntensity:0.24,transparent:true,opacity:0.58,roughness:0.32,side:THREE.DoubleSide,depthWrite:false});
  const lowerBand = new THREE.Mesh(new THREE.BoxGeometry(0.72,0.12,0.72),trimMat);lowerBand.position.y=6.55;g.add(lowerBand);
  const upperBand = new THREE.Mesh(new THREE.BoxGeometry(0.72,0.12,0.72),trimMat);upperBand.position.y=7.54;g.add(upperBand);
  for(const [x,z] of [[-0.3,-0.3],[0.3,-0.3],[-0.3,0.3],[0.3,0.3]]){
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.045,1.0,7),trimMat);post.position.set(x,7.05,z);post.castShadow=true;g.add(post);
  }
  const paneGeometry = new THREE.PlaneGeometry(0.56,0.78);
  for(const [x,z,yaw] of [[0,0.31,0],[0,-0.31,Math.PI],[0.31,0,Math.PI/2],[-0.31,0,-Math.PI/2]]){
    const pane = new THREE.Mesh(paneGeometry,glassMat);pane.position.set(x,7.05,z);pane.rotation.y=yaw;g.add(pane);
  }
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.67,0.055,0.67),trimMat);crossbar.position.y=7.05;g.add(crossbar);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8),new THREE.MeshBasicMaterial({color:0xff972f}));flame.position.y=7.05;g.add(flame);
  const light = new THREE.PointLight(isRespawn?0xddc088:0xdd9933, isRespawn?4.0:2.8, isRespawn?22:18, 2);
  light.position.y = 7.05; light.castShadow = false; registerGraphicsPointLight(light); g.add(light);
  const glowSprite = new THREE.Sprite(getLanternGlowMaterial().clone());
  glowSprite.position.y = 7.05;
  glowSprite.scale.set(isRespawn?4.2:3.3,isRespawn?4.2:3.3,1);
  glowSprite.renderOrder = 2;
  g.add(glowSprite);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.5,0.52,4),mat);top.rotation.y=Math.PI/4;
  top.position.y = 7.7; top.castShadow = true; g.add(top);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09,8,6),trimMat);finial.position.y=8.0;g.add(finial);
  g.position.set(x,floorY,z);
  scene.add(g);
  lanterns.push({mesh:g,light,glow:glowSprite,baseIntensity:isRespawn?4.0:2.8,isRespawn});
  return lanterns[lanterns.length-1];
}
