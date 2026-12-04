function createEnemyAttackTelegraph(enemy){
  const halfAngle=Math.PI/3,segments=24,radius=enemy.attackRange+0.5;
  const positions=[0,0,0],indices=[];
  for(let i=0;i<=segments;i++){
    const angle=-halfAngle+(halfAngle*2*i)/segments;
    positions.push(Math.sin(angle)*radius,0,Math.cos(angle)*radius);
  }
  for(let i=0;i<segments;i++)indices.push(0,i+1,i+2);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const material=new THREE.MeshBasicMaterial({color:0xff2416,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const warning=new THREE.Mesh(geometry,material);
  warning.name='enemy-attack-telegraph';warning.position.y=0.045;warning.renderOrder=2;warning.frustumCulled=false;warning.visible=false;
  enemy.mesh.add(warning);enemy.attackTelegraph=warning;enemy.attackHalfAngle=halfAngle;
}

function spawnEnemy(type,x,z,floorY=0,rotationY=0,modelVariant='default'){
  if(!scene) return;
  const g = new THREE.Group();
  let hp=50,maxHp=50,speed=0.07,attackRange=2.4,cooldown=1.6;
  let detectionRange=10,echoes=15,radius=0.7,damage=15;
  let legs = null;

  if(type==='goblin'){
    const skin = new THREE.MeshStandardMaterial({color:0x536447,roughness:0.92});
    const cloth = new THREE.MeshStandardMaterial({color:0x342b25,roughness:0.98});
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.43,1.0,8),cloth);
    body.position.y=1.0;body.castShadow=true;g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42,10,8),skin);
    head.position.set(0,1.78,0.08);head.castShadow=true;g.add(head);
    const earGeo = new THREE.ConeGeometry(0.14,0.48,5);
    for(const side of [-1,1]){
      const ear = new THREE.Mesh(earGeo,skin);ear.position.set(side*0.38,2.02,0.02);ear.rotation.z=-side*0.28;g.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6),new THREE.MeshBasicMaterial({color:0xe04c25}));
      eye.position.set(side*0.15,1.83,0.43);g.add(eye);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.13,0.62,6),cloth);
      leg.position.set(side*0.17,0.31,0);leg.castShadow=true;g.add(leg);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.095,0.08,0.65,6),skin);
      arm.position.set(side*0.39,1.0,0.02);arm.rotation.z=side*0.18;arm.castShadow=true;g.add(arm);
    }
    hp=maxHp=70;speed=0.095;attackRange=2.6;cooldown=1.75;
    detectionRange=12;echoes=25;radius=2.125;damage=18;
  } else if(type==='spider'){
    const mat = new THREE.MeshStandardMaterial({color:0x3a2e22, roughness:0.95});
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.75,14,14),mat);
    body.position.y = 0.75; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.55,12,12),mat);
    head.position.set(0,0.8,0.65); head.castShadow = true; g.add(head);
    const eyeMat = new THREE.MeshBasicMaterial({color:0xdd2222});
    for(let i=-1;i<=1;i+=2){
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.14,10,10),eyeMat);
      e.position.set(i*0.22,0.9,0.95); g.add(e);
    }
    /* === СОЧЛЕНЁННЫЕ ЛАПЫ ПАУКА (8 лап) === */
    const legMat = new THREE.MeshStandardMaterial({color:0x221a10,roughness:0.95});
    legs = [];
    for(let i=0;i<8;i++){
      const side = i < 4 ? 1 : -1;
      const legIdx = i % 4;
      const zOffset = (legIdx - 1.5) * 0.32;

      const hip = new THREE.Group();
      hip.position.set(side * 0.55, 0.75, zOffset);

      const upperLegGeo = new THREE.CylinderGeometry(0.045, 0.035, 0.85, 6);
      const upperLeg = new THREE.Mesh(upperLegGeo, legMat);
      upperLeg.position.y = 0.425; 
      upperLeg.rotation.z = side * (Math.PI / 3.2);
      upperLeg.rotation.x = (legIdx - 1.5) * -0.15;
      upperLeg.castShadow = true;
      hip.add(upperLeg);

      const knee = new THREE.Group();
      knee.position.y = 0.85;
      const lowerLegGeo = new THREE.CylinderGeometry(0.035, 0.018, 1.0, 6);
      const lowerLeg = new THREE.Mesh(lowerLegGeo, legMat);
      lowerLeg.position.y = -0.5; 
      lowerLeg.rotation.z = -side * (Math.PI / 2.6);
      lowerLeg.castShadow = true;
      knee.add(lowerLeg);

      upperLeg.add(knee);
      g.add(hip);
      legs.push({hip, knee, side});
    }
    hp = maxHp = 45; speed = 0.08; attackRange = 3.6; cooldown = 1.6;
    detectionRange = 14; echoes = 15; radius = 2.1; damage = 12;
  } else if(type==='beast'){
    const mat = new THREE.MeshStandardMaterial({color:0x4a3a2a,roughness:0.95});
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.5,16,16),mat);
    body.position.y = 1.8; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.1,14,14),mat);
    head.position.set(0,3.1,0.75); head.castShadow = true; g.add(head);
    const eyeMat = new THREE.MeshBasicMaterial({color:0xdd2222});
    for(let i=-1;i<=1;i+=2){
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.22,12,12),eyeMat);
      e.position.set(i*0.42,3.3,1.15); g.add(e);
    }
    /* === СОЧЛЕНЁННЫЕ ЛАПЫ ЗВЕРЯ (4 лапы) === */
    const legMat = new THREE.MeshStandardMaterial({color:0x2e1e10,roughness:0.95});
    legs = [];
    for(let i=0;i<4;i++){
      for(let s=-1;s<=1;s+=2){
        const hip = new THREE.Group();
        hip.position.set(s*0.95, 1.5, -0.65+i*0.55);

        const upperLegGeo = new THREE.CylinderGeometry(0.18,0.15,0.85,10);
        const upperLeg = new THREE.Mesh(upperLegGeo, legMat);
        upperLeg.position.y = -0.425;
        upperLeg.rotation.z = s * 0.28;
        upperLeg.castShadow = true;
        hip.add(upperLeg);

        const knee = new THREE.Group();
        knee.position.y = -0.85;
        const lowerLegGeo = new THREE.CylinderGeometry(0.15,0.12,1.1,10);
        const lowerLeg = new THREE.Mesh(lowerLegGeo, legMat);
        lowerLeg.position.y = -0.55;
        lowerLeg.castShadow = true;
        knee.add(lowerLeg);

        upperLeg.add(knee);
        g.add(hip);
        legs.push({hip, knee, side: s, isFront: i < 2});
      }
    }
    hp = maxHp = 90; speed = 0.07; attackRange = 3; cooldown = 2.2;
    detectionRange = 12; echoes = 35; radius = 1.4; damage = 22;
  } else if(type==='hunter'){
    const mat = new THREE.MeshStandardMaterial({color:0x3a3a4a,roughness:0.9});
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.5,1.4,14),mat);
    body.position.y = 1.3; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35,12,12),new THREE.MeshStandardMaterial({color:0x6a6a7a}));
    head.position.y = 2.3; head.castShadow = true; g.add(head);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.06,14),new THREE.MeshStandardMaterial({color:0x181820}));
    hat.position.y = 2.6; g.add(hat);

    /* === СОЧЛЕНЁННЫЕ РУКИ ОХОТНИКА === */
    legs = []; 
    const armMat = new THREE.MeshStandardMaterial({color:0x2a2a3a, roughness:0.9});
    const rShoulder = new THREE.Group();
    rShoulder.position.set(0.5, 1.95, 0.15);
    const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.11,0.55,10), armMat);
    rUpper.position.y = -0.275;
    rUpper.castShadow = true;
    rShoulder.add(rUpper);
    const rElbow = new THREE.Group();
    rElbow.position.y = -0.55;
    const rLower = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.09,0.55,10), armMat);
    rLower.position.y = -0.275;
    rLower.castShadow = true;
    rElbow.add(rLower);
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 0.08),
      new THREE.MeshStandardMaterial({color:0x999aa8, metalness:0.9, roughness:0.25}));
    sword.position.y = -0.6;
    rLower.add(sword);
    rUpper.add(rElbow);
    g.add(rShoulder);
    legs.push({hip: rShoulder, knee: rElbow, side: 1, isArm: true, isFront: true});

    const lShoulder = new THREE.Group();
    lShoulder.position.set(-0.5, 1.95, 0.15);
    const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.11,0.55,10), armMat);
    lUpper.position.y = -0.275;
    lUpper.castShadow = true;
    lShoulder.add(lUpper);
    const lElbow = new THREE.Group();
    lElbow.position.y = -0.55;
    const lLower = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.09,0.55,10), armMat);
    lLower.position.y = -0.275;
    lLower.castShadow = true;
    lElbow.add(lLower);
    lUpper.add(lElbow);
    g.add(lShoulder);
    legs.push({hip: lShoulder, knee: lElbow, side: -1, isArm: true, isFront: false});

    hp = maxHp = 80; speed = 0.1; attackRange = 2.8; cooldown = 1.4;
    detectionRange = 13; echoes = 45; radius = 0.8; damage = 25;
  }

  const ngMult = 1 + player.ngPlus * 0.5;
  hp = maxHp = Math.floor(hp * ngMult);
  damage = Math.floor(damage * ngMult);
  echoes = Math.floor(echoes * (1 + player.ngPlus * 0.7));

  const hpBar = addHPBar(g,type==='beast'?2.4:(type==='spider'?2.25:(type==='goblin'?2.2:1.5)));
  g.position.set(x,floorY,z);
  g.rotation.y=rotationY;
  scene.add(g);
  const enemy = {
    mesh:g,type,hp,maxHp,speed,attackRange,cooldown,lastAttack:0,detected:false,
    detectionRange,radius,echoes,hpBar,state:'idle',stateTime:0,stunned:0,damage,
    homeX:x,homeY:floorY,homeZ:z,floorY,spawnRotationY:rotationY, attackWindup:0.4, lastAttackStartTime:0, canParry: true, burning:0,
    attackHalfAngle:Math.PI/3,attackTelegraph:null,
    legs: legs,
    animPhase: Math.random() * Math.PI * 2,
    useDarkSpiderModel: type==='spider' && modelVariant==='dark'
  };
  if(type==='goblin') enemy.visualModelKey='goblin';
  if(type==='beast') enemy.visualModelKey='paladin';
  if(type==='hunter') enemy.visualModelKey='skullHunter';
  createEnemyAttackTelegraph(enemy);
  enemies.push(enemy);
  if(type === 'spider'){
    if(enemy.useDarkSpiderModel) attachDarkSpiderModel(enemy);
    else attachSpiderModel(enemy);
  } else if(type === 'hunter') requestEnemyVisualModel('skullHunter');
  else if(type === 'beast') requestEnemyVisualModel('paladin');
  else if(type === 'goblin') requestEnemyVisualModel('goblin');
  return enemy;
}
function spawnBoss(name,x,z,floorY=0,rotationY=0){
  if(!scene) return;
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({color:0x3a2e22,roughness:0.98,metalness:0.05});
  const body = new THREE.Mesh(new THREE.SphereGeometry(5,18,18),mat);
  body.position.y = 6.5; body.scale.set(1,1.15,2.2); body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(2.7,16,16),mat);
  head.position.set(0,11,5.5); head.castShadow = true; g.add(head);
  const eyeMat = new THREE.MeshBasicMaterial({color:0xdd2222});
  for(let i=-1;i<=1;i+=2){
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.5,12,12),eyeMat);
    e.position.set(i*1.2,11.8,7.4); g.add(e);
  }
  const hornMat = new THREE.MeshStandardMaterial({color:0x1e1810,roughness:0.8,metalness:0.2});
  for(let i=-1;i<=1;i+=2){
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.85,7,12),hornMat);
    h.position.set(i*1.5,14.5,5.5); h.rotation.z = i*0.65; h.castShadow = true; g.add(h);
  }
  /* === СОЧЛЕНЁННЫЕ ЛАПЫ БОССА (4 лапы) === */
  const legMat = new THREE.MeshStandardMaterial({color:0x2e2210,roughness:0.95});
  const legs = [];
  for(let i=0;i<4;i++){
    for(let s=-1;s<=1;s+=2){
      const hip = new THREE.Group();
      hip.position.set(s*3.2, 6.0, -1.8+i*2.2);

      const upperLegGeo = new THREE.CylinderGeometry(1.15,1.05,3.5,12);
      const upperLeg = new THREE.Mesh(upperLegGeo, legMat);
      upperLeg.position.y = -1.75;
      upperLeg.rotation.z = s * 0.2;
      upperLeg.castShadow = true;
      hip.add(upperLeg);

      const knee = new THREE.Group();
      knee.position.y = -3.5;
      const lowerLegGeo = new THREE.CylinderGeometry(1.05,0.9,4.5,12);
      const lowerLeg = new THREE.Mesh(lowerLegGeo, legMat);
      lowerLeg.position.y = -2.25;
      lowerLeg.castShadow = true;
      knee.add(lowerLeg);

      upperLeg.add(knee);
      g.add(hip);
      legs.push({hip, knee, side: s, isFront: i < 2});
    }
  }
  const hpBar = addHPBar(g,6.5);
  g.position.set(x,floorY,z);
  g.rotation.y=rotationY;
  scene.add(g);
  const ngMult = 1 + player.ngPlus * 0.5;
  const bossEnemy={
    mesh:g,type:'boss',name,hp:Math.floor(500*ngMult),maxHp:Math.floor(500*ngMult),speed:0.05,
    attackRange:6,cooldown:2.8,lastAttack:0,detected:false,
    detectionRange:18,radius:4,echoes:Math.floor(800*(1+player.ngPlus*0.7)),hpBar,
    state:'idle',stateTime:0,stunned:0,damage:Math.floor(45*ngMult),
    phase2:false,material:mat,homeX:x,homeY:floorY,homeZ:z,floorY,
    attackWindup:0.55, lastAttackStartTime:0, canParry: false,attackHalfAngle:Math.PI/3,attackTelegraph:null,
    phase: 1, phase2Unlocked: false, burning:0,spawnRotationY:rotationY,
    legs: legs,
    animPhase: Math.random() * Math.PI * 2
  };
  bossEnemy.visualModelKey = name==='CLERIC BEAST' ? 'paladin'
    : name==='BLOOD-STARVED BEAST' ? 'paladin'
    : name==='SHADOW OF YHARNAM' ? 'skullHunter'
    : name==='MOON PRESENCE' ? 'moonPresence' : '';
  createEnemyAttackTelegraph(bossEnemy);
  enemies.push(bossEnemy);
  if(bossEnemy.visualModelKey==='skullHunter') requestEnemyVisualModel('skullHunter');
  else if(bossEnemy.visualModelKey) requestEnemyVisualModel(bossEnemy.visualModelKey);
}
function spawnChest(x,z,floorY=0){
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
  g.userData = {opened:false, loot:loots[Math.floor(Math.random()*loots.length)]};
  scene.add(g);
  chests.push({mesh:g,...g.userData});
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

function setupMenuScene(){
  if(!scene) return;
  clearWorld();
  gameMode = GameMode.MENU;
  currentFloorIndex=0;
  currentSkyColor = BASE_SKY_MENU;
  currentFogDensity = 0.02;
  scene.background = new THREE.Color(currentSkyColor).multiplyScalar(skyBrightness);
  scene.fog = new THREE.FogExp2(currentSkyColor, currentFogDensity);
  scene.fog.color.copy(scene.background);
  createCobblestoneFloor(30, -15, -15);

  const wallPositions = [
    [-8, -6], [8, -6], [-8, 6], [8, 6],
    [-12, 0], [12, 0], [0, -10], [0, 10]
  ];
  wallPositions.forEach(([x, z]) => {
    createGothicWall(x, 2.0, z, 3.0, 4, 3.0, true);
  });

  if(hunter){
    hunter.position.set(0, 0, 0);
    hunter.rotation.y = Math.PI;
    hunter.rotation.x = 0;
  }
  camera.position.set(0, 7.2, 12.6);
  camera.lookAt(0, 4.6, 0);

  const menuLight = new THREE.PointLight(0xdd7733, 2.2, 22, 2);
  menuLight.position.set(3, 4, 3);
  scene.add(menuLight);
  envObjects.push({mesh:menuLight});
  const menuLight2 = new THREE.PointLight(0x4455aa, 1.5, 22, 2);
  menuLight2.position.set(-3, 4, -3);
  scene.add(menuLight2);
  envObjects.push({mesh:menuLight2});

  spawnDustMotes(30);
  menuOrbitTime = 0;
  applyBrightness();
}

function buildGothicRoomArchitecture(floorRooms,locationIndex,stairSpecs,elevatorX,elevatorZ){
  const rooms=floorRooms.flat().filter(room=>{
    if(locationIndex===0&&room.floorIndex===0&&room.roomIndex===0)return false;
    const cx=room.roomX+ROOM_WORLD_SIZE/2,cz=room.roomZ+ROOM_WORLD_SIZE/2;
    const overlaps=(x,z)=>Math.abs(cx-x)<ROOM_WORLD_SIZE*0.48&&Math.abs(cz-z)<ROOM_WORLD_SIZE*0.48;
    return !stairSpecs.some(spec=>overlaps(spec.x,spec.z))&&!overlaps(elevatorX,elevatorZ);
  });
  if(!rooms.length)return;
  const group=new THREE.Group(),palette=getLocationVisualPalette(locationIndex),dummy=new THREE.Object3D();
  const spring=9.2,archHeight=4.4,width=ROOM_WORLD_SIZE-cellSize*1.5;
  const archCurve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(-width/2,0,0),new THREE.Vector3(-width*0.46,archHeight*0.58,0),
    new THREE.Vector3(-width*0.25,archHeight*0.91,0),new THREE.Vector3(0,archHeight,0),
    new THREE.Vector3(width*0.25,archHeight*0.91,0),new THREE.Vector3(width*0.46,archHeight*0.58,0),
    new THREE.Vector3(width/2,0,0)
  ]);
  const archGeometry=new THREE.TubeGeometry(archCurve,32,0.22,7,false);
  const archMaterial=new THREE.MeshStandardMaterial({color:palette.ceiling,roughness:0.96,metalness:0.01});
  const arches=new THREE.InstancedMesh(archGeometry,archMaterial,rooms.length*2);
  let archIndex=0;
  rooms.forEach(room=>{
    for(let axis=0;axis<2;axis++){
      dummy.position.set(room.roomX+ROOM_WORLD_SIZE/2,room.floorY+spring,room.roomZ+ROOM_WORLD_SIZE/2);
      dummy.rotation.set(0,axis*Math.PI/2,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
      arches.setMatrixAt(archIndex++,dummy.matrix);
    }
  });
  arches.instanceMatrix.needsUpdate=true;arches.castShadow=true;arches.receiveShadow=true;arches.frustumCulled=false;group.add(arches);

  const columnHeight=spring-0.12;
  const columnGeometry=new THREE.CylinderGeometry(0.36,0.58,columnHeight,10,1);
  const columnMaterial=new THREE.MeshStandardMaterial({color:palette.wall,roughness:0.95,metalness:0.01});
  const columns=new THREE.InstancedMesh(columnGeometry,columnMaterial,rooms.length*4);
  let columnIndex=0;
  rooms.forEach(room=>{
    const inset=cellSize*0.52;
    for(const dx of [inset,ROOM_WORLD_SIZE-inset])for(const dz of [inset,ROOM_WORLD_SIZE-inset]){
      dummy.position.set(room.roomX+dx,room.floorY+columnHeight/2,room.roomZ+dz);
      dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
      columns.setMatrixAt(columnIndex++,dummy.matrix);
    }
  });
  columns.instanceMatrix.needsUpdate=true;columns.castShadow=true;columns.receiveShadow=true;columns.frustumCulled=false;group.add(columns);
  scene.add(group);envObjects.push({mesh:group});
}

