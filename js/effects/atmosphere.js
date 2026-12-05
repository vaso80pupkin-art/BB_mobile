function createRain(){
  if(!scene) return;
  if(window._rainMesh){
    scene.remove(window._rainMesh);
    window._rainMesh.geometry.dispose();
    window._rainMesh.material.dispose();
    window._rainMesh=null;
  }
  const rainGeo = new THREE.BufferGeometry();
  const profile=getGraphicsProfile();
  const rainCount = profile.low?(profile.mobile?140:300):(profile.mobile?420:1000);
  const positions = new Float32Array(rainCount * 6);
  rainDrops = [];
  for(let i=0;i<rainCount;i++){
    const k = i*6;
    const x = (Math.random()-0.5) * 100;
    const y = Math.random() * 50;
    const z = (Math.random()-0.5) * 100;
    const length = 0.35 + Math.random()*0.65;
    positions[k] = x; positions[k+1] = y; positions[k+2] = z;
    positions[k+3] = x+0.08; positions[k+4] = y-length; positions[k+5] = z+0.03;
    rainDrops.push({velocity:-1.4-Math.random()*0.8,length});
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const rainMat = new THREE.LineBasicMaterial({color:0x91a1b2,transparent:true,opacity:0.24,depthWrite:false});
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible=currentLocation!==2;
  scene.add(rain);
  window._rainMesh = rain;
}
function spawnDustMotes(count=80){
  if(!scene) return;
  const profile=getGraphicsProfile();
  const moteCount = Math.min(count,profile.dustMoteLimit);
  for(let i=0;i<moteCount;i++){
    const geo = new THREE.SphereGeometry(0.02+Math.random()*0.035, 4, 4);
    const mat = new THREE.MeshBasicMaterial({color:0xaeb3bd, transparent:true, opacity:0.20});
    const m = new THREE.Mesh(geo, mat);
    const floorY=FLOOR_LEVELS[Math.floor(Math.random()*FLOOR_LEVELS.length)];
    m.position.set(stageBounds.minX+Math.random()*STAGE_WORLD_WIDTH,floorY+0.5+Math.random()*9,stageBounds.minZ+Math.random()*STAGE_WORLD_DEPTH);
    scene.add(m);
    dustMotes.push({mesh:m, vy:0.05+Math.random()*0.1, vx:(Math.random()-0.5)*0.08, vz:(Math.random()-0.5)*0.08, phase:Math.random()*Math.PI*2});
  }
}

