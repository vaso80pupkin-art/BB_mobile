let darkSpiderModelBundle = null;
let darkSpiderModelLoadStarted = false;

function fitVisualModel(source, targetHeight, maxFootprint, cloneSkinned=false, cloneMaterials=false, skinnedBounds=false){
  if(!source) return null;
  const clone = cloneSkinned && THREE.SkeletonUtils && THREE.SkeletonUtils.clone
    ? THREE.SkeletonUtils.clone(source)
    : source.clone(true);
  clone.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  if(skinnedBounds){
    const vertex = new THREE.Vector3();
    clone.traverse(node=>{
      if(!node.isMesh || !node.geometry) return;
      if(node.isSkinnedMesh && typeof node.boneTransform === 'function'){
        const positions = node.geometry.attributes.position;
        for(let i=0;i<positions.count;i++){
          vertex.fromBufferAttribute(positions,i);
          node.boneTransform(i,vertex);
          vertex.applyMatrix4(node.matrixWorld);
          bounds.expandByPoint(vertex);
        }
      }else bounds.expandByObject(node);
    });
  }else bounds.setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bounds.getSize(size);
  bounds.getCenter(center);
  const byHeight = targetHeight / Math.max(size.y, 0.001);
  const byFootprint = maxFootprint > 0
    ? maxFootprint / Math.max(size.x, size.z, 0.001)
    : Infinity;
  const scale = Math.min(byHeight, byFootprint);
  clone.scale.setScalar(scale);
  clone.position.set(-center.x*scale, -bounds.min.y*scale, -center.z*scale);
  if(cloneMaterials) clone.traverse(node=>{
    if(node.isMesh && node.material){
      node.material = Array.isArray(node.material) ? node.material.map(material=>material.clone()) : node.material.clone();
    }
  });
  clone.traverse(node=>{
    if(node.isMesh){ node.castShadow = true; node.receiveShadow = true; }
  });
  clone.userData.visualHeight = size.y*scale;
  clone.updateMatrixWorld(true);
  return clone;
}

function updateHunterAxes(){
  // Оси качания в системе координат самой модели (с учётом её поворота)
  const up = new THREE.Vector3(0,1,0);
  const yaw = hunterModelYaw || 0;
  hunterSwingAxis = new THREE.Vector3(-1,0,0).applyAxisAngle(up,-yaw); // + угол = конечность идёт вперёд
  hunterFwdAxis   = new THREE.Vector3(0,0,1).applyAxisAngle(up,-yaw);
}

function rotateHunterModel(){
  hunterModelYaw = (((hunterModelYaw || 0) + Math.PI/2) % (Math.PI*2));
  try{ localStorage.setItem('bb_hunter_yaw', String(hunterModelYaw)); }catch(e){}
  if(hunterYawGroup) hunterYawGroup.rotation.y = hunterModelYaw;
  updateHunterAxes();
}

window.addEventListener('keydown',event=>{
  if(!event.repeat && event.key && event.key.toLowerCase()==='t'){
    modelFlip=!modelFlip;
    hunterModelYaw=hunterRig?Math.PI/2+(modelFlip?Math.PI:0):(modelFlip?Math.PI:0);
    try{ localStorage.setItem('bb_hunter_yaw',String(hunterModelYaw)); }catch(e){}
    if(hunterYawGroup) hunterYawGroup.rotation.y=hunterModelYaw;
    updateHunterAxes();
  }
});

function setupHunterClips(){
  const clips = hunterModelClips || [];
  const find = re => clips.find(c => re.test(c.name)) || null;
  hunterClipMap = {
    idle: find(/idle|stand|breath|wait/i),
    walk: find(/walk/i),
    run: find(/run|sprint|jog/i),
    dodge: find(/dodge|roll|evade|step|jump/i),
    attacks: clips.filter(c => /attack|slash|swing|strike|chop|hit|combat|saw/i.test(c.name))
  };
  if(!hunterClipMap.idle) hunterClipMap.idle = clips.find(c => c !== hunterClipMap.walk && c !== hunterClipMap.run) || clips[0] || null;
}

function playHunterClip(clip, once=false, timeScale=1, fade=0.15){
  if(!clip || !hunterMixer) return;
  const next = hunterMixer.clipAction(clip);
  const prev = hunterCurrentAction;
  if(prev === next && !once){ next.timeScale = timeScale; return; }
  next.reset();
  next.enabled = true;
  next.timeScale = timeScale;
  next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
  next.clampWhenFinished = once;
  next.play();
  if(prev && prev !== next) prev.crossFadeTo(next, fade, false);
  hunterCurrentAction = next;
}

let hunterRig = null;
let hunterRigActionState = null;
function startHunterRigAction(action,duration){
  if(!hunterRig || (action!=='shoot' && action!=='heal')) return;
  const actionDuration=Number.isFinite(duration)&&duration>0?duration:(action==='shoot'?0.3:0.6);
  hunterRigActionState={action,elapsed:0,duration:actionDuration};
}
function updateHunterRig(dt,speed=0){
  if(!hunterRig) return;
  const step=Number.isFinite(dt)?Math.max(0,dt):0;
  let action='idle',t=0;
  if(player.isDodging){
    hunterRigActionState=null;
    action='dodge';
    t=Math.min(1,Math.max(0,player.dodgeTime/0.2));
  }else if(player.isAttacking){
    hunterRigActionState=null;
    action='attack';
    t=Math.min(1,Math.max(0,player.attackTime/0.34));
  }else if(hunterRigActionState){
    const state=hunterRigActionState;
    state.elapsed=Math.min(state.duration,state.elapsed+step);
    action=state.action;
    t=state.duration?state.elapsed/state.duration:1;
    if(state.elapsed>=state.duration) hunterRigActionState=null;
  }
  hunterRig.update(step,{speed:Number.isFinite(speed)?Math.max(0,speed):0,action,t});
}

function mountHunterModel(){
  if(!hunter || !hunterModelSource || hunterVisual) return;
  // cloneSkinned=true: корректно клонирует модели со скелетом
  const modelRoot = new THREE.Group();
  modelRoot.name = 'hunter-model-root';
  let model = null;
  if(hunterRig){
    modelRoot.scale.setScalar(2);
    modelRoot.add(hunterRig.root);
    hunterRig.root.updateMatrixWorld(true);
    const rigBounds=new THREE.Box3().setFromObject(hunterRig.parts[0]);
    const rigCenter=rigBounds.getCenter(new THREE.Vector3());
    hunterRig.root.position.x-=rigCenter.x;
    hunterRig.root.position.z-=rigCenter.z;
    model = modelRoot;
  }else{
    model = fitVisualModel(hunterModelSource, 10.5, 5.8, true);
    if(!model) return;
    modelRoot.add(model);
  }
  const height = hunterRig ? hunterRig.height : (model.userData.visualHeight || 10.5);

  // Автоподбор поворота, если игрок ещё не выбирал его вручную:
  // у человека в обычной позе ширина (плечи) больше глубины. Если модель вытянута по Z — она смотрит вбок.
  if(hunterModelYaw === null){
    if(hunterRig){
      // В rig локальный перед модели направлен по -X, поэтому +90° совмещает его с +Z игры.
      hunterModelYaw = Math.PI/2 + (modelFlip ? Math.PI : 0);
    }else{
      const box = new THREE.Box3().setFromObject(model), sz = new THREE.Vector3();
      box.getSize(sz);
      hunterModelYaw = sz.z > sz.x*1.15 ? -Math.PI/2 : 0;
      console.log('[BB] Размер модели охотника', sz.x.toFixed(2), sz.y.toFixed(2), sz.z.toFixed(2), '→ поворот', hunterModelYaw);
    }
  }
  updateHunterAxes();

  hunterMotionPivot.position.y = height * 0.5;
  hunterVisualRoot.position.y = -height * 0.5;
  hunterVisualRoot.children.forEach(child=>{ child.visible = false; });
  if(hunterRig){
    if(hunterParts.weapon) hunterParts.weapon.visible = false;
    if(hunterParts.gun) hunterParts.gun.visible = false;
  }

  // hunterVisual (наклоны/покачивание из цикла) → hunterYawGroup (поворот «лицом вперёд») → model
  hunterYawGroup = new THREE.Group();
  hunterYawGroup.rotation.y = hunterModelYaw;
  hunterYawGroup.add(modelRoot);
  const visual = new THREE.Group();
  visual.add(hunterYawGroup);
  visual.userData.visualHeight = height;
  hunterVisualRoot.add(visual);
  hunterVisual = visual;
  hunterVisualBaseY = 0;
  hunterVisualHeight = height;

  let hasSkin = false;
  model.traverse(n => { if(n.isSkinnedMesh) hasSkin = true; });
  console.log('[BB] Анимации в hunter.glb:', (hunterModelClips||[]).map(c=>c.name), '| skinned:', hasSkin);

  if(hunterRig){
    hunterMixer=null;
    hunterModelRig=null;
    hunterAnimMode='none';
  }else if(hunterModelClips && hunterModelClips.length){
    hunterMixer = new THREE.AnimationMixer(model);
    setupHunterClips();
    hunterAnimMode = (hunterClipMap.walk || hunterClipMap.run) ? 'clips' : 'body';
    if(hunterAnimMode === 'body') playHunterClip(hunterClipMap.idle);
  } else if(hasSkin){
    hunterAnimMode = 'body';     // скелет есть, а клипов нет — не трогаем кости, анимируем тело целиком
  } else {
    hunterModelRig = buildHunterModelRig(model, height);
    const r = hunterModelRig;
    hunterAnimMode = (r.legs.length || r.arms.length) ? 'parts' : 'body';
  }
  console.log('[BB] Режим анимации охотника:', hunterAnimMode);
  cameraDistance = 11.5;
  cameraHeight = 7.8;
  camera.fov = 58;
  camera.updateProjectionMatrix();
}