function disposeMergedSurfaceSources(sources,targetMaterial){
  const disposedGeometries=new Set(),disposedMaterials=new Set();
  sources.forEach(source=>{
    if(source.parent)source.parent.remove(source);
    if(source.geometry&&!disposedGeometries.has(source.geometry)){disposedGeometries.add(source.geometry);source.geometry.dispose();}
    const materials=Array.isArray(source.material)?source.material:[source.material];
    materials.forEach(material=>{
      if(material&&material!==targetMaterial&&!disposedMaterials.has(material)){disposedMaterials.add(material);material.dispose();}
    });
  });
}

function mergeStaticSurfaceMeshes(sources,material,type,baseY=0,projectFloorUv=true){
  const outputs=[],maxVertices=60000;
  let positions=[],normals=[],uvs=[],indices=[],vertexCount=0;
  const flush=()=>{
    if(!vertexCount)return;
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(new THREE.Uint16BufferAttribute(new Uint16Array(indices),1));geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const mesh=new THREE.Mesh(geometry,material);mesh.position.y=baseY;outputs.push(mesh);
    positions=[];normals=[];uvs=[];indices=[];vertexCount=0;
  };
  sources.forEach(source=>{
    const sourceGeometry=source.geometry,position=sourceGeometry&&sourceGeometry.attributes.position;
    if(!position)return;
    if(vertexCount+position.count>maxVertices)flush();
    source.updateMatrix();
    const matrix=source.matrix,normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix);
    const normal=sourceGeometry.attributes.normal,uv=sourceGeometry.attributes.uv,index=sourceGeometry.index,base=vertexCount;
    const point=new THREE.Vector3(),normalVector=new THREE.Vector3();
    for(let i=0;i<position.count;i++){
      point.set(position.getX(i),position.getY(i),position.getZ(i)).applyMatrix4(matrix);
      positions.push(point.x,type==='floor'?point.y-baseY:point.y,point.z);
      if(normal){normalVector.set(normal.getX(i),normal.getY(i),normal.getZ(i)).applyMatrix3(normalMatrix).normalize();normals.push(normalVector.x,normalVector.y,normalVector.z);}
      else normals.push(0,type==='floor'?1:0,0);
      if(type==='floor'&&projectFloorUv)uvs.push(point.x/4.5,point.z/4.5);
      else uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
    }
    if(index){for(let i=0;i<index.count;i++)indices.push(base+index.getX(i));}
    else for(let i=0;i<position.count;i++)indices.push(base+i);
    vertexCount+=position.count;
  });
  flush();
  return outputs;
}

