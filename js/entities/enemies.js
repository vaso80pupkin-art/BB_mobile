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
  const difficultyConfig = getDifficultyConfig();
  const difficultyMult = difficultyConfig.enemyMultiplier;
  hp = maxHp = Math.floor(hp * ngMult * difficultyMult);
  damage = Math.floor(damage * ngMult * difficultyMult);
  detectionRange *= difficultyConfig.detectionMultiplier;
  echoes = Math.floor(echoes * (1 + player.ngPlus * 0.7));

  const hpBar = addHPBar(g,type==='beast'?2.4:(type==='spider'?2.25:(type==='goblin'?2.2:1.5)));
  g.position.set(x,floorY,z);
  g.rotation.y=rotationY;
  scene.add(g);
  const enemy = {
    mesh:g,type,hp,maxHp,speed,attackRange,cooldown,lastAttack:0,detected:false,
    detectionRange,detectionHalfAngle:difficultyConfig.detectionAngle*Math.PI/360,omnidirectionalDetection:difficultyConfig.omnidirectionalDetection,radius,echoes,hpBar,state:'idle',stateTime:0,stunned:0,damage,
    homeX:x,homeY:floorY,homeZ:z,floorY,spawnRotationY:rotationY, attackWindup:0.4, lastAttackStartTime:0, canParry: true, burning:0,
    attackHalfAngle:Math.PI/3,attackTelegraph:null,
    legs: legs,modelAwakened:false,modelHasStoodOnce:false,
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
  const difficultyConfig = getDifficultyConfig();
  const difficultyMult = difficultyConfig.bossMultiplier;
  const bossEnemy={
    mesh:g,type:'boss',name,hp:Math.floor(500*ngMult*difficultyMult),maxHp:Math.floor(500*ngMult*difficultyMult),speed:0.05,
    attackRange:6,cooldown:2.8,lastAttack:0,detected:false,
    detectionRange:18*difficultyConfig.detectionMultiplier,detectionHalfAngle:difficultyConfig.detectionAngle*Math.PI/360,omnidirectionalDetection:difficultyConfig.omnidirectionalDetection,radius:4,echoes:Math.floor(800*(1+player.ngPlus*0.7)),hpBar,
    state:'idle',stateTime:0,stunned:0,damage:Math.floor(45*ngMult*difficultyMult),
    phase2:false,material:mat,homeX:x,homeY:floorY,homeZ:z,floorY,
    attackWindup:0.55, lastAttackStartTime:0, canParry: false,attackHalfAngle:Math.PI/3,attackTelegraph:null,
    phase: 1, phase2Unlocked: false, burning:0,spawnRotationY:rotationY,
    legs: legs,modelAwakened:false,modelHasStoodOnce:false,
    animPhase: Math.random() * Math.PI * 2
  };
  bossEnemy.visualModelKey = name==='ПАУЧЬЯ МАТРИАРХА' ? 'spiderBoss'
    : name==='CLERIC BEAST' ? 'paladin'
    : name==='BLOOD-STARVED BEAST' ? 'paladin'
    : name==='SHADOW OF YHARNAM' ? 'skullHunter'
    : name==='MOON PRESENCE' ? 'moonPresence' : '';
  createEnemyAttackTelegraph(bossEnemy);
  enemies.push(bossEnemy);
  if(bossEnemy.visualModelKey==='spiderBoss') requestEnemyVisualModel('spiderBoss');
  else if(bossEnemy.visualModelKey==='skullHunter') requestEnemyVisualModel('skullHunter');
  else if(bossEnemy.visualModelKey) requestEnemyVisualModel(bossEnemy.visualModelKey);
}