function buildHunterModelRig(root,height){
  const rig={arms:[],legs:[],torso:[],head:[],static:[],bones:[],skeleton:null};
  if(!root || !hunterVisualRoot) return rig;
  root.updateWorldMatrix(true,true);
  const modelParts=root.children.slice();
  const skeletonRoot=new THREE.Bone();
  skeletonRoot.name='hunter-rig-root';
  root.add(skeletonRoot);
  rig.bones.push(skeletonRoot);
  const parts=modelParts.map((node,index)=>{
    if(!node.isMesh && !node.children.some(child=>child.isMesh)) return null;
    const bounds=new THREE.Box3().setFromObject(node);
    if(bounds.isEmpty()) return null;
    const worldCenter=bounds.getCenter(new THREE.Vector3());
    const worldSize=bounds.getSize(new THREE.Vector3());
    return {
      node,index,bounds,worldCenter,worldSize,
      localCenter:root.worldToLocal(worldCenter.clone()),
      actorCenter:hunterVisualRoot.worldToLocal(worldCenter.clone())
    };
  }).filter(Boolean);
  parts.forEach(part=>{
    const h=part.worldSize.y, ratio=part.actorCenter.y/height;
    let kind='static';
    if(part.index===0) kind='torso';
    else if(part.index===3 || (ratio>0.79 && h>height*0.075)) kind='head';
    else if(part.index===4 || part.index===6) kind='legs';
    else if(part.index===1 || part.index===2) kind='arms';
    const pivotPoint=part.localCenter.clone();
    if(kind==='arms' || kind==='legs'){
      const jointWorld=new THREE.Vector3(part.worldCenter.x,kind==='arms'?part.bounds.max.y:part.bounds.max.y,part.worldCenter.z);
      pivotPoint.copy(root.worldToLocal(jointWorld));
    } else if(kind==='head'){
      const jointWorld=new THREE.Vector3(part.worldCenter.x,part.bounds.min.y,part.worldCenter.z);
      pivotPoint.copy(root.worldToLocal(jointWorld));
    }
    const pivot=new THREE.Bone();
    pivot.name=`hunter-${kind}-joint-${part.index}`;
    skeletonRoot.add(pivot);
    pivot.position.copy(pivotPoint);
    part.node.position.sub(pivotPoint);
    pivot.add(part.node);
    rig.bones.push(pivot);
    const entry={pivot,index:part.index,side:Math.sign(part.actorCenter.x)||((part.index%2)?1:-1)};
    rig[kind].push(entry);
  });
  root.updateMatrixWorld(true);
  rig.skeleton=new THREE.Skeleton(rig.bones);
  rig.skeleton.calculateInverses();
  return rig;
}

function setPivotAngle(pivot, axis, angle, k){
  const a = lerp(pivot.userData.ang || 0, angle, k);
  pivot.userData.ang = a;
  pivot.quaternion.setFromAxisAngle(axis, a);
}

// Наклон/покачивание тела целиком (в системе координат «лицом по Z»)
function applyHunterBodyLean(pose, phase, attackTime, scale){
  if(!hunterYawGroup) return;
  let lean = 0, roll = 0;
  if(pose === 'walk'){ lean = 0.10; roll = Math.sin(phase)*0.05; }
  else if(pose === 'run'){ lean = 0.24; roll = Math.sin(phase)*0.08; }
  else if(pose === 'dodge'){ lean = 0.45; }
  else if(pose === 'attack'){
    if(attackTime < 0.25) lean = lerp(0, -0.28, attackTime/0.25);               // замах — откинулся назад
    else if(attackTime < 0.55) lean = lerp(-0.28, 0.50, (attackTime-0.25)/0.3); // удар — рывок вперёд
    else lean = lerp(0.50, 0, Math.min(1,(attackTime-0.55)/0.30));              // возврат
    roll = (attackTime < 0.55 ? -1 : 1) * 0.06;
  } else { lean = Math.sin(phase*0.4)*0.012; }
  hunterYawGroup.rotation.x = lerp(hunterYawGroup.rotation.x, lean*scale, 0.18);
  hunterYawGroup.rotation.z = lerp(hunterYawGroup.rotation.z, roll*scale, 0.18);
}

function poseHunterModel(pose,time=0,attackTime=0){
  if(hunterAnimMode === 'none' || !hunterVisual) return;
  const phase = player.walkTime*1.25;
  const changed = pose !== hunterPoseState;

  // ---- 1. Клипы из самого GLB ----
  if(hunterAnimMode === 'clips' && hunterClipMap){
    const m = hunterClipMap;
    if(pose === 'walk') playHunterClip(m.walk || m.run || m.idle, false, 1);
    else if(pose === 'run') playHunterClip(m.run || m.walk || m.idle, false, m.run ? 1 : 1.5);
    else if(pose === 'dodge'){
      if(changed) playHunterClip(m.dodge || m.run || m.walk || m.idle, !!m.dodge, m.dodge ? Math.max(0.5, m.dodge.duration/0.5) : 1.6, 0.08);
    } else if(pose === 'attack'){
      const restart = changed || attackTime < hunterLastAttackT - 0.001;
      if(restart){
        if(m.attacks.length){
          const clip = m.attacks[hunterAttackCombo++ % m.attacks.length];
          playHunterClip(clip, true, Math.max(0.4, clip.duration/0.85), 0.08);
        } else {
          playHunterClip(m.run || m.walk || m.idle, false, 1.6, 0.08);
        }
      }
    } else playHunterClip(m.idle, false, 1);
    if(!(pose === 'attack' && !m.attacks.length)) applyHunterBodyLean(pose, phase, attackTime, pose === 'attack' ? 0.35 : 0);
    else applyHunterBodyLean(pose, phase, attackTime, 1);
    hunterPoseState = pose; hunterLastAttackT = pose === 'attack' ? attackTime : 0;
    return;
  }

  // ---- 2. Модель, разобранная на части (ноги / руки / торс / голова) ----
  if(hunterAnimMode === 'parts' && hunterModelRig){
    const sw = hunterSwingAxis, fw = hunterFwdAxis;
    const gaitLeg = pose==='run' ? 0.85 : (pose==='walk' ? 0.55 : 0);
    const gaitArm = pose==='run' ? 0.70 : (pose==='walk' ? 0.35 : 0);
    hunterModelRig.legs.forEach((part,i)=>{
      const sgn = (i%2) ? -1 : 1;
      let target = Math.sin(phase)*sgn*gaitLeg;
      if(pose==='dodge') target = sgn*0.7;
      if(pose==='attack'){ target = sgn*(attackTime<0.55 ? 0.30 : 0.10); }
      setPivotAngle(part.pivot, sw, target, 0.22);
    });
    const strikingIdx = (player.currentAttack?.attackHand ?? player.attackHand ?? 0) % Math.max(1,hunterModelRig.arms.length);
    hunterModelRig.arms.forEach((part,i)=>{
      const sgn = (i%2) ? 1 : -1;
      let target = Math.sin(phase)*sgn*gaitArm;
      if(pose==='dodge') target = -0.5;
      if(pose==='attack'){
        const striking = i === strikingIdx;
        const back = striking ? -1.0 : -0.25, fwd = striking ? 1.7 : 0.45;
        if(attackTime < 0.25)      target = lerp(0, back, attackTime/0.25);
        else if(attackTime < 0.55) target = lerp(back, fwd, (attackTime-0.25)/0.3);
        else                       target = lerp(fwd, 0, Math.min(1,(attackTime-0.55)/0.30));
      }
      if(player.gunRecoil>0 && i===0) target = 1.3*Math.sin(Math.min(1,player.gunRecoil/0.22)*Math.PI*0.5) + 0.2;
      setPivotAngle(part.pivot, sw, target, pose==='attack' ? 0.35 : 0.18);
    });
    hunterModelRig.torso.forEach(part=>{
      let twist = pose==='run' ? Math.sin(phase)*0.05 : (pose==='walk' ? Math.sin(phase)*0.03 : Math.sin(time*1.4)*0.006);
      if(pose==='attack') twist = attackTime<0.25 ? 0.05 : -0.05;
      setPivotAngle(part.pivot, fw, twist, 0.15);
    });
    hunterModelRig.head.forEach(part=>{
      const look = pose==='attack' ? 0 : Math.sin(time*0.7)*0.04;
      part.pivot.rotation.y = lerp(part.pivot.rotation.y, look, 0.06);
    });
    applyHunterBodyLean(pose, phase, attackTime, 0.5);
    hunterPoseState = pose; hunterLastAttackT = pose === 'attack' ? attackTime : 0;
    return;
  }

  // ---- 3. Запасной вариант: анимируем модель целиком ----
  applyHunterBodyLean(pose, phase, attackTime, 1);
  hunterPoseState = pose; hunterLastAttackT = pose === 'attack' ? attackTime : 0;
}

function poseFallbackHunterAttack(attackTime){
  const active=player.currentAttack?.attackHand===1?hunterParts.leftArm:hunterParts.rightArm;
  const support=active===hunterParts.leftArm?hunterParts.rightArm:hunterParts.leftArm;
  if(!active || !support) return;
  if(attackTime<0.25){
    const p=attackTime/0.25;
    active.rotation.x=lerp(-0.35,-0.12,p);
    support.rotation.x=lerp(-0.35,-0.24,p);
  } else if(attackTime<0.55){
    const p=(attackTime-0.25)/0.3;
    active.rotation.x=lerp(-0.12,0.92,p);
    support.rotation.x=lerp(-0.24,-0.12,p);
  } else {
    const p=Math.min(1,(attackTime-0.55)/0.3);
    active.rotation.x=lerp(0.92,-0.35,p);
    support.rotation.x=lerp(-0.12,-0.35,p);
  }
}

const proceduralSkinGeometryCache=new WeakMap();

function makeProceduralBoneDefs(geometry,archetype){
  if(!geometry.boundingBox) geometry.computeBoundingBox();
  const box=geometry.boundingBox, size=box.getSize(new THREE.Vector3()), center=box.getCenter(new THREE.Vector3());
  const w=Math.max(size.x,0.001), h=Math.max(size.y,0.001), d=Math.max(size.z,0.001);
  const defs=[];
  const add=(name,parent,x,y,z)=>defs.push({name,parent,point:new THREE.Vector3(x,y,z)});
  add('root',null,center.x,center.y,center.z);

  if(archetype==='spider'){
    add('abdomen','root',center.x,box.min.y+h*0.48,center.z);
    add('head','abdomen',center.x,box.min.y+h*0.58,center.z+d*0.12);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4, dx=Math.cos(a), dz=Math.sin(a);
      const hip=`spider${i}Upper`, knee=`spider${i}Lower`;
      add(hip,'abdomen',center.x+dx*w*0.16,box.min.y+h*0.50,center.z+dz*d*0.16);
      add(knee,hip,center.x+dx*w*0.34,box.min.y+h*0.43,center.z+dz*d*0.34);
    }
  } else if(archetype==='quadruped'){
    add('pelvis','root',center.x,box.min.y+h*0.56,center.z-d*0.10);
    add('spine','pelvis',center.x,box.min.y+h*0.65,center.z);
    add('neck','spine',center.x,box.min.y+h*0.70,center.z+d*0.23);
    add('head','neck',center.x,box.min.y+h*0.77,center.z+d*0.39);
    for(const front of [true,false]) for(const side of [-1,1]){
      const name=`${front?'front':'hind'}${side>0?'Right':'Left'}`;
      const parent=front?'spine':'pelvis', z= center.z+(front?d*0.28:-d*0.27);
      add(`${name}Upper`,parent,center.x+side*w*0.30,box.min.y+h*0.52,z);
      add(`${name}Lower`,`${name}Upper`,center.x+side*w*0.34,box.min.y+h*0.27,z+(front?d*0.06:-d*0.05));
      add(`${name}Foot`,`${name}Lower`,center.x+side*w*0.36,box.min.y+h*0.035,z+(front?d*0.09:-d*0.08));
    }
  } else {
    add('pelvis','root',center.x,box.min.y+h*0.50,center.z);
    add('spine','pelvis',center.x,box.min.y+h*0.62,center.z);
    add('chest','spine',center.x,box.min.y+h*0.73,center.z);
    add('neck','chest',center.x,box.min.y+h*0.85,center.z);
    add('head','neck',center.x,box.min.y+h*0.94,center.z);
    for(const side of [-1,1]){
      const name=side>0?'right':'left';
      add(`${name}Shoulder`,'chest',center.x+side*w*0.20,box.min.y+h*0.72,center.z);
      add(`${name}Elbow`,`${name}Shoulder`,center.x+side*w*0.38,box.min.y+h*0.59,center.z+d*0.015);
      add(`${name}Hand`,`${name}Elbow`,center.x+side*w*0.44,box.min.y+h*0.46,center.z+d*0.025);
      add(`${name}Thigh`,'pelvis',center.x+side*w*0.14,box.min.y+h*0.47,center.z);
      add(`${name}Shin`,`${name}Thigh`,center.x+side*w*0.15,box.min.y+h*0.25,center.z);
      add(`${name}Foot`,`${name}Shin`,center.x+side*w*0.16,box.min.y+h*0.035,center.z+d*0.04);
    }
  }
  const indices=new Map(defs.map((def,index)=>[def.name,index]));
  defs.forEach(def=>{ def.parentIndex=def.parent===null?-1:indices.get(def.parent); });
  return {defs,box,size,center,indices};
}