function getSurfaceBounds(sources){
  const bounds={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};
  sources.forEach(mesh=>{
    const b=mesh.userData&&mesh.userData.bounds;
    if(b){bounds.minX=Math.min(bounds.minX,b.minX);bounds.maxX=Math.max(bounds.maxX,b.maxX);bounds.minZ=Math.min(bounds.minZ,b.minZ);bounds.maxZ=Math.max(bounds.maxZ,b.maxZ);}
    else if(mesh.userData){bounds.minX=Math.min(bounds.minX,mesh.userData.minX??mesh.position.x);bounds.maxX=Math.max(bounds.maxX,mesh.userData.maxX??mesh.position.x);bounds.minZ=Math.min(bounds.minZ,mesh.userData.minZ??mesh.position.z);bounds.maxZ=Math.max(bounds.maxZ,mesh.userData.maxZ??mesh.position.z);}
  });
  return bounds;
}

function isCathedralStartingRoomWall(mesh){
  const d=mesh&&mesh.userData;
  return !!(d&&d.isRoomBatch&&Math.abs(d.minX-stageBounds.minX)<0.01&&Math.abs(d.minZ-stageBounds.minZ)<0.01&&Math.abs(d.floorY-FLOOR_LEVELS[0])<0.01);
}

function mergeStageTwoRoomSurfaceMeshes(){
  const materials=getCathedralPbrMaterials();
  const preservedFloors=floorMeshes.filter(mesh=>mesh.userData&&mesh.userData.preserveCathedralEntry);
  const sourceFloors=floorMeshes.filter(mesh=>!preservedFloors.includes(mesh));
  const floorGroups=new Map();
  sourceFloors.forEach(mesh=>{
    const isCeiling=!!mesh.userData?.isCeiling,y=mesh.userData?.surfaceY??mesh.position.y,key=`${isCeiling?'c':'f'}:${Number(y).toFixed(3)}`;
    if(!floorGroups.has(key))floorGroups.set(key,{sources:[],isCeiling,y:Number(y)});
    floorGroups.get(key).sources.push(mesh);
  });
  const mergedFloors=[];
  floorGroups.forEach(group=>{
    const bounds=getSurfaceBounds(group.sources);
    const surfaceRegions=group.sources.map(source=>source.userData&&source.userData.bounds).filter(Boolean);
    mergeStaticSurfaceMeshes(group.sources,materials.floor,'floor',group.y).forEach(mesh=>{
      mesh.castShadow=false;mesh.receiveShadow=!group.isCeiling;
      mesh.userData={isCathedralPbr:true,isCeiling:group.isCeiling,surfaceY:group.y,bounds,surfaceRegions};
      scene.add(mesh);mergedFloors.push(mesh);
    });
    disposeMergedSurfaceSources(group.sources,materials.floor);
  });
  floorMeshes=preservedFloors.concat(mergedFloors);

  const startWalls=wallMeshes.filter(isCathedralStartingRoomWall);
  const sourceWalls=wallMeshes.filter(mesh=>mesh.userData?.isRoomBatch&&!isCathedralStartingRoomWall(mesh));
  const unbatchedWalls=wallMeshes.filter(mesh=>!mesh.userData?.isRoomBatch);
  const wallGroups=new Map();
  sourceWalls.forEach(mesh=>{
    const y=Number(mesh.userData.floorY)||0,key=y.toFixed(3);
    if(!wallGroups.has(key))wallGroups.set(key,{sources:[],floorY:y});
    wallGroups.get(key).sources.push(mesh);
  });
  const mergedWalls=[];
  wallGroups.forEach(group=>{
    const bounds=getSurfaceBounds(group.sources),colliders=group.sources.flatMap(mesh=>mesh.userData.colliders||[]);
    mergeStaticSurfaceMeshes(group.sources,materials.wall,'wall').forEach(mesh=>{
      mesh.castShadow=false;mesh.receiveShadow=false;
      mesh.userData={isRoomBatch:true,isStage2MergedSurface:true,colliders,targetOpacity:1,
        cx:(bounds.minX+bounds.maxX)/2,cy:group.floorY+5.25,cz:(bounds.minZ+bounds.maxZ)/2,
        minX:bounds.minX,maxX:bounds.maxX,minZ:bounds.minZ,maxZ:bounds.maxZ,
        w:bounds.maxX-bounds.minX,h:10.5,d:bounds.maxZ-bounds.minZ,floorY:group.floorY};
      scene.add(mesh);mergedWalls.push(mesh);
    });
    disposeMergedSurfaceSources(group.sources,materials.wall);
  });
  wallMeshes=unbatchedWalls.concat(startWalls,mergedWalls);
}

