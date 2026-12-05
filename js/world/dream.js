function loadDream(){
  if(window.devSandboxActive){notify('ВЫХОД ИЗ ТЕСТОВОЙ КАРТЫ: НАЖМИТЕ F9');return;}
  releaseDesktopPointerLock();
  clearWorld();
  gameMode = GameMode.DREAM;
  currentFloorIndex=0;
  currentSkyColor = BASE_SKY_DREAM;
  currentFogDensity = 0.02;
  scene.background = new THREE.Color(currentSkyColor).multiplyScalar(skyBrightness);
  scene.fog = new THREE.FogExp2(currentSkyColor, currentFogDensity);
  scene.fog.color.copy(scene.background);
  createCobblestoneFloor(50,-25,-25);
  for(let i=-5;i<=5;i++){
    createGothicWall(i*5,2.0,-25,5,4,0.5,true);
    createGothicWall(i*5,2.0,25,5,4,0.5,true);
    createGothicWall(-25,2.0,i*5,0.5,4,5,true);
    createGothicWall(25,2.0,i*5,0.5,4,5,true);
  }
  workshop = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({color:0x3a2818,roughness:0.95});
  const base = new THREE.Mesh(new THREE.BoxGeometry(8,1,8),stoneMat);
  base.position.y = 0.5; base.receiveShadow = true; workshop.add(base);
  for(let px=-1;px<=1;px+=2) for(let pz=-1;pz<=1;pz+=2){
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.4,5,12),stoneMat);
    p.position.set(px*3.5,3,pz*3.5); p.castShadow = true; workshop.add(p);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7,3,4),stoneMat);
  roof.position.y = 7; roof.rotation.y = Math.PI/4; workshop.add(roof);
  scene.add(workshop);

  doll = new THREE.Group();
  const dressMat = new THREE.MeshStandardMaterial({color:0x5a4a7a,roughness:0.9,emissive:0x1a1030,emissiveIntensity:0.5});
  const skinMat = new THREE.MeshStandardMaterial({color:0xccbca0,roughness:0.8});
  const hairMat = new THREE.MeshStandardMaterial({color:0xd8d0c0,roughness:0.9});
  const dress = new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.6,1.5,12),dressMat);
  dress.position.y = 0.75; dress.castShadow = true; doll.add(dress);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.3,0.6,12),dressMat);
  t.position.y = 1.8; doll.add(t);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.22,16,16),skinMat);
  h.position.y = 2.3; doll.add(h);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.24,16,16),hairMat);
  hair.position.y = 2.32; doll.add(hair);
  const dollGlow = new THREE.PointLight(0x8866dd, 2.2, 10, 2);
  dollGlow.position.set(0, 1.5, 0); doll.add(dollGlow);
  doll.position.set(3,0,2); scene.add(doll);

  waystone = new THREE.Group();
  const wStoneMat = new THREE.MeshStandardMaterial({color:0x2a2a48, roughness:0.95, metalness:0.15, emissive:0x2812aa, emissiveIntensity:0.6});
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.5,0.5,8), wStoneMat);
  pedestal.position.y = 0.25; pedestal.castShadow = true; waystone.add(pedestal);
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9,2.8,0.5), wStoneMat);
  pillar.position.y = 1.9; pillar.castShadow = true; waystone.add(pillar);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.8,0.7,4), wStoneMat);
  top.position.y = 3.6; top.castShadow = true; waystone.add(top);
  const runeLight = new THREE.PointLight(0x8899dd, 3, 12, 2);
  runeLight.position.set(0, 2, 0.5); waystone.add(runeLight);
  waystone.position.set(-6, 0, -3); scene.add(waystone);

  const dreamLight1 = new THREE.PointLight(0x7755dd, 1.6, 25, 2);
  dreamLight1.position.set(3, 4, 2); scene.add(dreamLight1);
  envObjects.push({mesh:dreamLight1});
  const dreamLight2 = new THREE.PointLight(0x5566dd, 1.6, 25, 2);
  dreamLight2.position.set(-6, 4, -3); scene.add(dreamLight2);
  envObjects.push({mesh:dreamLight2});

  if(hunter){
    hunter.position.set(0,0,5);
    hunter.rotation.y = Math.PI;
    hunter.rotation.x = 0;
  }
  camera.position.set(0,Math.max(4.5,hunterVisualHeight*0.9),Math.max(8,hunterVisualHeight*1.4));
  $('dreamUI').classList.add('active');
  $('controls').style.display = 'none';
  $('gameHUD').style.display = 'block';
  $('toolHotbar').classList.remove('show');
  updateDreamUI();
  sfx('dream');
  applyBrightness();
}