function proceduralSkinGeometry(sourceGeometry,archetype){
  let cache=proceduralSkinGeometryCache.get(sourceGeometry);
  if(!cache){ cache=new Map(); proceduralSkinGeometryCache.set(sourceGeometry,cache); }
  if(cache.has(archetype)) return cache.get(archetype);
  const geometry=sourceGeometry;
  const blueprint=makeProceduralBoneDefs(geometry,archetype);
  const position=geometry.attributes.position;
  const count=position.count, skinIndices=new Uint8Array(count*4), skinWeights=new Uint8Array(count*4);
  const {box,size,center,indices}=blueprint;
  const w=Math.max(size.x,0.001),h=Math.max(size.y,0.001),d=Math.max(size.z,0.001);
  const clamp01=v=>Math.max(0,Math.min(1,v));
  const setPair=(i,a,b,t)=>{
    const o=i*4, ia=indices.get(a)??0, ib=indices.get(b)??ia, blend=clamp01(t);
    skinIndices[o]=ia; skinIndices[o+1]=ib; skinWeights[o]=Math.round((1-blend)*255); skinWeights[o+1]=Math.round(blend*255);
    skinWeights[o+2]=0; skinWeights[o+3]=0;
  };
  for(let i=0;i<count;i++){
    const p=position.getX(i), y=position.getY(i), z=position.getZ(i);
    const ny=clamp01((y-box.min.y)/h);
    if(archetype==='spider'){
      const nx=(p-center.x)/(w*0.5), nz=(z-center.z)/(d*0.5);
      const radius=Math.sqrt(nx*nx+nz*nz);
      if(radius>0.31){
        let angle=Math.atan2(nz,nx); if(angle<0) angle+=Math.PI*2;
        const leg=Math.round(angle/(Math.PI/4))%8;
        setPair(i,`spider${leg}Upper`,`spider${leg}Lower`,(radius-0.28)/0.38);
      } else if(ny>0.58) setPair(i,'abdomen','head',(ny-0.58)/0.22);
      else setPair(i,'root','abdomen',ny/0.7);
    } else if(archetype==='quadruped'){
      const nx=(p-center.x)/(w*0.5), nz=(z-center.z)/d;
      if(ny<0.53 && (Math.abs(nx)>0.30 || Math.abs(nz)>0.30)){
        const front=nz>0.02, side=nx>0?'Right':'Left', limb=`${front?'front':'hind'}${side}`;
        if(ny>0.25) setPair(i,`${limb}Upper`,`${limb}Lower`,(0.53-ny)/0.28);
        else setPair(i,`${limb}Lower`,`${limb}Foot`,(0.25-ny)/0.22);
      } else if(ny>0.68 && nz>0.12) setPair(i,'neck','head',(ny-0.68)/0.18);
      else if(ny>0.57) setPair(i,'spine','neck',(ny-0.57)/0.18);
      else setPair(i,'pelvis','spine',(ny-0.40)/0.25);
    } else {
      const nx=(p-center.x)/(w*0.5), side=nx>=0?'right':'left';
      if(ny>0.84) setPair(i,'neck','head',(ny-0.84)/0.13);
      else if(ny>0.48 && Math.abs(nx)>0.28){
        if(ny>0.65) setPair(i,'chest',`${side}Shoulder`,Math.abs(nx));
        else if(ny>0.57) setPair(i,`${side}Shoulder`,`${side}Elbow`,(0.66-ny)/0.10);
        else setPair(i,`${side}Elbow`,`${side}Hand`,(0.57-ny)/0.10);
      } else if(ny<0.50 && Math.abs(nx)>0.13){
        if(ny>0.26) setPair(i,`${side}Thigh`,`${side}Shin`,(0.50-ny)/0.24);
        else setPair(i,`${side}Shin`,`${side}Foot`,(0.26-ny)/0.22);
      } else if(ny<0.55) setPair(i,'pelvis','spine',(ny-0.38)/0.22);
      else if(ny<0.77) setPair(i,'spine','chest',(ny-0.55)/0.22);
      else setPair(i,'chest','neck',(ny-0.75)/0.12);
    }
  }
  geometry.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(skinIndices,4));
  geometry.setAttribute('skinWeight',new THREE.Uint8BufferAttribute(skinWeights,4,true));
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  const result={geometry,blueprint};
  cache.set(archetype,result);
  return result;
}

function createProceduralSkeleton(visual,archetype){
  if(!visual) return null;
  const meshes=[];
  visual.traverse(node=>{if(node.isMesh && !node.isSkinnedMesh) meshes.push(node);});
  const rigs=[];
  meshes.forEach(source=>{
    if(!source.geometry || !source.geometry.attributes.position) return;
    const cached=proceduralSkinGeometry(source.geometry,archetype);
    const parent=source.parent;
    const skinMaterial=Array.isArray(source.material)
      ? source.material.map(material=>{const clone=material.clone();clone.skinning=true;return clone;})
      : source.material.clone();
    if(!Array.isArray(skinMaterial)) skinMaterial.skinning=true;
    const skin=new THREE.SkinnedMesh(cached.geometry,skinMaterial);
    skin.name=source.name; skin.position.copy(source.position); skin.quaternion.copy(source.quaternion); skin.scale.copy(source.scale);
    skin.castShadow=source.castShadow; skin.receiveShadow=source.receiveShadow; skin.renderOrder=source.renderOrder;
    skin.frustumCulled=false;
    const {defs}=cached.blueprint, bones=[], byName=new Map();
    defs.forEach((def,index)=>{
      const bone=new THREE.Bone(); bone.name=def.name;
      if(def.parentIndex>=0){
        bones[def.parentIndex].add(bone);
        bone.position.copy(def.point).sub(defs[def.parentIndex].point);
      } else bone.position.copy(def.point);
      bones.push(bone); byName.set(def.name,bone);
    });
    parent.add(skin); parent.remove(source);
    skin.add(bones[0]); skin.updateMatrixWorld(true);
    const skeleton=new THREE.Skeleton(bones); skeleton.calculateInverses();
    skin.bind(skeleton,skin.matrixWorld);
    rigs.push({root:bones[0],bones,byName,skeleton,archetype,baseRootPosition:bones[0].position.clone(),phase:Math.random()*Math.PI*2});
  });
  return rigs.length?{archetype,meshes:rigs}:null;
}

function createProceduralSpiderRigFromSkinnedModel(visual){
  if(!visual) return null;
  const sources=[];
  visual.traverse(node=>{
    if(node.isSkinnedMesh && node.geometry && node.geometry.attributes.position) sources.push(node);
  });
  const rigs=[];
  sources.forEach(source=>{
    const parent=source.parent;
    if(!parent) return;
    const geometry=source.geometry.clone();
    const cached=proceduralSkinGeometry(geometry,'spider');
    const skinMaterial=Array.isArray(source.material)
      ? source.material.map(material=>{const clone=material.clone();clone.skinning=true;return clone;})
      : source.material.clone();
    if(!Array.isArray(skinMaterial)) skinMaterial.skinning=true;
    const skin=new THREE.SkinnedMesh(cached.geometry,skinMaterial);
    skin.name=source.name;
    skin.position.copy(source.position);
    skin.quaternion.copy(source.quaternion);
    skin.scale.copy(source.scale);
    skin.castShadow=source.castShadow;
    skin.receiveShadow=source.receiveShadow;
    skin.renderOrder=source.renderOrder;
    skin.frustumCulled=false;
    const {defs}=cached.blueprint,bones=[],byName=new Map();
    defs.forEach((def,index)=>{
      const bone=new THREE.Bone();
      bone.name=def.name;
      if(def.parentIndex>=0){
        bones[def.parentIndex].add(bone);
        bone.position.copy(def.point).sub(defs[def.parentIndex].point);
      }else bone.position.copy(def.point);
      bones.push(bone);
      byName.set(def.name,bone);
    });
    parent.add(skin);
    parent.remove(source);
    skin.add(bones[0]);
    skin.updateMatrixWorld(true);
    const skeleton=new THREE.Skeleton(bones);
    skeleton.calculateInverses();
    skin.bind(skeleton,skin.matrixWorld);
    rigs.push({root:bones[0],bones,byName,skeleton,archetype:'spider',baseRootPosition:bones[0].position.clone(),phase:Math.random()*Math.PI*2});
  });
  return rigs.length?{archetype:'spider',meshes:rigs}:null;
}