function mergeCathedralRouteSurfaces(root){
  if(!root||currentLocation!==1)return;
  const materials=getCathedralPbrMaterials();
  [[materials.wall,'wall'],[materials.floor,'floor']].forEach(([material,type])=>{
    const sources=root.children.filter(child=>child.isMesh&&child.material===material);
    if(!sources.length)return;
    mergeStaticSurfaceMeshes(sources,material,type,0,type!=='floor').forEach(mesh=>{
      mesh.castShadow=false;mesh.receiveShadow=type==='floor';
      mesh.userData={isCathedralPbr:true,isCathedralRouteSurface:true,isCeiling:false,surfaceY:0};root.add(mesh);
    });
    disposeMergedSurfaceSources(sources,material);
  });
}

function applyUnifiedCathedralSurfaces(){
  if(currentLocation===1){
    mergeStageTwoRoomSurfaceMeshes();
    const materials=getCathedralPbrMaterials();
    floorMeshes.forEach(mesh=>{
      if(mesh.userData?.preserveCathedralEntry)return;
      mesh.material=materials.floor;mesh.castShadow=false;mesh.receiveShadow=!mesh.userData?.isCeiling;
    });
    wallMeshes.forEach(mesh=>{
      if(isCathedralStartingRoomWall(mesh))return;
      mesh.material=materials.wall;mesh.castShadow=false;mesh.receiveShadow=false;
    });
    return;
  }
  const yharnamSurfacePass=currentLocation===0;
  const t=yharnamSurfacePass?null:createSurfaceTextures();
  const chapelMaps=yharnamSurfacePass?getChapelTextureAssets():null;
  const apply=(mesh,type)=>{
    if(!mesh||!mesh.material)return;
    const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    materials.forEach(material=>{
      if(!material||((material.name||'').toLowerCase().includes('glass')))return;
      material.color.setHex(0xffffff);
      if(yharnamSurfacePass){
        material.map=type==='floor'?chapelMaps.floor:chapelMaps.wall;
        material.normalMap=null;material.bumpMap=null;material.roughnessMap=null;material.metalnessMap=null;
        material.roughness=0.94;material.metalness=0;
      }else{
        material.map=type==='floor'?t.floor:t.wall;
        material.normalMap=type==='floor'?t.floorNormal:t.wallNormal;
        material.roughnessMap=type==='floor'?t.floorRoughness:t.wallRoughness;
        material.normalScale=new THREE.Vector2(.62,.62);material.roughness=.92;material.metalness=.02;
      }
      material.needsUpdate=true;
    });
  };
  floorMeshes.forEach(mesh=>{
    apply(mesh,'floor');
    if(yharnamSurfacePass){
      const positions=mesh.geometry&&mesh.geometry.attributes.position,uv=mesh.geometry&&mesh.geometry.attributes.uv;
      if(positions&&uv){
        for(let i=0;i<positions.count;i++){
          const worldX=mesh.position.x+positions.getX(i),worldZ=mesh.position.z-positions.getY(i);
          uv.setXY(i,(worldX-stageBounds.minX)/ROOM_WORLD_SIZE,(stageBounds.minZ+ROOM_WORLD_SIZE-worldZ)/ROOM_WORLD_SIZE);
        }
        uv.needsUpdate=true;
      }
      mesh.castShadow=false;mesh.receiveShadow=false;
    }
  });
  wallMeshes.forEach(mesh=>{
    apply(mesh,'wall');
    if(yharnamSurfacePass){
      const isStartingChapelWall=mesh.userData&&mesh.userData.isRoomBatch
        &&Math.abs(mesh.userData.minX-stageBounds.minX)<0.01
        &&Math.abs(mesh.userData.minZ-stageBounds.minZ)<0.01
        &&Math.abs(mesh.userData.floorY-FLOOR_LEVELS[0])<0.01;
      if(!isStartingChapelWall){mesh.castShadow=false;mesh.receiveShadow=false;}
    }
  });
}

