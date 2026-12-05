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