function animateProceduralSkeleton(modelRig,pose,time,attackTime=0,attackHand=0,rollProgress=0){
  if(!modelRig) return;
  const clamp01=v=>Math.max(0,Math.min(1,v));
  modelRig.meshes.forEach(rig=>{
    const bones=rig.byName, set=(name,x=0,y=0,z=0,blend=0.24)=>{
      const bone=bones.get(name); if(!bone) return;
      bone.rotation.x=lerp(bone.rotation.x,x,blend);
      bone.rotation.y=lerp(bone.rotation.y,y,blend);
      bone.rotation.z=lerp(bone.rotation.z,z,blend);
    };
    const moving=pose==='walk'||pose==='run', running=pose==='run';
    const phase=time*(running?13:8.5)+rig.phase;
    const amp=running?0.82:0.52;
    rig.bones.forEach(bone=>{
      if(bone!==rig.root){ set(bone.name,0,0,0,0.15); }
    });
    if(rig.archetype==='spider'){
      for(let i=0;i<8;i++){
        const gait=moving?Math.sin(phase+(i%2?Math.PI:0))*amp*0.55:Math.sin(time*1.6+i+rig.phase)*0.07;
        set(`spider${i}Upper`,0,gait,0.08*Math.sin(phase+i),0.30);
        set(`spider${i}Lower`,0,-gait*0.65,0.12+Math.max(0,gait)*0.45,0.30);
        if(pose==='attack') set(`spider${i}Upper`,0,Math.sin(time*15+i)*0.35,0.32,0.32);
      }
      set('head',pose==='attack'?-0.10:Math.sin(time*1.4)*0.015,0,0,0.12);
    } else if(rig.archetype==='quadruped'){
      for(const front of [true,false]) for(const side of ['Left','Right']){
        const name=`${front?'front':'hind'}${side}`;
        const offset=(front===(side==='Right'))?0:Math.PI;
        const gait=moving?Math.sin(phase+offset)*amp:0;
        set(`${name}Upper`,gait,0,0,0.28);
        set(`${name}Lower`,Math.max(0,-gait)*0.65+(pose==='attack'&&front?0.4:0),0,0,0.28);
        set(`${name}Foot`,-Math.max(0,gait)*0.25,0,0,0.20);
      }
      set('head',pose==='attack'?-0.30:(moving?0.04:0),0,moving?Math.sin(phase)*0.025:0,0.22);
      set('spine',0,0,moving?Math.sin(phase*2)*0.025:0,0.18);
    } else {
      const leftPhase=Math.sin(phase), rightPhase=Math.sin(phase+Math.PI);
      set('leftThigh',moving?leftPhase*amp:0); set('rightThigh',moving?rightPhase*amp:0);
      set('leftShin',moving?Math.max(0,-leftPhase)*amp*0.8:0); set('rightShin',moving?Math.max(0,-rightPhase)*amp*0.8:0);
      set('leftFoot',moving?-Math.max(0,leftPhase)*0.18:0); set('rightFoot',moving?-Math.max(0,rightPhase)*0.18:0);
      set('leftShoulder',moving?-rightPhase*amp*0.65:0); set('rightShoulder',moving?-leftPhase*amp*0.65:0);
      set('leftElbow',moving?0.12+Math.max(0,leftPhase)*0.18:0); set('rightElbow',moving?0.12+Math.max(0,rightPhase)*0.18:0);
      if(pose==='attack'){
        const side=attackHand===0?'right':'left', other=side==='right'?'left':'right';
        const swing=attackTime<0.28?lerp(0,-1.05,clamp01(attackTime/0.28)):attackTime<0.62?lerp(-1.05,1.38,(attackTime-0.28)/0.34):lerp(1.38,0,clamp01((attackTime-0.62)/0.28));
        set(`${side}Shoulder`,swing,0,0,0.48); set(`${side}Elbow`,attackTime<0.35?0.2:-0.38,0,0,0.42);
        set(`${other}Shoulder`,-swing*0.22,0,0,0.35); set('chest',0,side==='right'?-0.16:0.16,0,0.28);
      }
      set('spine',0,moving?Math.sin(phase)*0.025:0,pose==='hit'?0.16:0,0.15);
    }
    if(pose==='hit') set('root',0,0,0.12,0.35);
    if(pose==='roll'){
      const root=rig.root, target=-Math.PI*2*clamp01(rollProgress);
      root.rotation.x=lerp(root.rotation.x,target,0.85);
      set('leftThigh',0.75); set('rightThigh',0.75); set('leftShoulder',-0.8); set('rightShoulder',-0.8);
    } else {
      rig.root.rotation.x=lerp(rig.root.rotation.x,0,0.25);
      rig.root.position.y=rig.baseRootPosition.y+(moving?Math.abs(Math.sin(phase*2))*(running?0.018:0.009):Math.sin(time*1.5+rig.phase)*0.003);
    }
  });
}

function spiderClipForState(enemy){
  const clips = enemy.modelClips || [];
  if(!clips.length) return null;
  const find = pattern=>clips.find(clip=>pattern.test(clip.name));
  if(enemy.state === 'attack') return find(/attack|action|hit/i) || find(/idle/i) || clips[0];
  if(enemy.state === 'chase' || enemy.state === 'returning') return find(/walk/i) || find(/run|move/i) || find(/idle/i) || clips[0];
  return find(/idle|stand/i) || clips[0];
}

