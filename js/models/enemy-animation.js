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

function setPaladinAnimation(enemy, force=false){
  if(!enemy.modelMixer||!enemy.modelClips||!enemy.modelClips.length)return;
  const standing=enemy.modelClips.find(clip=>/standing[_ ]up/i.test(clip.name));
  const attack=enemy.modelClips.find(clip=>/great[_ ]sword.*attack/i.test(clip.name));
  if(!standing)return;
  let clip=standing,key=enemy.modelAwakened?(enemy.modelHasStoodOnce?'stand':'stand_up'):'sit';
  let duration=standing.duration;
  if(enemy.state==='attack'&&attack){
    clip=attack;key='attack:'+enemy.lastAttackStartTime;duration=(enemy.attackWindup||0.55)+0.6;
  }
  if(!force&&enemy.modelActionKey===key)return;
  const next=enemy.modelMixer.clipAction(clip),previous=enemy.modelCurrentAction;
  next.reset();next.enabled=true;next.setLoop(THREE.LoopOnce,1);next.clampWhenFinished=true;
  if(key==='sit'){next.time=0;next.paused=true;}
  else if(key==='stand'){next.time=clip.duration;next.paused=true;}
  else {next.paused=false;next.timeScale=Math.max(0.1,clip.duration/Math.max(duration,0.25));}
  next.play();
  if(previous&&previous!==next)previous.crossFadeTo(next,key.indexOf('attack:')===0?0.1:0.16,false);
  enemy.modelCurrentAction=next;enemy.modelActionKey=key;enemy.modelActionName=clip.name;
}

function collectPaladinMotionBones(root){
  const bones={};
  root.traverse(node=>{
    if(!node.isBone)return;
    const name=(node.name||'').toLowerCase().replace(/^mixamorig/,'').replace(/[^a-z0-9]/g,'');
    if(name==='leftupleg')bones.leftThigh=node;
    else if(name==='rightupleg')bones.rightThigh=node;
    else if(name==='leftleg')bones.leftShin=node;
    else if(name==='rightleg')bones.rightShin=node;
    else if(name==='leftfoot')bones.leftFoot=node;
    else if(name==='rightfoot')bones.rightFoot=node;
    else if(name==='leftarm')bones.leftArm=node;
    else if(name==='rightarm')bones.rightArm=node;
  });
  Object.keys(bones).forEach(key=>{bones[key].userData.paladinWalkBaseRotation=bones[key].rotation.clone();});
  return bones;
}

function applyPaladinWalkMotion(enemy,time){
  const bones=enemy.paladinMotionBones;
  if(!bones||!enemy.modelHasStoodOnce||enemy.state==='attack')return;
  const moving=enemy.state==='chase'||enemy.state==='returning';
  Object.keys(bones).forEach(key=>bones[key].rotation.copy(bones[key].userData.paladinWalkPoseRotation||bones[key].userData.paladinWalkBaseRotation));
  if(!moving)return;
  const phase=time*7.5+(enemy.animPhase||0),swing=Math.sin(phase),opposite=-swing;
  if(bones.leftThigh)bones.leftThigh.rotation.x+=0.22*swing;
  if(bones.rightThigh)bones.rightThigh.rotation.x+=0.22*opposite;
  if(bones.leftShin)bones.leftShin.rotation.x+=0.18*Math.max(0,-swing);
  if(bones.rightShin)bones.rightShin.rotation.x+=0.18*Math.max(0,-opposite);
  if(bones.leftFoot)bones.leftFoot.rotation.x-=0.08*swing;
  if(bones.rightFoot)bones.rightFoot.rotation.x-=0.08*opposite;
  if(bones.leftArm)bones.leftArm.rotation.x-=0.10*swing;
  if(bones.rightArm)bones.rightArm.rotation.x-=0.10*opposite;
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
