let _rafStarted = false;
let _pausedRenderAt=0;
let _staminaHudUpdateAt=0;
const _gameplayCameraLookTarget=new THREE.Vector3();
const _gameplayDesiredCamera=new THREE.Vector3();
const _gameplaySafeCamera=new THREE.Vector3();
const _gameplaySmoothedCamera=new THREE.Vector3();
const _gameplayFinalCamera=new THREE.Vector3();
function animate(){ if(_rafStarted) return; _rafStarted = true; loop(); }
function loop(){
  requestAnimationFrame(loop);
  const rawTime = Date.now()*0.001;
  if(!renderer || !scene || !camera || document.visibilityState==='hidden') return;
  updateFPSCounter(performance.now());
  updateGraphicsAutoQuality();
  if(gameMode===GameMode.PAUSED){
    const now=performance.now();
    if(now-_pausedRenderAt>=100){
      _pausedRenderAt=now;
      updateAltarFire(rawTime);updateLockOnButton();renderGameFrame();
    }
    return;
  }
  updateAltarFire(rawTime);
  if(gameMode!==GameMode.PLAYING) updateLockOnButton();

  if(gameMode === GameMode.MENU){
    menuOrbitTime += 0.003;
    const r = Math.max(6,hunterVisualHeight*1.5);
    camera.position.x = Math.sin(menuOrbitTime) * r;
    camera.position.z = Math.cos(menuOrbitTime) * r;
    camera.position.y = Math.max(3.2,hunterVisualHeight*0.85) + Math.sin(menuOrbitTime*0.7) * 0.5;
    camera.lookAt(0, Math.max(1.4,hunterVisualHeight*0.55), 0);
    if(hunter) hunter.rotation.y = Math.PI + menuOrbitTime * 0.3;
    if(hunterVisual) hunterVisual.position.y = hunterVisualBaseY + Math.sin(rawTime*1.7)*0.025;
    player.walkTime += 0.016*0.9; poseHunterModel('idle',rawTime); if(hunterMixer) hunterMixer.update(0.016);
    updateHunterRig(0.016,0);
    updateRain(dtGlobal());
    renderGameFrame();
    return;
  }
  let dt = 0.016 * player.timeScale;
  if(player.hitStop > 0){ player.hitStop -= 0.016; dt *= 0.15; }
  gameTime += dt;
  if(player.rallyTimer > 0){
    player.rallyTimer -= dt;
    if(player.rallyTimer <= 0){ player.rallyHp = 0; player.rallyMaxHp = 0; updateHUD(); }
  }
  if(player.beastMode){
    player.beastTimer -= dt;
    if(player.beastTimer <= 0){ player.beastMode = false; notify('BEAST MODE ENDED'); updateHUD(); }
  }
  if(player.frenzyActive){
    player.frenzyPulseTimer -= dt;
    if(player.frenzyPulseTimer <= 0){ player.frenzyActive = false; updateHUD(); }
  }
  if(player.firePaperTimer > 0){
    player.firePaperTimer -= dt;
    if(player.firePaperTimer <= 0) updateHUD();
  }
  if(player.comboTimer > 0){
    player.comboTimer -= dt;
    if(player.comboTimer <= 0){ player.comboCount = 0; updateCombo(); }
  }
  if(moveData.active){
    if(moveData.sprinting) player.sprintTime += dt; else player.sprintTime = 0;
  } else player.sprintTime = 0;

  if(gameMode === GameMode.DREAM){
    player.walkTime += moveData.active ? dt*5.2 : dt*0.9;
    poseHunterModel(moveData.active?'walk':'idle',rawTime);
    if(hunterMixer) hunterMixer.update(dt);
    const angle = rawTime*0.15;
    cameraAngle = angle;
    const dreamCameraDistance = getCameraDistance(8);
    const camX = hunter.position.x + Math.sin(angle)*dreamCameraDistance;
    const camZ = hunter.position.z + Math.cos(angle)*dreamCameraDistance;
    camera.position.x = lerp(camera.position.x,camX,0.05);
    camera.position.z = lerp(camera.position.z,camZ,0.05);
    camera.position.y = lerp(camera.position.y,hunter.position.y+Math.max(4.5,hunterVisualHeight*0.9),0.05);
    camera.lookAt(hunter.position.x,hunter.position.y+Math.max(1.5,hunterVisualHeight*0.55),hunter.position.z);
    const dreamRigStartX=hunter.position.x,dreamRigStartZ=hunter.position.z;
    if(moveData.active){
      const speed = 0.1;
      const sinAngle=Math.sin(cameraAngle),cosAngle=Math.cos(cameraAngle);
      const mx=(cosAngle*moveData.x+sinAngle*moveData.y)*speed;
      const mz=(-sinAngle*moveData.x+cosAngle*moveData.y)*speed;
      hunter.position.x = Math.max(-22,Math.min(22,hunter.position.x+mx));
      hunter.position.z = Math.max(-22,Math.min(22,hunter.position.z+mz));
      hunter.position.y=0;
      hunter.rotation.y = Math.atan2(mx,mz);
    }
    updateHunterRig(dt,dt>0?Math.hypot(hunter.position.x-dreamRigStartX,hunter.position.z-dreamRigStartZ)/dt:0);
    if(doll) doll.position.y = Math.sin(rawTime)*0.05;
    checkDollProximity();
    updateRain(dt);
    renderGameFrame();
    return;
  }
  if(gameMode !== GameMode.PLAYING){ renderGameFrame(); return; }
  if(player.isDead){ renderGameFrame(); return; }
  const hunterRigStartX=hunter.position.x,hunterRigStartZ=hunter.position.z;
  if(hunterVisual) hunterVisual.position.y = lerp(hunterVisual.position.y,hunterVisualBaseY,0.18);
  if(hunterMixer) hunterMixer.update(dt);
  if(!player.isAttacking && !player.isDodging && player.stamina < player.maxStamina){
    player.stamina = Math.min(player.maxStamina,player.stamina+0.9);
    if(rawTime-_staminaHudUpdateAt>=0.05||player.stamina>=player.maxStamina){
      _staminaHudUpdateAt=rawTime;
      updateHUD();
    }
  }
  if(player.lockedTarget && isLockOnTargetActive(player.lockedTarget)){
    const tp = player.lockedTarget.mesh?.position||player.lockedTarget;
    const dx = tp.x - hunter.position.x;
    const dz = tp.z - hunter.position.z;
    const targetAngle = Math.atan2(dx,dz);
    let diff = targetAngle - hunter.rotation.y;
    while(diff>Math.PI) diff -= Math.PI*2;
    while(diff<-Math.PI) diff += Math.PI*2;
    if(!player.isAttacking && !player.isDodging) hunter.rotation.y += diff*0.2;
  } else if(player.lockedTarget){
    player.lockedTarget = null;
  }
  if(stairFallAnimation){
    updateStairFallAnimation(dt);
  } else if(moveData.active && !player.isAttacking && !player.isDodging){
    const previousX=hunter.position.x,previousZ=hunter.position.z;
    const sprintMult = moveData.sprinting?1.7:1.0;
    let speed = 0.14*sprintMult;
    let speedGemBonus = 1.0;
    player.bloodGems.forEach(gem => { if(gem && gem.id === 'speed') speedGemBonus = 1.3; });
    speed *= speedGemBonus;
    const sinAngle=Math.sin(cameraAngle),cosAngle=Math.cos(cameraAngle);
    const mx=(cosAngle*moveData.x+sinAngle*moveData.y)*speed;
    const mz=(-sinAngle*moveData.x+cosAngle*moveData.y)*speed;
    const nx = hunter.position.x+mx;
    const nz = hunter.position.z+mz;
    if(!checkWall(nx,hunter.position.z,0.6,hunter.position.y,Math.min(8.6,hunterVisualHeight))) hunter.position.x = nx;
    if(!checkWall(hunter.position.x,nz,0.6,hunter.position.y,Math.min(8.6,hunterVisualHeight))) hunter.position.z = nz;
    updateHunterFloor(previousZ,previousX);
    updateStageLocationLabel(false);
    if(Math.hypot(mx,mz)>0.0001 && !player.lockedTarget) hunter.rotation.y = Math.atan2(mx,mz);
    player.walkTime += dt*(sprintMult>1.5?7.0:5.2);
    const wc = Math.sin(player.walkTime);
    if(hunterVisual){
      hunterVisual.position.y = lerp(hunterVisual.position.y,hunterVisualBaseY + Math.abs(wc)*0.022,0.16);
      hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,0.008+Math.abs(wc)*0.006,0.14);
    }
    hunterParts.leftLeg.rotation.x = wc*0.2*sprintMult;
    hunterParts.rightLeg.rotation.x = -wc*0.2*sprintMult;
    hunterParts.rightArm.rotation.x = -0.35 + wc*0.12*sprintMult;
    hunterParts.coatBack.rotation.x = 0.3 + wc*0.1*sprintMult;
    poseHunterModel(sprintMult>1.5?'run':'walk',rawTime);
    footstep(sprintMult > 1.5);
  } else if(player.isDodging){
    player.dodgeTime += dt;
    const dodgeDuration = player.dodgeType === 'quickstep' ? 0.4 : (player.dodgeType === 'roll' ? 0.7 : 0.5);
    if(player.dodgeTime < dodgeDuration){
      const previousX=hunter.position.x,previousZ=hunter.position.z;
      let speed = 0.3;
      if(player.dodgeType === 'roll') speed = 0.4;
      else if(player.dodgeType === 'quickstep') speed = 0.45;
      const nx = hunter.position.x + Math.sin(player.dodgeAngle)*speed;
      const nz = hunter.position.z + Math.cos(player.dodgeAngle)*speed;
      if(!checkWall(nx,nz,0.65,hunter.position.y,Math.min(8.6,hunterVisualHeight))){ hunter.position.x = nx; hunter.position.z = nz; updateHunterFloor(previousZ,previousX); updateStageLocationLabel(false); }
      const progress=Math.min(1,player.dodgeTime/dodgeDuration);
      hunter.rotation.x=0;
      if(!hunterRig){
        if(player.dodgeType==='roll') hunterMotionPivot.rotation.x=-Math.PI*2*progress;
        else if(player.dodgeType==='quickstep') hunterMotionPivot.rotation.z=Math.sin(progress*Math.PI)*(moveData.x<0?-0.14:0.14);
        else hunterMotionPivot.rotation.z=Math.sin(progress*Math.PI)*0.08;
      }
      poseHunterModel('dodge',rawTime);
    } else {
      player.isDodging = false;
      hunter.rotation.x = 0;
      if(hunterMotionPivot) hunterMotionPivot.rotation.set(0,0,0);
      if(player.attackBuffer){ player.attackBuffer = false; player.dodgeBuffer = true; setTimeout(()=>performAttack(0), 50); }
    }
  } else if(player.isAttacking){
    player.attackTime += dt;
    const t = player.attackTime;
    let attackSpeedMult = 1.0;
    player.bloodGems.forEach(gem => { if(gem && gem.id === 'speed') attackSpeedMult = 1.3; });
    const adjustedT = t * attackSpeedMult;
    const attack=player.currentAttack;
    const attackTimelineT=attack?adjustedT*0.85/attack.duration:adjustedT;
    if(attack && attackTimelineT>=attack.lungeStart && attackTimelineT<attack.lungeEnd && attack.lungeRemaining>0){
      const timelineStep=dt*attackSpeedMult*0.85/attack.duration;
      const step=Math.min(attack.lungeRemaining,attack.lungeDistance*timelineStep/(attack.lungeEnd-attack.lungeStart));
      const oldX=hunter.position.x,oldZ=hunter.position.z;
      const nx=oldX+Math.sin(attack.facingAngle)*step;
      const nz=oldZ+Math.cos(attack.facingAngle)*step;
      if(!checkWall(nx,oldZ,0.65,hunter.position.y,Math.min(8.6,hunterVisualHeight))) hunter.position.x=nx;
      if(!checkWall(hunter.position.x,nz,0.65,hunter.position.y,Math.min(8.6,hunterVisualHeight))) hunter.position.z=nz;
      const moved=Math.hypot(hunter.position.x-oldX,hunter.position.z-oldZ);
      attack.lungeRemaining=Math.max(0,attack.lungeRemaining-moved);
      if(moved>0){ updateHunterFloor(oldZ,oldX); updateStageLocationLabel(false); }
    }
    if(attack && attackTimelineT>=attack.activeStart && attackTimelineT<=attack.activeEnd) resolveAttackHits();
    if(attackTimelineT < 0.25){
      const p = attackTimelineT/0.25;
      hunterParts.torso.rotation.y = lerp(0,0.10,p);
      poseHunterModel('attack',rawTime,attackTimelineT);
      if(hunterVisual){ hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,0.08,0.2); hunterVisual.rotation.z=lerp(hunterVisual.rotation.z,-0.045,0.18); }
    } else if(attackTimelineT < 0.55){
      const p = (attackTimelineT-0.25)/0.3;
      hunterParts.torso.rotation.y = lerp(0.10,-0.10,p);
      poseHunterModel('attack',rawTime,attackTimelineT);
      if(hunterVisual){ hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,-0.11,0.25); hunterVisual.rotation.z=lerp(hunterVisual.rotation.z,(p-0.5)*0.08,0.22); }
    } else if(attackTimelineT < 0.85){
      const p = (attackTimelineT-0.55)/0.3;
      hunterParts.torso.rotation.y = lerp(-0.10,0,p);
      poseHunterModel('attack',rawTime,attackTimelineT);
      if(hunterVisual){ hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,0.025,0.16); hunterVisual.rotation.z=lerp(hunterVisual.rotation.z,0,0.16); }
    } else {
      player.isAttacking = false;
      player.currentAttack = null;
      hunterParts.rightArm.rotation.x = -0.35;
      hunterParts.leftArm.rotation.x = -0.35;
      hunterParts.torso.rotation.y = 0;
      if(player.attackBuffer){ player.attackBuffer = false; performAttack(0); }
    }
    if(player.currentAttack) poseFallbackHunterAttack(attackTimelineT);
  } else {
    player.walkTime += dt*0.9;
    const b = Math.sin(player.walkTime)*0.04;
    if(hunterVisual){
      hunterVisual.position.y=lerp(hunterVisual.position.y,hunterVisualBaseY+Math.sin(player.walkTime*0.7)*0.018,0.08);
      hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,0,0.12);
    }
    hunterParts.torso.position.y = 1.25+b;
    hunterParts.leftLeg.rotation.x = lerp(hunterParts.leftLeg.rotation.x,0,0.18);
    hunterParts.rightLeg.rotation.x = lerp(hunterParts.rightLeg.rotation.x,0,0.18);
    hunterParts.rightArm.rotation.x = lerp(hunterParts.rightArm.rotation.x,-0.35,0.18);
    hunterParts.leftArm.rotation.x = lerp(hunterParts.leftArm.rotation.x,-0.35,0.18);
    hunterParts.coatBack.rotation.x = lerp(hunterParts.coatBack.rotation.x,0.3,0.18);
    poseHunterModel('idle',rawTime);
  }
  const rigSpeed=dt>0?Math.hypot(hunter.position.x-hunterRigStartX,hunter.position.z-hunterRigStartZ)/dt:0;
  updateHunterRig(dt,rigSpeed);
  player.gunRecoil=Math.max(0,player.gunRecoil-dt);
  if(window.devSandboxActive&&typeof updateLevelSandbox==='function')updateLevelSandbox(dt);
  updateEnemies(dt,rawTime);
  updateLockOnButton();
  updateAmbientCreatures(rawTime);
  updateCathedralGroundTierAtmosphere(rawTime);
  updateStageMechanics(dt);
  checkLanternProximity();
  checkWorldInteractableProximity();
  checkBloodStainPickup();
  if(!window._minimapUpdateAt||rawTime-window._minimapUpdateAt>0.12){updateMinimap();window._minimapUpdateAt=rawTime;}
  for(let i = bloodParticles.length-1;i>=0;i--){
    const bp = bloodParticles[i];
    bp.life -= dt;
    if(bp.life<=0){ scene.remove(bp.mesh); disposeTransientEffectResources(bp.mesh); bloodParticles.splice(i,1); continue; }
    if(bp.pulse){
      const progress=1-bp.life/bp.maxLife;
      bp.mesh.scale.setScalar(0.45+progress*2.2);
      bp.mesh.material.opacity=(1-progress)*0.9;
      continue;
    }
    if(bp.fragments){
      bp.material.opacity=bp.life/bp.maxLife;
      for(const fragment of bp.fragments){
        const velocity=fragment.velocity;
        velocity.y-=7.5*dt;
        fragment.mesh.position.addScaledVector(velocity,dt);
        if(bp.mesh.position.y+fragment.mesh.position.y<0.04&&velocity.y<0){
          fragment.mesh.position.y=0.04-bp.mesh.position.y;
          velocity.y*=-0.22;velocity.x*=0.72;velocity.z*=0.72;
        }
        fragment.mesh.rotation.x+=fragment.spin.x*dt;
        fragment.mesh.rotation.y+=fragment.spin.y*dt;
        fragment.mesh.rotation.z+=fragment.spin.z*dt;
      }
      continue;
    }
    const pos = bp.mesh.geometry.attributes.position.array;
    for(let j=0;j<bp.velocities.length;j++){
      bp.velocities[j].y -= 0.025;
      pos[j*3] += bp.velocities[j].x;
      pos[j*3+1] += bp.velocities[j].y;
      pos[j*3+2] += bp.velocities[j].z;
    }
    bp.mesh.geometry.attributes.position.needsUpdate = true;
    bp.mesh.material.opacity = bp.life/bp.maxLife;
  }
  for(let i = attackTrails.length-1;i>=0;i--){
    const t = attackTrails[i];
    t.life -= dt;
    if(t.life <= 0){
      scene.remove(t.mesh);
      if(t.light) scene.remove(t.light);
      disposeTransientEffectResources(t.mesh);
      attackTrails.splice(i,1);
      continue;
    }
    t.mesh.material.opacity = (t.life/t.maxLife) * (t.isFire ? 0.75 : 0.85);
    if(t.isFire) t.mesh.scale.setScalar(1 + (1-t.life/t.maxLife) * 0.5);
  }
  for(let i = parryIndicators.length-1;i>=0;i--){
    const p = parryIndicators[i];
    p.life -= dt;
    if(p.life <= 0){ scene.remove(p.mesh); disposeTransientEffectResources(p.mesh); parryIndicators.splice(i,1); continue; }
    p.mesh.material.opacity = p.life/p.maxLife;
    p.mesh.rotation.z += 0.1;
  }
  for(let i = toolProjectiles.length-1;i>=0;i--){
    const p = toolProjectiles[i];
    p.life -= dt;
    p.mesh.position.x += p.velocity.x;
    p.mesh.position.y += p.velocity.y;
    p.mesh.position.z += p.velocity.z;
    p.velocity.y -= 0.01;
    if(p.life <= 0 || p.mesh.position.y < 0){
      if(p.type === 'molotov') explodeMolotov(p.mesh.position);
      scene.remove(p.mesh);
      disposeTransientEffectResources(p.mesh);
      toolProjectiles.splice(i,1);
      continue;
    }
    for(const e of enemies){
      const dx=e.mesh.position.x-p.mesh.position.x,dy=e.mesh.position.y-p.mesh.position.y,dz=e.mesh.position.z-p.mesh.position.z;
      const hitRadius=e.radius+0.3;
      if(dx*dx+dy*dy+dz*dz < hitRadius*hitRadius){
        if(p.type === 'molotov'){
          explodeMolotov(p.mesh.position);
        } else if(p.type === 'knife'){
          e.hp -= 25;
          spawnDmg(e.mesh.position.clone().setY(2), 25, 'normal');
          if(e.hp <= 0) killEnemy(e);
        }
        scene.remove(p.mesh);
        disposeTransientEffectResources(p.mesh);
        toolProjectiles.splice(i,1);
        break;
      }
    }
  }
  updateRain(dt);
  dustMotes.forEach(d=>{
    d.mesh.position.x += d.vx*dt*60;
    d.mesh.position.y += d.vy*dt*60;
    d.mesh.position.z += d.vz*dt*60;
    d.mesh.position.x += Math.sin(rawTime + d.phase)*0.005;
    if(d.mesh.position.y > 7) d.mesh.position.y = 0.5;
    d.mesh.material.opacity = 0.25 + Math.sin(rawTime*2 + d.phase)*0.15;
  });
  lanterns.forEach(l=>{
    const flicker = Math.sin(rawTime*8+l.mesh.position.x*1.7+l.mesh.position.z*0.8);
    l.light.intensity = l.baseIntensity + flicker*0.85;
    if(l.glow) l.glow.material.opacity = 0.62 + flicker*0.06;
  });
  if(bloodStainMesh) bloodStainMesh.rotation.y += dt * 0.5;
  const shakeX = (Math.random()-0.5)*player.screenShake;
  const shakeY = (Math.random()-0.5)*player.screenShake;
  player.screenShake *= 0.88;
  if(player.screenShake < 0.005) player.screenShake = 0;
  const camDistance=getCameraDistance();
  const lookTarget=_gameplayCameraLookTarget.set(hunter.position.x,hunter.position.y+Math.max(2.4,hunterVisualHeight*0.55),hunter.position.z);
  const desiredCamera=_gameplayDesiredCamera.set(
    hunter.position.x+Math.sin(cameraAngle)*camDistance+shakeX,
    hunter.position.y+cameraHeight+shakeY,
    hunter.position.z+Math.cos(cameraAngle)*camDistance+shakeX
  );
  const safeCamera=getCameraSafePosition(lookTarget,desiredCamera,_gameplaySafeCamera);
  const smoothedCamera=_gameplaySmoothedCamera.set(
    lerp(camera.position.x,safeCamera.x,0.18),
    lerp(camera.position.y,safeCamera.y,0.15),
    lerp(camera.position.z,safeCamera.z,0.18)
  );
  camera.position.copy(getCameraSafePosition(lookTarget,smoothedCamera,_gameplayFinalCamera));
  camera.lookAt(lookTarget);
  updateCameraWallCutout(camera.position,lookTarget,safeCamera.distanceTo(lookTarget)+0.75<desiredCamera.distanceTo(lookTarget));
  renderGameFrame();
}