function setSpiderAnimation(enemy, force=false){
  if(!enemy.modelMixer || !enemy.modelClips) return;
  const clip = spiderClipForState(enemy);
  if(!clip || (!force && enemy.modelActionName === clip.name)) return;
  const next = enemy.modelMixer.clipAction(clip);
  const previous = enemy.modelCurrentAction;
  const attackClip = /attack|action|hit/i.test(clip.name);
  const distance = hunter && enemy.mesh ? enemy.mesh.position.distanceTo(hunter.position) : (enemy.attackRange || 0);
  const proximity = Math.max(0, Math.min(1, 1 - distance / Math.max(enemy.attackRange || 1, 0.001)));
  next.reset();
  next.enabled = true;
  if(attackClip){
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
    const attackWindow = (enemy.attackWindup || 0.4) + 0.5;
    next.timeScale = Math.min(1.5, Math.max(0.75, clip.duration / Math.max(attackWindow, 0.25)));
  } else {
    next.setLoop(THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = false;
    next.timeScale = /walk/i.test(clip.name) ? Math.min(1.5, Math.max(0.75, (enemy.speed || 0.08) / 0.08)) : 1;
  }
  next.play();
  if(previous && previous !== next){
    const previousWasAttack = /attack|action|hit/i.test(previous.getClip().name);
    const fadeDuration = attackClip ? lerp(0.2, 0.1, proximity) : (previousWasAttack ? lerp(0.14, 0.2, proximity) : 0.18);
    previous.crossFadeTo(next, fadeDuration, false);
  }
  enemy.modelCurrentAction = next;
  enemy.modelActionName = clip.name;
}

function setGoblinAnimation(enemy, force=false){
  if(!enemy.modelMixer||!enemy.modelClips||!enemy.modelClips.length)return;
  const clips=enemy.modelClips;
  const find=pattern=>clips.find(clip=>pattern.test(clip.name));
  const standing=find(/standing up/i)||clips[0];
  const fight=find(/fist fight/i)||clips.find(clip=>clip!==standing)||standing;
  const breakdance=find(/breakdance ending/i)||fight;
  let clip=standing,key='stand',duration=1.8;
  if(enemy.stunned>0){
    key='recover';duration=Math.max(0.65,enemy.stunned);
  }else if(enemy.state==='attack'){
    const attackStart=enemy.lastAttackStartTime||0;
    if(enemy.goblinLastAttackStartTime!==attackStart){
      enemy.goblinLastAttackStartTime=attackStart;
      enemy.goblinAttackCount=(enemy.goblinAttackCount||0)+1;
    }
    const attackIndex=enemy.goblinAttackCount||1;
    clip=attackIndex%2===0?breakdance:fight;
    key='attack:'+attackIndex;
    duration=(enemy.attackWindup||0.4)+0.5;
  }
  if(!force&&enemy.goblinActionKey===key)return;
  const next=enemy.modelMixer.clipAction(clip);
  const previous=enemy.modelCurrentAction;
  next.reset();next.enabled=true;
  const holdStanding=key==='stand'&&enemy.goblinHasStoodOnce;
  if(holdStanding){next.time=clip.duration;next.paused=true;next.timeScale=1;}
  else{next.paused=false;next.timeScale=Math.max(0.1,clip.duration/Math.max(duration,0.25));}
  next.setLoop(THREE.LoopOnce,1);next.clampWhenFinished=true;next.play();
  if(previous&&previous!==next)previous.crossFadeTo(next,key.indexOf('attack:')===0?0.1:0.16,false);
  enemy.modelCurrentAction=next;enemy.modelActionName=clip.name;enemy.goblinActionKey=key;
}

function collectGoblinMotionBones(visual){
  const bones={spine:[]};
  visual.traverse(node=>{
    if(!node.isBone)return;
    const name=(node.name||'').toLowerCase().replace(/^mixamorig/,'').replace(/[^a-z0-9]/g,'');
    if(name==='leftupleg'||name==='leftthigh')bones.leftThigh=node;
    else if(name==='rightupleg'||name==='rightthigh')bones.rightThigh=node;
    else if(name==='leftleg'||name==='leftshin')bones.leftShin=node;
    else if(name==='rightleg'||name==='rightshin')bones.rightShin=node;
    else if(name==='leftarm')bones.leftArm=node;
    else if(name==='rightarm')bones.rightArm=node;
    else if(name==='spine'||name==='spine1'||name==='spine2')bones.spine.push(node);
    else if(name==='head')bones.head=node;
  });
  return bones;
}

function clearGoblinProceduralMotion(enemy){
  const pose=enemy.goblinProceduralMotion;
  if(!pose)return;
  pose.boneOffsets.forEach(({bone,x,y,z})=>{
    bone.rotation.x-=x;bone.rotation.y-=y;bone.rotation.z-=z;
  });
  if(enemy.modelRoot){
    enemy.modelRoot.position.y-=pose.rootY;
    enemy.modelRoot.rotation.z-=pose.rootRoll;
  }
  enemy.goblinProceduralMotion=null;
}

function applyGoblinProceduralMotion(enemy,time){
  const root=enemy.modelRoot;
  if(!root)return;
  const action=enemy.modelCurrentAction;
  const actionKey=enemy.goblinActionKey||'';
  if(enemy.state==='attack'||enemy.state==='dead'||enemy.stunned>0||actionKey==='recover'||actionKey.indexOf('attack:')===0||(actionKey==='stand'&&action&&action.isRunning()))return;

  const bones=enemy.goblinMotionBones||{};
  const phaseOffset=enemy.animPhase||0;
  const moving=enemy.state==='chase'||enemy.state==='returning';
  const running=moving&&(enemy.speed||0)>0.16;
  const phase=time*(running?11.5:8.2)+phaseOffset;
  const stride=Math.sin(phase);
  const amplitude=moving?(running?0.5:0.34):0;
  const breath=Math.sin(time*1.65+phaseOffset);
  const offsets=[];
  const addRotation=(bone,x=0,y=0,z=0)=>{
    if(!bone)return;
    bone.rotation.x+=x;bone.rotation.y+=y;bone.rotation.z+=z;
    offsets.push({bone,x,y,z});
  };

  if(moving){
    addRotation(bones.leftThigh,stride*amplitude);
    addRotation(bones.rightThigh,-stride*amplitude);
    addRotation(bones.leftShin,Math.max(0,-stride)*amplitude*0.72);
    addRotation(bones.rightShin,Math.max(0,stride)*amplitude*0.72);
    addRotation(bones.leftArm,stride*amplitude*0.52);
    addRotation(bones.rightArm,-stride*amplitude*0.52);
  }
  (bones.spine||[]).forEach((bone,index)=>{
    const layer=1/(index+1);
    addRotation(bone,breath*0.018*layer,0,Math.sin(time*0.8+phaseOffset)*0.008*layer);
  });
  addRotation(bones.head,breath*0.008,Math.sin(time*0.55+phaseOffset)*0.012,0);

  const rootY=moving?Math.abs(Math.sin(phase*2))*0.035:breath*0.012;
  const rootRoll=moving?stride*(running?0.026:0.018):Math.sin(time*0.8+phaseOffset)*0.008;
  root.position.y+=rootY;
  root.rotation.z+=rootRoll;
  enemy.goblinProceduralMotion={boneOffsets:offsets,rootY,rootRoll};
}

function setEnemyModelLayers(enemy,keepProceduralLimbs){
  const limbs=new Set(keepProceduralLimbs?(enemy.legs||[]).map(part=>part.hip):[]);
  enemy.mesh.children.forEach(child=>{
    const isHud=child===enemy.hpBar.bg || child===enemy.hpBar.fill;
    child.visible=isHud || limbs.has(child) || (child===enemy.attackTelegraph && child.visible);
  });
}

function disposeSpiderPlaceholderVisuals(enemy,keepRoot){
  if(!enemy || !enemy.mesh) return;
  const keep=new Set([enemy.hpBar&&enemy.hpBar.bg,enemy.hpBar&&enemy.hpBar.fill,enemy.attackTelegraph,keepRoot]);
  enemy.mesh.children.slice().forEach(child=>{
    if(keep.has(child)) return;
    child.traverse(node=>{
      if(!node.isMesh) return;
      if(node.geometry) node.geometry.dispose();
      const materials=Array.isArray(node.material)?node.material:(node.material?[node.material]:[]);
      materials.forEach(material=>material.dispose());
    });
    enemy.mesh.remove(child);
  });
  enemy.legs=null;
}

function attachSpiderModel(enemy){
  if(!enemy || enemy.type !== 'spider') return;
  const bundle = spiderModelBundle || spiderFallbackBundle;
  if(!bundle || (enemy.modelRoot && enemy.modelBundle === bundle)) return;
  queueEnemyModelAttachment(enemy,'spider');
}

function attachSpiderModelNow(enemy){
  if(!enemy || enemy.type !== 'spider') return;
  const bundle = spiderModelBundle || spiderFallbackBundle;
  if(!bundle || (enemy.modelRoot && enemy.modelBundle === bundle)) return;
  const previousContainer = enemy.modelContainer || enemy.modelRoot;
  if(previousContainer){
    if(enemy.modelMixer) enemy.modelMixer.stopAllAction();
    enemy.mesh.remove(previousContainer);
  }
  const clips = bundle.animations || [];
  const visual = fitVisualModel(bundle.scene, 4.35, 8.4, true);
  if(!visual) return;
  // У скелетного MOB/spider.glb анимированные лапы уже стоят на Y=0.
  // fitVisualModel сдвигает меш вниз по статической геометрической границе;
  // убираем только этот лишний вертикальный сдвиг, не меняя оси и анимации.
  if(bundle === spiderModelBundle) visual.position.y = 0;
  const modelContainer = visual;
  // GLB использует штатную систему координат Y-up; не наклоняем и не разворачиваем модель.
  setEnemyModelLayers(enemy,false);
  enemy.mesh.add(modelContainer);
  visual.traverse(node=>{
    if(node.isMesh){ node.castShadow=false; node.receiveShadow=false; }
  });
  if(clips.length) disposeSpiderPlaceholderVisuals(enemy,modelContainer);
  enemy.proceduralRig=clips.length?null:createProceduralSkeleton(visual,'spider');
  if(!clips.length && !enemy.proceduralRig) setEnemyModelLayers(enemy,true);
  enemy.modelRoot = visual;
  enemy.modelContainer = modelContainer;
  enemy.modelBaseY = visual.position.y;
  enemy.modelBaseZ = visual.position.z;
  enemy.modelBaseRotationX = visual.rotation.x;
  enemy.modelBaseScaleY = visual.scale.y;
  enemy.modelVisualHeight = visual.userData.visualHeight || 4.35;
  enemy.visualModelKey = 'spider';
  enemy.hpBar.bg.position.y = enemy.modelVisualHeight + 0.6;
  enemy.hpBar.fill.position.y = enemy.modelVisualHeight + 0.6;
  enemy.modelBundle = bundle;
  enemy.modelClips = clips;
  enemy.modelMixer = clips.length ? new THREE.AnimationMixer(visual) : null;
  enemy.modelCurrentAction = null;
  enemy.modelActionName = '';
  setSpiderAnimation(enemy, true);
}

function attachDarkSpiderModel(enemy){
  if(!enemy || enemy.type!=='spider' || !enemy.useDarkSpiderModel) return;
  if(!darkSpiderModelBundle){
    loadDarkSpiderModel();
    return;
  }
  queueEnemyModelAttachment(enemy,'darkSpider');
}

function attachDarkSpiderModelNow(enemy){
  if(!enemy || enemy.type!=='spider' || !enemy.useDarkSpiderModel || !darkSpiderModelBundle) return;
  const bundle=darkSpiderModelBundle;
  if(enemy.modelRoot && enemy.modelBundle===bundle) return;
  const previousContainer=enemy.modelContainer||enemy.modelRoot;
  if(previousContainer){
    if(enemy.modelMixer) enemy.modelMixer.stopAllAction();
    enemy.mesh.remove(previousContainer);
  }
  const visual=fitVisualModel(bundle.scene,4.35/2.5,8.4/2.5,true);
  if(!visual) return;
  setEnemyModelLayers(enemy,false);
  enemy.mesh.add(visual);
  visual.traverse(node=>{
    if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}
  });
  disposeSpiderPlaceholderVisuals(enemy,visual);
  enemy.proceduralRig=createProceduralSpiderRigFromSkinnedModel(visual);
  if(!enemy.proceduralRig) enemy.proceduralRig=createProceduralSkeleton(visual,'spider');
  enemy.modelRoot=visual;
  enemy.modelContainer=visual;
  enemy.modelBaseY=visual.position.y;
  enemy.modelBaseZ=visual.position.z;
  enemy.modelBaseRotationX=visual.rotation.x;
  enemy.modelBaseScaleY=visual.scale.y;
  enemy.modelVisualHeight=visual.userData.visualHeight || (4.35/2.5);
  enemy.visualModelKey='darkSpider';
  enemy.hpBar.bg.position.y=enemy.modelVisualHeight+0.6;
  enemy.hpBar.fill.position.y=enemy.modelVisualHeight+0.6;
  enemy.modelBundle=bundle;
  // Собственные клипы тёмной модели не подменяют анимацию игрового паука.
  // Используется существующий процедурный восьмилапый цикл проекта.
  enemy.modelClips=[];
  enemy.modelMixer=null;
  enemy.modelCurrentAction=null;
  enemy.modelActionName='';
}

function attachHunterEnemyModel(enemy){
  if(!enemy || enemy.modelRoot) return;
  const bundle = hunterEnemyBundle || extraModelBundles.skullHunter;
  if(!bundle){ requestEnemyVisualModel('skullHunter'); return; }
  const isShadowBoss = enemy.type === 'boss';
  const visual = fitVisualModel(bundle.scene, isShadowBoss ? 6.4 : 2.75, isShadowBoss ? 6.8 : 1.85, false, isShadowBoss);
  if(!visual) return;
  setEnemyModelLayers(enemy,false);
  enemy.mesh.add(visual);
  enemy.proceduralRig=createProceduralSkeleton(visual,'humanoid');
  if(!enemy.proceduralRig) setEnemyModelLayers(enemy,true);
  enemy.modelRoot = visual;
  enemy.modelBaseY = visual.position.y;
  enemy.modelBaseZ = visual.position.z;
  enemy.modelBaseScaleY = visual.scale.y;
  enemy.modelVisualHeight = visual.userData.visualHeight || (isShadowBoss ? 6.4 : 2.75);
  enemy.visualModelKey = 'skullHunter';
  enemy.hpBar.bg.position.y = enemy.modelVisualHeight + 0.65;
  enemy.hpBar.fill.position.y = enemy.modelVisualHeight + 0.65;
  if(isShadowBoss){
    enemy.material = findEmissiveMaterial(visual);
    if(enemy.phase2 && enemy.material) enemy.material.emissive.setHex(0x440000);
  }
}

let enemyModelAttachQueue=[];
let enemyModelAttachScheduled=false;
function scheduleEnemyModelAttachment(){
  if(enemyModelAttachScheduled||!enemyModelAttachQueue.length) return;
  enemyModelAttachScheduled=true;
  window.setTimeout(processEnemyModelAttachment,16);
}
function queueEnemyModelAttachment(enemy,key){
  if(!enemy||!key||!enemies.includes(enemy)||enemyModelAttachQueue.some(item=>item.enemy===enemy)) return;
  if(key==='spider'){
    const bundle=spiderModelBundle||spiderFallbackBundle;
    if(!bundle||(enemy.modelRoot&&enemy.modelBundle===bundle)) return;
  } else if(key==='darkSpider'){
    const bundle=darkSpiderModelBundle;
    if(!bundle||(enemy.modelRoot&&enemy.modelBundle===bundle)) return;
  } else if(enemy.modelRoot) return;
  enemyModelAttachQueue.push({enemy,key});
  scheduleEnemyModelAttachment();
}
function queueEnemyModelAttachments(key){
  enemies.forEach(enemy=>{if(enemy.visualModelKey===key) queueEnemyModelAttachment(enemy,key);});
}
function processEnemyModelAttachment(){
  enemyModelAttachScheduled=false;
  while(enemyModelAttachQueue.length){
    const item=enemyModelAttachQueue.shift(),enemy=item&&item.enemy,key=item&&item.key;
    if(!enemy||!key||!enemies.includes(enemy)) continue;
    if(key==='spider'){
      const bundle=spiderModelBundle||spiderFallbackBundle;
      if(!bundle||(enemy.modelRoot&&enemy.modelBundle===bundle)) continue;
    } else if(key==='darkSpider'){
      const bundle=darkSpiderModelBundle;
      if(!bundle||(enemy.modelRoot&&enemy.modelBundle===bundle)) continue;
    } else if(enemy.modelRoot) continue;
    try{
      if(key==='spider') attachSpiderModelNow(enemy);
      else if(key==='darkSpider') attachDarkSpiderModelNow(enemy);
      else if(key==='skullHunter') attachHunterEnemyModel(enemy);
      else attachConfiguredEnemyModel(enemy,key);
    }
    catch(error){
      setEnemyModelLayers(enemy,true);
      console.warn('[BB] Не удалось подключить модель врага '+key+'; оставлена процедурная модель.',error);
    }
    break;
  }
  scheduleEnemyModelAttachment();
}
function clearEnemyModelAttachQueue(){enemyModelAttachQueue.length=0;}