let cathedralSliceLoadToken=0;
function loadCathedralHallSlice(x,y,z,locationIndex,scale=1){
  if(!THREE.GLTFLoader||!scene)return;
  const token=++cathedralSliceLoadToken;
  new THREE.GLTFLoader().load('./assets/levelgen/cathedral_ground_slice.glb',gltf=>{
    if(token!==cathedralSliceLoadToken||currentLocation!==locationIndex||!scene)return;
    const root=gltf.scene;
    root.userData.generatedAsset='cathedral_ground_slice.glb';
    root.position.set(x,y,z);root.scale.setScalar(scale);
    const cathedralTextures=createSurfaceTextures();
    cathedralTextures.wall.encoding=THREE.LinearEncoding;cathedralTextures.floor.encoding=THREE.LinearEncoding;
    root.traverse(object=>{
      if(!object.isMesh)return;
      object.castShadow=false;object.receiveShadow=true;
      const materials=Array.isArray(object.material)?object.material:[object.material];
      materials.forEach(material=>{
        const name=(material.name||'').toLowerCase();
        if(material.color){
          if(name.includes('glass'))material.color.setHex(0x0d2947);
          else if(locationIndex===2&&name.includes('wood'))material.color.setHex(0x68452b);
          else if(locationIndex===2&&name.includes('pine'))material.color.setHex(0x234735);
          else if(locationIndex===2&&name.includes('fire'))material.color.setHex(0xff6b20);
          else if(locationIndex===2&&name.includes('abyss'))material.color.setHex(0x05090e);
          else if(locationIndex===2&&name.includes('ruin'))material.color.setHex(0x555b62);
          else if(locationIndex===2&&name.includes('rock'))material.color.setHex(0x1c2931);
          else if(name.includes('limestone')||name.includes('trim'))material.color.setHex(0x4a5055);
          else if(name.includes('brass')||name.includes('metal'))material.color.setHex(0x6a4420);
          else material.color.setHex(0x1b242b);
        }
        if(locationIndex!==2&&!name.includes('glass')){
          material.map=name.includes('floor')?cathedralTextures.floor:cathedralTextures.wall;
          material.normalMap=name.includes('floor')?cathedralTextures.floorNormal:cathedralTextures.wallNormal;
          material.roughnessMap=name.includes('floor')?cathedralTextures.floorRoughness:cathedralTextures.wallRoughness;
          material.needsUpdate=true;
        }
        if(material.emissive){material.emissive.setHex(name.includes('fire')?0xff3a0a:(name.includes('glass')?0x06172b:0x000000));material.emissiveIntensity=name.includes('fire')?1.8:(name.includes('glass')?0.14:0);}
        if(name.includes('glass')){material.transparent=true;material.opacity=0.44;material.depthWrite=false;}
        if(material.roughness!==undefined)material.roughness=0.92;
      });
    });
    scene.add(root);envObjects.push({mesh:root});
    if(locationIndex===2){
      const moon=new THREE.DirectionalLight(0x83a9c8,0.38);moon.position.set(x-20,32,z+28);moon.target.position.set(x,0,z-16);scene.add(moon,moon.target);envObjects.push({mesh:moon});
      const camp=new THREE.PointLight(0xff7130,1.45,24,2);camp.position.set(x,2.5,z-16);registerGraphicsPointLight(camp);scene.add(camp);envObjects.push({mesh:camp});
    }
  },undefined,error=>console.warn('[BB] Cathedral slice GLB unavailable; existing procedural visuals remain active.',error));
}
function loadCathedralGroundSlice(entranceRoom){
  if(!entranceRoom||entranceRoom.floorIndex!==0)return;
  loadCathedralHallSlice(entranceRoom.roomX+ROOM_WORLD_SIZE/2,entranceRoom.floorY,entranceRoom.roomZ+ROOM_WORLD_SIZE/2,1,1);
}