const ENEMY_MODEL_ASSETS = {
  goblin: {path:'./MOB/goblin_enemy.glb',height:7.0,footprint:6.0},
  paladin: {path:'./MOB/optimized/beast_low.glb',height:4.4,footprint:5.4},
  moonPresence: {path:'./MOB/optimized/moon_presence_low.glb',height:8.5,footprint:11.5,fallback:'paladin'}
};

function findEmissiveMaterial(root){
  let found=null;
  root.traverse(node=>{
    if(found || !node.isMesh || !node.material) return;
    const materials=Array.isArray(node.material)?node.material:[node.material];
    found=materials.find(material=>material && material.emissive) || null;
  });
  return found;
}

function attachConfiguredEnemyModel(enemy,key){
  if(!enemy || enemy.modelRoot) return;
  const asset=ENEMY_MODEL_ASSETS[key], bundle=extraModelBundles[key];
  if(!asset || !bundle) return;
  const boss=enemy.type==='boss';
  let height=asset.height, footprint=asset.footprint;
  if(key==='paladin' && boss){ height=8.2; footprint=9.8; }
  const clips=bundle.animations||[];
  const visual=fitVisualModel(bundle.scene,height,footprint,clips.length>0,boss,key==='goblin');
  if(!visual) return;
  setEnemyModelLayers(enemy,false);
  enemy.mesh.add(visual);
  const rigType=key==='moonPresence'?'spider':'humanoid';
  enemy.proceduralRig=clips.length?null:createProceduralSkeleton(visual,rigType);
  if(!clips.length&&!enemy.proceduralRig) setEnemyModelLayers(enemy,true);
  enemy.modelRoot=visual;
  enemy.modelBaseY=visual.position.y;
  enemy.modelBaseZ=visual.position.z;
  enemy.modelBaseScaleY=visual.scale.y;
  enemy.modelVisualHeight=visual.userData.visualHeight || height;
  enemy.visualModelKey=key;
  enemy.hpBar.bg.position.y=enemy.modelVisualHeight+(boss?0.85:0.55);
  enemy.hpBar.fill.position.y=enemy.modelVisualHeight+(boss?0.85:0.55);
  enemy.modelClips=clips;
  enemy.modelMixer=clips.length?new THREE.AnimationMixer(visual):null;
  enemy.modelCurrentAction=null;
  enemy.modelActionName='';
  if(key==='goblin'){
    enemy.goblinMotionBones=collectGoblinMotionBones(visual);
    enemy.goblinHasStoodOnce=false;
    enemy.goblinProceduralMotion=null;
  }
  if(enemy.modelMixer){
    if(key==='goblin')setGoblinAnimation(enemy,true);
    else setSpiderAnimation(enemy,true);
  }
  if(boss){
    enemy.material=findEmissiveMaterial(visual);
    if(enemy.phase2 && enemy.material) enemy.material.emissive.setHex(0x440000);
  }
}

function requestEnemyVisualModel(key){
  if(!modelLoader) return;
  if(key==='skullHunter'){
    if(!enemies.some(enemy=>enemy.visualModelKey==='skullHunter')) return;
    if(hunterEnemyBundle){ queueEnemyModelAttachments('skullHunter'); return; }
    if(hunterModelSource){
      hunterEnemyBundle={scene:hunterModelSource,animations:hunterModelClips||[]};
      extraModelBundles.skullHunter=hunterEnemyBundle;
      queueEnemyModelAttachments('skullHunter');
      return;
    }
    if(hunterEnemyLoadStarted) return;
    hunterEnemyLoadStarted=true;
    modelLoader.load('./hunter_light.glb',gltf=>{
      hunterEnemyBundle=gltf; extraModelBundles.skullHunter=gltf;
      queueEnemyModelAttachments('skullHunter');
    },undefined,error=>console.warn('[BB] Не удалось загрузить модель охотника/Тени Ярнама.',error));
    return;
  }
  if(key==='moonPresence'){
    const fallbackKey=ENEMY_MODEL_ASSETS.moonPresence.fallback;
    if(extraModelBundles[fallbackKey]){
      extraModelBundles.moonPresence=extraModelBundles[fallbackKey];
      queueEnemyModelAttachments('moonPresence');
    } else {
      const waiting=extraModelFallbacks[fallbackKey]||(extraModelFallbacks[fallbackKey]=[]);
      if(!waiting.includes('moonPresence')) waiting.push('moonPresence');
      requestEnemyVisualModel(fallbackKey);
    }
    return;
  }
  const asset=ENEMY_MODEL_ASSETS[key];
  if(!asset) return;
  if(extraModelBundles[key]){
    queueEnemyModelAttachments(key);
    return;
  }
  if(extraModelLoads[key]) return;
  extraModelLoads[key]=true;
  modelLoader.load(asset.path,gltf=>{
    extraModelBundles[key]=gltf;
    queueEnemyModelAttachments(key);
    (extraModelFallbacks[key]||[]).forEach(alias=>{
      extraModelBundles[alias]=gltf;
      queueEnemyModelAttachments(alias);
    });
  },undefined,error=>{
    console.warn('[BB] Не удалось загрузить модель врага '+key+'.',error);
    if(asset.fallback){
      const fallbackKey=asset.fallback;
      if(extraModelBundles[fallbackKey]){
        extraModelBundles[key]=extraModelBundles[fallbackKey];
        queueEnemyModelAttachments(key);
      } else {
        const waiting=extraModelFallbacks[fallbackKey]||(extraModelFallbacks[fallbackKey]=[]);
        if(!waiting.includes(key)) waiting.push(key);
        requestEnemyVisualModel(fallbackKey);
      }
    }
  });
}

function updateEnemyVisual(enemy, dt, time){
  if(enemy.proceduralRig){
    const moving=enemy.state==='chase'||enemy.state==='returning';
    const pose=enemy.stunned>0?'hit':(enemy.state==='attack'?'attack':(moving?(enemy.speed>0.09?'run':'walk'):'idle'));
    const rollProgress=enemy.state==='roll'?Math.min(1,enemy.stateTime/0.7):0;
    animateProceduralSkeleton(enemy.proceduralRig,pose,time+(enemy.animPhase||0),enemy.stateTime,Math.floor((enemy.lastAttackStartTime||0)*2)%2,rollProgress);
  }
  if(enemy.modelMixer){
    if(enemy.type==='goblin'){
      clearGoblinProceduralMotion(enemy);
      setGoblinAnimation(enemy);
    }
    else setSpiderAnimation(enemy);
    let mixerDt=dt;
    if(enemy.type==='spider'&&hunter){
      const distance=enemy.mesh.position.distanceTo(hunter.position);
      const interval=distance>32?1/12:(distance>14?1/30:0);
      if(interval){
        enemy.modelUpdateAccumulator=(enemy.modelUpdateAccumulator||0)+dt;
        if(enemy.modelUpdateAccumulator<interval) return;
        mixerDt=enemy.modelUpdateAccumulator;
        enemy.modelUpdateAccumulator=0;
      }else enemy.modelUpdateAccumulator=0;
    }
    enemy.modelMixer.timeScale = enemy.type==='goblin'?1:(enemy.stunned > 0 ? 0.15 : 1);
    enemy.modelMixer.update(mixerDt);
    if(enemy.type==='goblin'){
      const action=enemy.modelCurrentAction;
      if(action&&/standing up/i.test(action.getClip().name)&&action.time>=action.getClip().duration-0.04)enemy.goblinHasStoodOnce=true;
      applyGoblinProceduralMotion(enemy,time);
    }
    return;
  }
  if(!enemy.modelRoot) return;
  const moving = enemy.state === 'chase' || enemy.state === 'returning';
  const gait = time * (enemy.type === 'hunter' ? 10 : 12) + (enemy.animPhase || 0);
  const isLarge = enemy.type==='boss' || enemy.type==='beast';
  const breath=Math.sin(time*(isLarge?1.15:1.8)+(enemy.animPhase||0));
  const stride=Math.sin(gait);
  const bob = moving ? Math.abs(stride)*(isLarge?0.19:0.14) : breath*(isLarge?0.11:0.07);
  enemy.modelRoot.position.y = enemy.modelBaseY + bob;
  const attacking=enemy.state==='attack';
  const attackPhase=attacking?(enemy.stateTime<enemy.attackWindup?-0.12:(enemy.stateTime<enemy.attackWindup+0.2?0.16:-0.025)):0;
  const attackLean=attacking?(enemy.type==='boss'?-0.025:-0.07)+attackPhase:(moving&&isLarge?0.025:0);
  enemy.modelRoot.rotation.x = lerp(enemy.modelRoot.rotation.x, (enemy.modelBaseRotationX || 0) + attackLean, 0.2);
  const sway=moving?stride*(isLarge?0.026:0.038):breath*0.014;
  enemy.modelRoot.rotation.z=lerp(enemy.modelRoot.rotation.z,sway,0.14);
  enemy.modelRoot.rotation.y=lerp(enemy.modelRoot.rotation.y,attacking?Math.sin(enemy.stateTime*8)*0.035:0,0.14);
  const pulse=attacking?1.02:1+breath*(moving?0.006:0.012);
  enemy.modelRoot.scale.y=enemy.modelBaseScaleY*pulse;
  enemy.modelRoot.position.z=enemy.modelBaseZ+(attacking?(enemy.stateTime<enemy.attackWindup?-0.10:0.18):-0.08*Math.max(0,stride));
}

function loadVisualAssets(){
  if(visualAssetsStarted || !THREE.GLTFLoader) return;
  visualAssetsStarted = true;
  modelLoader = new THREE.GLTFLoader();
  if(typeof MeshoptDecoder !== 'undefined' && modelLoader.setMeshoptDecoder){
    modelLoader.setMeshoptDecoder(MeshoptDecoder);
  }
  hunterEnemyLoadStarted=true;
  modelLoader.load('./hunter_light.glb', gltf=>{
    const enemyScene = gltf.scene.clone(true);
    hunterRig = typeof HunterRig !== 'undefined' ? HunterRig.build(gltf.scene) : null;
    hunterModelSource = hunterRig ? enemyScene : gltf.scene;
    hunterModelClips = gltf.animations || [];
    hunterRigActionState=null;
    hunterEnemyBundle=hunterRig ? {scene:enemyScene,animations:hunterModelClips} : gltf;
    extraModelBundles.skullHunter=hunterEnemyBundle;
    mountHunterModel();
    queueEnemyModelAttachments('skullHunter');
  }, undefined, error=>{
    hunterEnemyLoadStarted=false;
    console.warn('[BB] Не удалось загрузить 3D-модель охотника; используется запасная модель.', error);
  });
  modelLoader.load('./MOB/spider.glb', gltf=>{
    spiderModelBundle = gltf;
    enemies.filter(enemy=>enemy.type === 'spider' && !enemy.useDarkSpiderModel).forEach(attachSpiderModel);
  }, undefined, error=>{
    console.warn('[BB] Не удалось загрузить анимированную модель паука.', error);
    loadSpiderFallbackModel();
  });
  loadDarkSpiderModel();
  const queuedKeys=new Set(enemies.map(enemy=>enemy.visualModelKey).filter(key=>key&&key!=='spider'));
  queuedKeys.forEach(requestEnemyVisualModel);
}

function loadDarkSpiderModel(){
  if(darkSpiderModelLoadStarted || darkSpiderModelBundle || !modelLoader) return;
  darkSpiderModelLoadStarted=true;
  modelLoader.load('./MOB/spider/spider.glb',gltf=>{
    darkSpiderModelBundle=gltf;
    enemies.filter(enemy=>enemy.type==='spider' && enemy.useDarkSpiderModel).forEach(attachDarkSpiderModel);
  },undefined,error=>{
    darkSpiderModelLoadStarted=false;
    console.warn('[BB] Не удалось загрузить тёмную модель паука.',error);
    enemies.filter(enemy=>enemy.type==='spider' && enemy.useDarkSpiderModel).forEach(enemy=>{
      enemy.useDarkSpiderModel=false;
      attachSpiderModel(enemy);
    });
  });
}

function loadSpiderFallbackModel(){
  if(spiderFallbackLoadStarted || spiderModelBundle || !modelLoader) return;
  spiderFallbackLoadStarted = true;
  modelLoader.load('./MOB/spider/Spider_Model.glb', gltf=>{
    spiderFallbackBundle = gltf;
    enemies.filter(enemy=>enemy.type === 'spider' && !enemy.useDarkSpiderModel).forEach(attachSpiderModel);
  }, undefined, error=>{
    console.warn('[BB] Не удалось загрузить запасную модель паука.', error);
  });
}

function loadHunterEnemyModel(){
  requestEnemyVisualModel('skullHunter');
}

function createSurfaceTextures(){
  if(surfaceTextures) return surfaceTextures;
  const makeSurfaceSet=kind=>{
    const size=256,wall=kind==='wall',stoneW=wall?64:32,stoneH=32;
    const albedoCanvas=document.createElement('canvas'),heightCanvas=document.createElement('canvas'),roughnessCanvas=document.createElement('canvas');
    [albedoCanvas,heightCanvas,roughnessCanvas].forEach(canvas=>{canvas.width=canvas.height=size;});
    const albedo=albedoCanvas.getContext('2d'),height=heightCanvas.getContext('2d'),roughness=roughnessCanvas.getContext('2d');
    albedo.fillStyle=wall?'#202024':'#1d2023';albedo.fillRect(0,0,size,size);
    height.fillStyle='#454545';height.fillRect(0,0,size,size);
    roughness.fillStyle='#eeeeee';roughness.fillRect(0,0,size,size);
    let seed=wall?0x48a17d:0x91c63b;
    const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    for(let row=0;row<8;row++){
      const offset=row%2?stoneW/2:0;
      for(let x=-stoneW;x<size+stoneW;x+=stoneW){
        const sx=x+offset,inset=wall?3:2,sw=stoneW-inset*2,sh=stoneH-inset*2,shade=Math.floor(random()*18);
        const base=wall?42+shade:46+shade,tint=wall?[base,base-2,base+2]:[base,base+1,base+2];
        const stone=albedo.createLinearGradient(sx+inset,row*stoneH+inset,sx+stoneW-inset,row*stoneH+stoneH-inset);
        stone.addColorStop(0,`rgb(${tint[0]+11},${tint[1]+10},${tint[2]+12})`);
        stone.addColorStop(0.48,`rgb(${tint[0]},${tint[1]},${tint[2]})`);
        stone.addColorStop(1,`rgb(${tint[0]-8},${tint[1]-7},${tint[2]-6})`);
        albedo.fillStyle=stone;albedo.fillRect(sx+inset,row*stoneH+inset,sw,sh);
        const relief=157+shade;
        const bevel=height.createLinearGradient(sx+inset,row*stoneH+inset,sx+stoneW-inset,row*stoneH+stoneH-inset);
        bevel.addColorStop(0,`rgb(${Math.min(220,relief+34)},${Math.min(220,relief+34)},${Math.min(220,relief+34)})`);
        bevel.addColorStop(0.18,`rgb(${relief},${relief},${relief})`);
        bevel.addColorStop(1,`rgb(${relief-45},${relief-45},${relief-45})`);
        height.fillStyle=bevel;height.fillRect(sx+inset,row*stoneH+inset,sw,sh);
        const rough=194+Math.floor(random()*50);roughness.fillStyle=`rgb(${rough},${rough},${rough})`;roughness.fillRect(sx+inset,row*stoneH+inset,sw,sh);
        albedo.strokeStyle='rgba(115,109,102,.28)';albedo.lineWidth=1;albedo.strokeRect(sx+inset+0.5,row*stoneH+inset+0.5,sw-1,sh-1);
        height.strokeStyle='rgba(76,76,76,.92)';height.lineWidth=1;height.strokeRect(sx+inset+0.5,row*stoneH+inset+0.5,sw-1,sh-1);
        for(let pit=0;pit<7;pit++){
          const px=sx+inset+3+random()*Math.max(1,sw-6),py=row*stoneH+inset+3+random()*Math.max(1,sh-6),pitSize=1+random()*2.5;
          albedo.fillStyle='rgba(4,5,7,.3)';albedo.fillRect(px,py,pitSize,pitSize);
          height.fillStyle='rgba(45,45,45,.78)';height.fillRect(px,py,pitSize,pitSize);
          roughness.fillStyle='rgba(255,255,255,.9)';roughness.fillRect(px,py,pitSize,pitSize);
        }
      }
    }
    const heightPixels=height.getImageData(0,0,size,size).data,normalCanvas=document.createElement('canvas');
    normalCanvas.width=normalCanvas.height=size;
    const normalContext=normalCanvas.getContext('2d'),normalPixels=normalContext.createImageData(size,size),strength=wall?1.25:1.7;
    const sample=(x,y)=>heightPixels[((Math.max(0,Math.min(size-1,y))*size)+Math.max(0,Math.min(size-1,x)))*4]/255;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const dx=(sample(x+1,y)-sample(x-1,y))*strength,dy=(sample(x,y+1)-sample(x,y-1))*strength;
      let nx=-dx,ny=-dy,nz=1;const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=inv;ny*=inv;nz*=inv;
      const index=(y*size+x)*4;normalPixels.data[index]=Math.round((nx*0.5+0.5)*255);normalPixels.data[index+1]=Math.round((ny*0.5+0.5)*255);normalPixels.data[index+2]=Math.round((nz*0.5+0.5)*255);normalPixels.data[index+3]=255;
    }
    normalContext.putImageData(normalPixels,0,0);
    const makeTexture=(canvas,isColor=false)=>{
      const texture=new THREE.CanvasTexture(canvas);texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
      texture.anisotropy=renderer?Math.min(getGraphicsProfile().anisotropy,renderer.capabilities.getMaxAnisotropy()):1;
      if(isColor&&THREE.sRGBEncoding!==undefined)texture.encoding=THREE.sRGBEncoding;
      return texture;
    };
    return {map:makeTexture(albedoCanvas,true),bumpMap:makeTexture(heightCanvas),normalMap:makeTexture(normalCanvas),roughnessMap:makeTexture(roughnessCanvas)};
  };
  const wall=makeSurfaceSet('wall'),floor=makeSurfaceSet('floor');
  surfaceTextures={wall:wall.map,wallBump:wall.bumpMap,wallNormal:wall.normalMap,wallRoughness:wall.roughnessMap,
    floor:floor.map,floorBump:floor.bumpMap,floorNormal:floor.normalMap,floorRoughness:floor.roughnessMap};
  return surfaceTextures;
}