let generatedDungeonLoadToken=0;
const CANONICAL_DUNGEON_LAYOUT=window.BB_GENERATED_DUNGEON_LAYOUT||null;
let alternateDungeonLayoutPromise=null;
window.BB_CANONICAL_DUNGEON_LAYOUT=CANONICAL_DUNGEON_LAYOUT;
window.BB_ACTIVE_DUNGEON_PRESET=0;
window.restoreCanonicalDungeonPreset=()=>{
  window.BB_GENERATED_DUNGEON_LAYOUT=CANONICAL_DUNGEON_LAYOUT;
  window.BB_ACTIVE_DUNGEON_PRESET=0;
};
window.startDungeonDevPreset=async presetId=>{
  if(window.devSandboxToolsEnabled!==true)throw new Error('Игровые пресеты доступны только после входа в dev-инструменты.');
  const id=Number(presetId);
  if(id!==1&&id!==2)throw new Error('Игровые карты подключены только для пресетов 1 и 2.');
  let layout=CANONICAL_DUNGEON_LAYOUT;
  if(id===2){
    if(!alternateDungeonLayoutPromise)alternateDungeonLayoutPromise=fetch('./assets/levelgen/dungeon-layout-preset2.json',{cache:'no-cache'}).then(response=>{
      if(!response.ok)throw new Error(`HTTP ${response.status} при загрузке Preset 2.`);return response.json();
    }).catch(error=>{alternateDungeonLayoutPromise=null;throw error;});
    layout=await alternateDungeonLayoutPromise;
  }
  const world=layout&&layout.world;
  if(!layout||layout.schema!=='bb-dungeon-layout/1'||!world||world.origin_x!==-135||world.origin_z!==-54||world.cell_size!==6||world.width_cells!==45||world.depth_cells!==18||world.floor_levels?.[0]!==0||world.floor_levels?.[1]!==17||layout.layers?.length!==2||layout.rooms?.length!==2||layout.staircases?.length!==3||!layout.lift||layout.shortcuts?.length!==2){
    throw new Error(`Preset ${id} не соответствует координатному контракту Паучьего замка.`);
  }
  const previousLayout=window.BB_GENERATED_DUNGEON_LAYOUT,previousPreset=window.BB_ACTIVE_DUNGEON_PRESET,previousDevState=window.devSandboxActive;
  window.BB_GENERATED_DUNGEON_LAYOUT=layout;window.BB_ACTIVE_DUNGEON_PRESET=id;window.devSandboxActive=true;
  try{
    if(loadLocation(3,{devDungeonPreset:true})!==true)throw new Error(`Не удалось загрузить Preset ${id}.`);
    return true;
  }catch(error){
    window.BB_GENERATED_DUNGEON_LAYOUT=previousLayout;window.BB_ACTIVE_DUNGEON_PRESET=previousPreset;window.devSandboxActive=previousDevState;throw error;
  }
};
function loadGeneratedDungeonArt(){
  if(!THREE.GLTFLoader||!window.BB_GENERATED_DUNGEON_LAYOUT) return;
  const loadToken=generatedDungeonLoadToken;
  const loader=new THREE.GLTFLoader();
  loader.load('./assets/levelgen/bb_gothic_dungeon.glb',gltf=>{
    if(loadToken!==generatedDungeonLoadToken||currentLocation!==3||!scene) return;
    const layout=window.BB_GENERATED_DUNGEON_LAYOUT;
    const legacyBatches=wallMeshes.filter(mesh=>mesh&&mesh.userData&&mesh.userData.isRoomBatch);
    const legacyColliders=new Set(legacyBatches.flatMap(mesh=>mesh.userData.colliders||[]));
    const shared=collectSharedWorldResources(),disposed={geometries:new Set(),materials:new Set()};
    legacyBatches.forEach(mesh=>{
      scene.remove(mesh);disposeWorldObjectResources(mesh,shared,disposed);
    });
    wallMeshes=wallMeshes.filter(mesh=>!legacyBatches.includes(mesh));
    floorMeshes.forEach(mesh=>{
      scene.remove(mesh);disposeWorldObjectResources(mesh,shared,disposed);
    });
    floorMeshes=[];
    wallColliders=wallColliders.filter(box=>!legacyColliders.has(box));
    wallColliders.push(...getGeneratedDungeonWallColliders(layout));
    const root=gltf.scene;
    root.rotation.x=Math.PI/2; // Restore game Y-up after Blender's GLTF axis conversion.
    root.traverse(object=>{
      if(object.name&&object.name.indexOf('Locked_Shortcut_Gates')>=0){object.visible=false;return;}
      if(object.isMesh){object.castShadow=graphicsQuality==='ultra';object.receiveShadow=true;}
    });
    scene.add(root);envObjects.push({mesh:root});
    new THREE.TextureLoader().load('./assets/levelgen/textures/stone_ao.png',aoMap=>{
      if(loadToken!==generatedDungeonLoadToken||currentLocation!==3) return;
      aoMap.flipY=false;aoMap.encoding=THREE.LinearEncoding;
      root.traverse(object=>{
        if(!object.isMesh||!object.geometry.attributes.uv) return;
        object.geometry.setAttribute('uv2',object.geometry.attributes.uv);
        const materials=Array.isArray(object.material)?object.material:[object.material];
        materials.forEach(material=>{material.aoMap=aoMap;material.aoMapIntensity=0.72;material.needsUpdate=true;});
      });
    });
    rebuildWallCollisionGrid();
  },undefined,error=>console.warn('[BB] Gothic dungeon GLB load failed; keeping the procedural fallback.',error));
}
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