let cathedralPbrTextureSets=null;
let cathedralPbrMaterials=null;
function createCathedralPbrTextureSet(kind){
  const size=512,isWall=kind==='wall';
  const canvases=Array.from({length:4},()=>document.createElement('canvas'));
  canvases.forEach(canvas=>{canvas.width=canvas.height=size;});
  const [albedoCanvas,heightCanvas,roughnessCanvas,metalnessCanvas]=canvases;
  const [albedo,height,roughness,metalness]=canvases.map(canvas=>canvas.getContext('2d'));
  albedo.fillStyle=isWall?'#181a20':'#25252c';albedo.fillRect(0,0,size,size);
  height.fillStyle='#808080';height.fillRect(0,0,size,size);
  roughness.fillStyle=isWall?'#d9d9d9':'#808080';roughness.fillRect(0,0,size,size);
  metalness.fillStyle='#000000';metalness.fillRect(0,0,size,size);
  const cellW=128,cellH=isWall?64:128,rows=size/cellH;
  const seed=isWall?0x74a91d:0x3c8f25;
  const randomForCell=(column,row)=>{
    const wrappedColumn=((column%4)+4)%4,wrappedRow=((row%rows)+rows)%rows;
    let state=(seed^Math.imul(wrappedColumn+1,0x45d9f3b)^Math.imul(wrappedRow+1,0x119de1f3))>>>0;
    return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  };
  for(let row=0;row<rows;row++){
    const offset=isWall&&row%2?cellW/2:0;
    for(let x=-cellW;x<size+cellW;x+=cellW){
      const localRandom=randomForCell(Math.round(x/cellW),row),sx=x+offset,sy=row*cellH,gap=isWall?4:7,inset=gap/2;
      const shade=Math.floor(localRandom()*15),x0=sx+inset,y0=sy+inset,w=cellW-gap,h=cellH-gap;
      const palette=isWall?[35+shade,34+shade,40+shade]:((Math.floor((x+128)/cellW)+row)%4===0?[63+shade,44+shade,52+shade]:[51+shade,53+shade,61+shade]);
      const stone=albedo.createLinearGradient(x0,y0,x0+w,y0+h);
      stone.addColorStop(0,`rgb(${palette[0]+12},${palette[1]+11},${palette[2]+12})`);
      stone.addColorStop(.5,`rgb(${palette[0]},${palette[1]},${palette[2]})`);
      stone.addColorStop(1,`rgb(${Math.max(0,palette[0]-10)},${Math.max(0,palette[1]-10)},${Math.max(0,palette[2]-9)})`);
      albedo.fillStyle=stone;albedo.fillRect(x0,y0,w,h);
      const relief=150+shade;
      const bevel=height.createLinearGradient(x0,y0,x0+w,y0+h);
      bevel.addColorStop(0,`rgb(${Math.min(225,relief+45)},${Math.min(225,relief+45)},${Math.min(225,relief+45)})`);
      bevel.addColorStop(.16,`rgb(${relief},${relief},${relief})`);
      bevel.addColorStop(1,`rgb(${relief-42},${relief-42},${relief-42})`);
      height.fillStyle=bevel;height.fillRect(x0,y0,w,h);
      const roughValue=isWall?217+Math.floor(localRandom()*18):122+Math.floor(localRandom()*20);
      roughness.fillStyle=`rgb(${roughValue},${roughValue},${roughValue})`;roughness.fillRect(x0,y0,w,h);
      albedo.strokeStyle=isWall?'rgba(7,8,11,.82)':'rgba(9,9,13,.9)';albedo.lineWidth=gap;albedo.strokeRect(sx+inset,sy+inset,w,h);
      height.strokeStyle='rgba(62,62,62,.95)';height.lineWidth=2;height.strokeRect(x0+.5,y0+.5,w-1,h-1);
      const pits=isWall?12:20;
      for(let i=0;i<pits;i++){
        const px=x0+4+localRandom()*Math.max(1,w-8),py=y0+4+localRandom()*Math.max(1,h-8),r=.7+localRandom()*2.2;
        albedo.fillStyle=localRandom()<.55?'rgba(5,6,8,.32)':'rgba(153,146,137,.12)';albedo.fillRect(px,py,r*1.7,r);
        height.fillStyle='rgba(48,48,48,.7)';height.fillRect(px,py,r*1.7,r);
      }
      if(!isWall){
        albedo.strokeStyle='rgba(151,111,55,.72)';albedo.lineWidth=2;albedo.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
        albedo.strokeStyle='rgba(207,164,92,.35)';albedo.lineWidth=1;albedo.strokeRect(sx+15.5,sy+15.5,cellW-31,cellH-31);
        height.strokeStyle='rgba(205,205,205,.95)';height.lineWidth=2;height.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
        roughness.strokeStyle='rgb(102,102,102)';roughness.lineWidth=2;roughness.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
        metalness.strokeStyle='rgb(210,210,210)';metalness.lineWidth=2;metalness.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
      }
    }
  }
  const drawGear=(cx,cy,r)=>{
    const trace=ctx=>{
      ctx.beginPath();
      for(let i=0;i<48;i++){
        const angle=i/48*Math.PI*2,phase=i%4,rad=r*(phase===1||phase===2?1.12:1);
        const px=cx+Math.cos(angle)*rad,py=cy+Math.sin(angle)*rad;
        if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.closePath();
    };
    trace(albedo);
    const bronze=albedo.createRadialGradient(cx-r*.4,cy-r*.45,r*.08,cx,cy,r*1.12);
    bronze.addColorStop(0,'#c2a06a');bronze.addColorStop(.35,'#907047');bronze.addColorStop(1,'#473421');
    albedo.fillStyle=bronze;albedo.fill();albedo.strokeStyle='#d0ad72';albedo.lineWidth=2;albedo.stroke();
    trace(height);height.fillStyle='#e1e1e1';height.fill();height.strokeStyle='#a6a6a6';height.lineWidth=2;height.stroke();
    trace(roughness);roughness.fillStyle='rgb(102,102,102)';roughness.fill();
    trace(metalness);metalness.fillStyle='rgb(220,220,220)';metalness.fill();
    for(let spoke=0;spoke<8;spoke++){
      const angle=spoke*Math.PI/4,x1=cx+Math.cos(angle)*r*.38,y1=cy+Math.sin(angle)*r*.38,x2=cx+Math.cos(angle)*r*.86,y2=cy+Math.sin(angle)*r*.86;
      albedo.beginPath();albedo.moveTo(x1,y1);albedo.lineTo(x2,y2);albedo.strokeStyle='#d2b17a';albedo.lineWidth=3;albedo.stroke();
      height.beginPath();height.moveTo(x1,y1);height.lineTo(x2,y2);height.strokeStyle='#e8e8e8';height.lineWidth=3;height.stroke();
      roughness.beginPath();roughness.moveTo(x1,y1);roughness.lineTo(x2,y2);roughness.strokeStyle='rgb(102,102,102)';roughness.lineWidth=3;roughness.stroke();
      metalness.beginPath();metalness.moveTo(x1,y1);metalness.lineTo(x2,y2);metalness.strokeStyle='rgb(220,220,220)';metalness.lineWidth=3;metalness.stroke();
    }
    [albedo,height,roughness,metalness].forEach(ctx=>{ctx.beginPath();ctx.arc(cx,cy,r*.27,0,Math.PI*2);});
    albedo.beginPath();albedo.arc(cx,cy,r*.27,0,Math.PI*2);albedo.fillStyle='#282321';albedo.fill();
    height.beginPath();height.arc(cx,cy,r*.27,0,Math.PI*2);height.fillStyle='#777777';height.fill();
    roughness.beginPath();roughness.arc(cx,cy,r*.27,0,Math.PI*2);roughness.fillStyle='rgb(217,217,217)';roughness.fill();
    metalness.beginPath();metalness.arc(cx,cy,r*.27,0,Math.PI*2);metalness.fillStyle='#000000';metalness.fill();
    albedo.beginPath();albedo.arc(cx,cy,r*.11,0,Math.PI*2);albedo.fillStyle='#b58c52';albedo.fill();
    height.beginPath();height.arc(cx,cy,r*.11,0,Math.PI*2);height.fillStyle='#d0d0d0';height.fill();
    roughness.beginPath();roughness.arc(cx,cy,r*.11,0,Math.PI*2);roughness.fillStyle='rgb(102,102,102)';roughness.fill();
    metalness.beginPath();metalness.arc(cx,cy,r*.11,0,Math.PI*2);metalness.fillStyle='rgb(220,220,220)';metalness.fill();
  };
  [[128,128],[384,128],[128,384],[384,384]].forEach(([x,y])=>drawGear(x,y,isWall?25:28));
  const heightPixels=height.getImageData(0,0,size,size).data,normalCanvas=document.createElement('canvas');
  normalCanvas.width=normalCanvas.height=size;
  const normalContext=normalCanvas.getContext('2d'),normalPixels=normalContext.createImageData(size,size),strength=isWall?1.05:1.2;
  const sample=(x,y)=>heightPixels[((((y+size)%size)*size)+((x+size)%size))*4]/255;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const dx=(sample(x+1,y)-sample(x-1,y))*strength,dy=(sample(x,y+1)-sample(x,y-1))*strength;
    let nx=-dx,ny=-dy,nz=1;const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=inv;ny*=inv;nz*=inv;
    const i=(y*size+x)*4;normalPixels.data[i]=Math.round((nx*.5+.5)*255);normalPixels.data[i+1]=Math.round((ny*.5+.5)*255);normalPixels.data[i+2]=Math.round((nz*.5+.5)*255);normalPixels.data[i+3]=255;
  }
  normalContext.putImageData(normalPixels,0,0);
  const makeTexture=(canvas,color=false)=>{
    const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;
    const maxAnisotropy=renderer&&renderer.capabilities?renderer.capabilities.getMaxAnisotropy():1;
    const profile=typeof getGraphicsProfile==='function'?getGraphicsProfile():null;
    texture.anisotropy=Math.max(1,Math.min(profile&&profile.anisotropy||1,maxAnisotropy||1));
    if(color&&THREE.sRGBEncoding!==undefined)texture.encoding=THREE.sRGBEncoding;
    else if(THREE.LinearEncoding!==undefined)texture.encoding=THREE.LinearEncoding;
    return texture;
  };
  return {map:makeTexture(albedoCanvas,true),normalMap:makeTexture(normalCanvas),roughnessMap:makeTexture(roughnessCanvas),metalnessMap:makeTexture(metalnessCanvas)};
}
function createCathedralPbrTextures(){
  if(!cathedralPbrTextureSets)cathedralPbrTextureSets={wall:createCathedralPbrTextureSet('wall'),floor:createCathedralPbrTextureSet('floor')};
  return cathedralPbrTextureSets;
}
function getCathedralPbrMaterials(){
  if(cathedralPbrMaterials)return cathedralPbrMaterials;
  const textures=createCathedralPbrTextures();
  const wall=new THREE.MeshStandardMaterial({color:0xffffff,map:textures.wall.map,normalMap:textures.wall.normalMap,
    normalScale:new THREE.Vector2(.58,.58),roughnessMap:textures.wall.roughnessMap,roughness:1,
    metalnessMap:textures.wall.metalnessMap,metalness:1});
  const floor=new THREE.MeshStandardMaterial({color:0xffffff,map:textures.floor.map,normalMap:textures.floor.normalMap,
    normalScale:new THREE.Vector2(.62,.62),roughnessMap:textures.floor.roughnessMap,roughness:1,
    metalnessMap:textures.floor.metalnessMap,metalness:1,side:THREE.DoubleSide});
  cathedralPbrMaterials={wall,floor};
  return cathedralPbrMaterials;
}
function releaseCathedralPbrSurfaceResources(){
  if(cathedralPbrTextureSets)Object.values(cathedralPbrTextureSets).forEach(set=>Object.values(set).forEach(texture=>texture&&texture.dispose()));
  cathedralPbrTextureSets=null;cathedralPbrMaterials=null;
}

function getLanternGlowMaterial(){
  if(lanternGlowMaterial) return lanternGlowMaterial;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(64,64,2,64,64,64);
  glow.addColorStop(0,'rgba(255,248,205,1)');
  glow.addColorStop(0.12,'rgba(255,205,112,.88)');
  glow.addColorStop(0.38,'rgba(214,111,39,.28)');
  glow.addColorStop(1,'rgba(132,45,14,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0,0,128,128);
  const texture = new THREE.CanvasTexture(canvas);
  if(THREE.sRGBEncoding !== undefined) texture.encoding = THREE.sRGBEncoding;
  lanternGlowMaterial = new THREE.SpriteMaterial({map:texture,color:0xffedc6,transparent:true,opacity:0.66,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  return lanternGlowMaterial;
}

function addCobblePatch(width,depth,cx,cz,y,ceiling=false,segmentSpacing=3,surfaceData=null){
  if(width<0.5 || depth<0.5) return;
  const surfaces=createSurfaceTextures();
  const palette=getLocationVisualPalette(currentLocation);
  const geo=new THREE.PlaneGeometry(width,depth,Math.max(1,Math.min(96,Math.ceil(width/segmentSpacing))),Math.max(1,Math.min(72,Math.ceil(depth/segmentSpacing))));
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++) pos.setZ(i,(Math.random()-0.5)*0.035);
  geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({
    color:ceiling?palette.ceiling:palette.floor,map:surfaces.floor,normalMap:surfaces.floorNormal,
    normalScale:new THREE.Vector2(0.52,0.52),roughnessMap:surfaces.floorRoughness,
    roughness:ceiling?0.93:0.84,metalness:ceiling?0.015:0.025,
    side:ceiling?THREE.DoubleSide:THREE.FrontSide
  });
  const floor=new THREE.Mesh(geo,mat);
  floor.rotation.x=-Math.PI/2;
  floor.position.set(cx,y,cz);
  floor.receiveShadow=true;
  floor.userData={isCeiling:ceiling,surfaceY:y,bounds:{minX:cx-width/2,maxX:cx+width/2,minZ:cz-depth/2,maxZ:cz+depth/2}};
  if(surfaceData)Object.assign(floor.userData,surfaceData);
  scene.add(floor); floorMeshes.push(floor);
}
