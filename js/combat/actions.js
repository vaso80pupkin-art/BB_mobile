function cancelMoveStickForAction(){
  if(typeof moveData.cancel==='function') moveData.cancel();
  else { moveData.active=false; moveData.x=0; moveData.y=0; }
  player.sprintTime=0;
}

const TRICK_WEAPON_PROFILES = [
  {
    damage:1.0, range:1.0, resetAfter:1.15,
    moves:[
      {name:'Рубящий удар', damage:0.96, range:0.92, angle:1.0, duration:0.78, activeStart:0.27, activeEnd:0.47, lunge:0.18},
      {name:'Обратный взмах', damage:1.04, range:1.0, angle:1.22, duration:0.82, activeStart:0.28, activeEnd:0.50, lunge:0.24},
      {name:'Тяжёлый завершающий удар', damage:1.22, range:1.08, angle:1.34, duration:0.94, activeStart:0.31, activeEnd:0.54, lunge:0.34}
    ]
  },
  {
    damage:0.95, range:1.1, resetAfter:1.25,
    moves:[
      {name:'Укол пилы-копья', damage:1.0, range:1.04, angle:0.72, duration:0.91, activeStart:0.32, activeEnd:0.52, lunge:0.46},
      {name:'Размашистый взмах', damage:1.08, range:0.98, angle:1.42, duration:0.86, activeStart:0.28, activeEnd:0.51, lunge:0.27},
      {name:'Длинный завершающий укол', damage:1.24, range:1.12, angle:0.66, duration:1.0, activeStart:0.34, activeEnd:0.58, lunge:0.54}
    ]
  }
];
let weaponComboIndex=0, weaponComboLastTime=-Infinity;
function performAttack(chargeDur=0){
  if(window.Tutorial&&!Tutorial.isInputAllowed('attack'))return;
  if(stairFallAnimation || player.isAttacking || player.stamina < 18) return;
  if(player.weaponDurability <= 0){ notify('ОРУЖИЕ СЛОМАНО — ПОЧИНИТЕ В МАСТЕРСКОЙ'); return; }
  const running = moveData.sprinting;
  const isCharged = chargeDur >= 1.5;
  const isHeavy = chargeDur > 0.7 || isCharged;
  const cost = isHeavy ? 40 : 20;
  if(player.stamina < cost) return;
  let attackType = 'normal', dmgMult = 1.0, range = 6.0, angle = Math.PI * 0.50;
  if(isCharged){ attackType = 'charged'; dmgMult = 3.0; range = 7.5; angle = Math.PI * 0.65; }
  else if(player.dodgeBuffer && gameTime - player.lastActionTime < 0.3 && player.lastAction === 'roll'){ attackType = 'roll'; dmgMult = 1.6; range = 6.5; angle = Math.PI * 0.58; }
  else if(player.dodgeBuffer && player.lastAction === 'backstep'){ attackType = 'backstep'; dmgMult = 1.4; range = 6.5; angle = Math.PI * 0.48; }
  else if(running && player.sprintTime > 0.5){ attackType = 'sprint'; dmgMult = 1.6; range = 6.8; }
  else if(isHeavy){ attackType = 'heavy'; dmgMult = 2.8; range = 7.0; angle = Math.PI * 0.62; }
  if(player.transformAttackBuffer > 0){ attackType = 'transform'; dmgMult *= 1.4; range += 0.5; player.transformAttackBuffer = 0; }
  const weaponProfile=TRICK_WEAPON_PROFILES[player.weaponMode]||TRICK_WEAPON_PROFILES[0];
  if(gameTime-weaponComboLastTime>weaponProfile.resetAfter) weaponComboIndex=0;
  const comboIndex=weaponComboIndex%weaponProfile.moves.length;
  const comboMove=weaponProfile.moves[comboIndex];
  weaponComboIndex=(comboIndex+1)%weaponProfile.moves.length;
  weaponComboLastTime=gameTime;
  dmgMult*=weaponProfile.damage*comboMove.damage;
  range*=weaponProfile.range*comboMove.range;
  angle=Math.min(Math.PI*0.95,angle*comboMove.angle);
  const hasMoveHeading=moveData.active&&Math.hypot(moveData.x,moveData.y)>0.16;
  if(!hasMoveHeading && player.lockedTarget && isLockOnTargetActive(player.lockedTarget)){
    const t = player.lockedTarget.mesh?.position||player.lockedTarget;
    hunter.rotation.y = Math.atan2(t.x - hunter.position.x, t.z - hunter.position.z);
  } else if(!hasMoveHeading){
    hunter.rotation.y = Math.atan2(-Math.sin(cameraAngle), -Math.cos(cameraAngle));
  }
  player.attackFacing = hunter.rotation.y;
  player.attackHand=player.attackHand===0?1:0;
  cancelMoveStickForAction();
  player.isAttacking = true; player.attackTime = 0;
  player.stamina -= cost;
  const skillBonus = 1 + player.stats.skl*0.03;
  const strBonus = 1 + player.stats.str*0.03;
  let gemBonus = 1.0;
  player.bloodGems.forEach(gem => { if(gem && gem.id === 'damage') gemBonus += 0.2; });
  player.currentAttack = {
    isHeavy, running, attackType, isCharged,
    weaponMode:player.weaponMode, comboIndex, comboName:comboMove.name,
    duration:comboMove.duration, activeStart:comboMove.activeStart, activeEnd:comboMove.activeEnd,
    lungeStart:0.25, lungeEnd:0.55,
    attackRange: range,
    attackAngle: angle,
    dmgMult: dmgMult * gemBonus * (player.beastMode ? 1.5 : 1) * (player.firePaperTimer > 0 ? 1.3 : 1),
    dmgBonus: player.stats.str*strBonus*0.5 + player.stats.skl*skillBonus*0.5,
    facingAngle:player.attackFacing, attackHand:player.attackHand,
    lungeDistance:attackType==='sprint'?0.78:comboMove.lunge,
    lungeRemaining:attackType==='sprint'?0.78:comboMove.lunge,
    durabilityConsumed: false,
    hitEnemies: new Set(), hitEnv: new Set()
  };
  if(attackType === 'charged') sfx('heavy');
  else if(attackType === 'roll' || attackType === 'heavy') sfx('heavy');
  else sfx('slash');
  spawnAttackTrail();
  if(isHeavy || attackType === 'roll' || attackType === 'sprint' || isCharged) player.screenShake = isCharged ? 0.5 : 0.35;
  if(isCharged) notify('⚡ CHARGED ATTACK! ⚡');
  else if(attackType === 'roll') notify('ROLL ATTACK!');
  else if(attackType === 'backstep') notify('BACKSTEP ATTACK!');
  else if(attackType === 'sprint') notify('SPRINT ATTACK!');
  else if(attackType === 'transform') notify('TRANSFORM ATTACK!');
  else if(attackType === 'heavy') notify('HEAVY SLASH!');
  player.dodgeBuffer = false;
  player.lastAction = 'attack';
  player.lastActionTime = gameTime;
  player.beastCharge = Math.min(100, player.beastCharge + 10);
  updateHUD();
}
function resolveAttackHits(){
  if(!player.currentAttack || !hunter) return;
  const ca = player.currentAttack;
  damageBreakableBarrelsFromMelee(ca);
  damageBreakableBarrier(ca);
  damageChapelMoonBreach(ca);
  damageChapelBossExitBreach(ca);
  breakCathedralRockClusterFromMelee(ca);
  const pAng = ca.facingAngle ?? hunter.rotation.y;
  const weaponBonus = 1 + player.weaponLevel * 0.08;
  const insightBonus = 1 + player.insight * 0.02;
  let critBonus = 1.0;
  player.bloodGems.forEach(gem => { if(gem && gem.id === 'crit') critBonus += 0.5; });
  enemies.slice().forEach(enemy=>{
    if(ca.hitEnemies.has(enemy)||enemy.hp<=0) return;
    if(Math.abs(enemy.mesh.position.y-hunter.position.y)>FLOOR_HEIGHT*0.4) return;
    const dx = enemy.mesh.position.x - hunter.position.x;
    const dz = enemy.mesh.position.z - hunter.position.z;
    const d = Math.sqrt(dx*dx+dz*dz);
    const maxRange = ca.attackRange + enemy.radius;
    if(d > maxRange) return;
    if(d < 0.3) return;
    const ang = Math.atan2(dx, dz);
    let diff = ang - pAng;
    while(diff>Math.PI) diff -= Math.PI*2;
    while(diff<-Math.PI) diff += Math.PI*2;
    if(Math.abs(diff) < ca.attackAngle/2){
      ca.hitEnemies.add(enemy);
      discoverBestiary(enemy.type === 'boss' ? enemy.name : enemy.type);
      const isVisceral = enemy.stunned > 0 && d < 4.0;
      const isRiposte = enemy.stunned > 0;
      const enemyFacing = enemy.mesh.rotation.y;
      let backDiff = ang - (enemyFacing + Math.PI);
      while(backDiff>Math.PI) backDiff -= Math.PI*2;
      while(backDiff<-Math.PI) backDiff += Math.PI*2;
      const isBackstab = Math.abs(backDiff) < Math.PI/3 && !enemy.detected;
      let dmgMult = ca.dmgMult, dmgType = 'normal';
      if(ca.isCharged){ dmgMult *= 1.5; dmgType = 'crit'; sfx('crit'); }
      else if(isVisceral){ dmgMult *= 4 * critBonus; sfx('visceral'); dmgType = 'visceral'; notify('VISCERAL ATTACK!'); }
      else if(isRiposte){ dmgMult *= 3 * critBonus; sfx('crit'); dmgType = 'crit'; }
      else if(isBackstab && ca.isHeavy){ dmgMult *= 5 * critBonus; sfx('visceral'); dmgType = 'visceral'; notify('CHARGED BACKSTAB!'); }
      else if(isBackstab){ dmgMult *= 2.5 * critBonus; sfx('hit'); dmgType = 'backstab'; notify('BACKSTAB!'); }
      else if(ca.isHeavy) { sfx('heavy'); dmgType = 'heavy'; }
      else sfx('hit');
      const dmg = (25 + player.stats.str + player.stats.skl + Math.random()*10) * dmgMult * weaponBonus * insightBonus;
      enemy.hp -= dmg;
      // Прежняя стоимость взмаха списывается только при первом попадании по врагу.
      if(!ca.durabilityConsumed){
        player.weaponDurability = Math.max(0, player.weaponDurability - (ca.isHeavy ? 2 : 1));
        ca.durabilityConsumed = true;
        updateHUD();
      }
      player.comboCount++; player.comboTimer = 2.5; updateCombo();
      if(player.rallyHp > 0) recoverFromRally();
      player.hitStop = isVisceral||isBackstab?0.15:(ca.isHeavy?0.1:0.05);
      player.screenShake = Math.max(player.screenShake, isVisceral?0.5:(ca.isHeavy?0.3:0.1));
      const hitPos = enemy.mesh.position.clone();
      hitPos.y += enemy.type==='boss'?4:1.5;
      spawnDmg(hitPos,dmg,dmgType);
      spawnBlood(hitPos, isVisceral?40:(ca.isHeavy?25:15));
      if(isVisceral||isRiposte) enemy.stunned = 0;
      if(enemy.type==='boss' && !player.seenBosses[enemy.name]){
        player.seenBosses[enemy.name] = true;
        player.insight += 1;
        sfx('insight');
        notify('+1 👁 ПРОНИЦАТЕЛЬНОСТЬ');
        if(player.insight >= 5) unlockAchievement('insight_5');
        updateHUD();
      }
      if(enemy.type==='boss'){
        const pct = (enemy.hp/enemy.maxHp)*100;
        $('bossFill').style.width = pct+'%';
        if(pct<50 && !enemy.phase2){
          enemy.phase2 = true;
          enemy.speed *= 1.5; enemy.cooldown *= 0.7;
          if(enemy.material) enemy.material.emissive.setHex(0x440000);
          sfx('roar'); notify('БОСС В ЯРОСТИ!');
        }
      }
      if(enemy.hp<=0) killEnemy(enemy);
    }
  });
}
function killEnemy(enemy){
  if(!enemy || enemy._defeated) return;
  enemy._defeated=true;
  if(enemy.modelMixer){ enemy.modelMixer.stopAllAction(); enemy.modelMixer.uncacheRoot(enemy.modelRoot||enemy.mesh); }
  if(enemy.hpBar){ scene.remove(enemy.hpBar.bg); scene.remove(enemy.hpBar.fill); }
  scene.remove(enemy.mesh);
  disposeWorldObjectResources(enemy.mesh,collectSharedWorldResources(),{geometries:new Set(),materials:new Set()});
  enemy.modelMixer=null;enemy.modelRoot=null;enemy.modelContainer=null;enemy.proceduralRig=null;
  enemies = enemies.filter(e=>e!==enemy);
  player.echoes += enemy.echoes;
  player.kills++;
  if(player.kills >= 50) unlockAchievement('slayer');
  if(player.kills === 1) unlockAchievement('first_kill');
  if(enemy.type === 'boss'){
    player.bossesKilled++;
    player.insight += 1;
    sfx('insight');
    notify('+1 👁 ПРОНИЦАТЕЛЬНОСТЬ');
    unlockAchievement('first_boss');
    if(window.devSandboxActive){
      if(typeof onDevSandboxBossDefeated==='function')onDevSandboxBossDefeated(enemy);
    } else {
      if(currentLocation===0) campaignProgress.cityBoss=true;
      else if(currentLocation===1) campaignProgress.buildingBoss=true;
      else if(currentLocation===2) campaignProgress.mountainBoss=true;
      else if(currentLocation===3) campaignProgress.castleBoss=true;
      if(stageBossRoutesEnabled&&stageRouteExit){
        if(!campaignProgress.stageBossRoutes)campaignProgress.stageBossRoutes={};
        campaignProgress.stageBossRoutes[currentLocation]={branch:stageRouteBranch,arena:{...stageRouteExit},
          spawn:stageBossSpawnPosition?{x:stageBossSpawnPosition.x,z:stageBossSpawnPosition.z,y:stageBossSpawnPosition.y}:null,defeated:true};
      }
      player.unlockedLocations=Math.max(player.unlockedLocations,Math.min(4,currentLocation+2));
      if(typeof spawnStageBossCampaignExit==='function')spawnStageBossCampaignExit();
    }
    SaveSystem.save();
  }
  const shardChance = enemy.type === 'boss' ? 1.0 : 0.15;
  if(Math.random() < shardChance){
    const shardAmount = enemy.type === 'boss' ? 3 : 1;
    player.bloodShards += shardAmount;
    sfx('shard');
    notify('+'+shardAmount+' 💎 КРОВАВЫЙ ОСКОЛОК');
  }
  updateHUD();
  if(enemy.type==='boss'){ showSpecialMessage('PREY SLAUGHTERED', 3500); sfx('roar'); }
  else notify('ВРАГ УБИТ');
  if(Math.random()<0.3 && enemy.type!=='boss'){
    const vialGain=addVials(1);
    if(vialGain.rejected) notify('СКЛАД ПЕРЕПОЛНЕН — ФЛАКОН НЕ ПРИНЯТ');
    else if(vialGain.stored) notify('+1 ФЛАКОН · НА СКЛАД');
    updateHUD();
  }
  if(player.lockedTarget===enemy){ player.lockedTarget = null; }
  if(enemy.type==='boss'){
    $('bossWrap').classList.remove('show');
    if(!window.devSandboxActive&&currentLocation===LOCATIONS.length-1){
      completionTime=gameTime;
      if(selectedDifficulty==='normal')unlockAchievement('complete_normal');
      else if(selectedDifficulty==='hard')unlockAchievement('complete_hard');
      showCompletionSummary();
    }
    if(!window.devSandboxActive){
      const defeatedLocation=currentLocation;
      setTimeout(()=>{
        if(currentLocation!==defeatedLocation) return;
        notify(currentLocation===LOCATIONS.length-1?'ВЫХОД NG+ ОТКРЫТ У АРЕНЫ':'ИЩИТЕ ВЫХОД У АРЕНЫ БОССА');
      },4000);
    }
  }
  SaveSystem.save();
}
function showCompletionSummary(){
  const overlay=$('completionOverlay');
  if(!overlay)return;
  $('completionDifficulty').textContent=getDifficultyConfig().label;
  $('completionTime').textContent=formatPlayTime(completionTime??gameTime);
  $('completionKills').textContent=player.kills;
  $('completionDeaths').textContent=player.deaths;
  overlay.hidden=false;
}
function hideCompletionSummary(){
  const overlay=$('completionOverlay');
  if(overlay)overlay.hidden=true;
}
function performDodge(){
  if(window.Tutorial&&!Tutorial.isInputAllowed('dodge'))return;
  if(stairFallAnimation||player.isDodging||player.stamina<25) return;
  const moving = moveData.active && (Math.abs(moveData.x)>0.1 || Math.abs(moveData.y)>0.1);
  player.isDodging = true; player.dodgeTime = 0;
  player.stamina -= 25;
  if(player.lockedTarget && moving) player.dodgeType = 'quickstep';
  else if(moving) player.dodgeType = 'roll';
  else player.dodgeType = 'step';
  if(moving){
    const fwd = new THREE.Vector3(-Math.sin(cameraAngle),0,-Math.cos(cameraAngle));
    const right = new THREE.Vector3(Math.cos(cameraAngle),0,-Math.sin(cameraAngle));
    const dirX = right.x*moveData.x + fwd.x*(-moveData.y);
    const dirZ = right.z*moveData.x + fwd.z*(-moveData.y);
    player.dodgeAngle = Math.atan2(dirX,dirZ);
  } else {
    player.dodgeAngle = Math.atan2(Math.sin(cameraAngle+Math.PI),Math.cos(cameraAngle+Math.PI));
  }
  player.invincible = true;
  if(player.dodgeType==='roll') hunter.rotation.y=player.dodgeAngle;
  player.lastAction = player.dodgeType === 'step' ? 'backstep' : 'roll';
  player.lastActionTime = gameTime;
  let perfect = false;
  enemies.forEach(e=>{
    const d = hunter.position.distanceTo(e.mesh.position);
    if(d < e.attackRange + 1 && e.state === 'attack' && e.stateTime < 0.2 && e.stateTime > 0) perfect = true;
  });
  if(perfect){
    perfectDodgeFlash(); sfx('perfect');
    player.timeScale = 0.3;
    notify('PERFECT DODGE!');
    setTimeout(()=>player.timeScale = 1, 500);
    player.stamina = Math.min(player.maxStamina, player.stamina + 15);
    player.beastCharge = Math.min(100, player.beastCharge + 15);
    perfectDodgeCount++;
    if(perfectDodgeCount >= 10) unlockAchievement('perfect_dodge');
  }
  setTimeout(()=>player.invincible = false, player.dodgeType === 'quickstep' ? 500 : 700);
  rollSound();
  updateHUD();
}
// Разрушение вызывается только при подтверждённом ударе или выстреле, не при загрузке мира.
const CATHEDRAL_ROCK_BREAK_POINT=new THREE.Vector3(0,0.6,-24.1);
const CATHEDRAL_ROCK_GROUP_ID=822,CATHEDRAL_ROCK_MESH_ID=824;
function getCathedralRockClusterRoot(){
  const entry=envObjects.find(item=>item.mesh?.userData?.generatedAsset==='cathedral_ground_slice.glb');
  return entry&&entry.mesh;
}
function destroyCathedralRockCluster(){
  const root=getCathedralRockClusterRoot();
  if(!root||root.userData.rockClusterBroken)return false;
  root.updateMatrixWorld(true);
  let exactGroup=null;
  root.traverse(object=>{
    if(object!==root&&object.isGroup&&object.id===CATHEDRAL_ROCK_GROUP_ID&&new THREE.Box3().setFromObject(object).distanceToPoint(CATHEDRAL_ROCK_BREAK_POINT)<=1.5)exactGroup=object;
  });
  const targets=exactGroup?[exactGroup]:[];
  if(!exactGroup)root.traverse(object=>{
    if(!object.isMesh||!object.visible||(!/(rock|stone|boulder)/i.test(object.name||'')&&object.id!==CATHEDRAL_ROCK_MESH_ID))return;
    if(new THREE.Box3().setFromObject(object).distanceToPoint(CATHEDRAL_ROCK_BREAK_POINT)<=1.5)targets.push(object);
  });
  root.userData.rockClusterBroken=true;
  const detached=root.userData.detachedRockMeshes||(root.userData.detachedRockMeshes=[]);
  targets.forEach(object=>{if(object.parent){object.parent.remove(object);detached.push(object);}});
  spawnRockFragments(CATHEDRAL_ROCK_BREAK_POINT,8);
  spawnBlood(CATHEDRAL_ROCK_BREAK_POINT,10,0x68747a);
  sfx('break');
  spawnChest(CATHEDRAL_ROCK_BREAK_POINT.x,CATHEDRAL_ROCK_BREAK_POINT.z,0,{type:'hp',amount:10});
  player.screenShake=Math.max(player.screenShake,0.3);
  notify('КАМНИ РАЗРУШЕНЫ — НАЙДЕН СУНДУК');
  return true;
}
function breakCathedralRockClusterFromPistol(pAng){
  if(gameMode!==GameMode.PLAYING||currentLocation!==2||!scene||!hunter)return false;
  const dx=CATHEDRAL_ROCK_BREAK_POINT.x-hunter.position.x,dz=CATHEDRAL_ROCK_BREAK_POINT.z-hunter.position.z;
  const dy=CATHEDRAL_ROCK_BREAK_POINT.y-(hunter.position.y+0.6),sin=Math.sin(pAng),cos=Math.cos(pAng);
  const along=dx*sin+dz*cos,missX=dx-sin*along,missZ=dz-cos*along;
  if(along<=0||along>22||missX*missX+dy*dy+missZ*missZ>2.25)return false;
  return destroyCathedralRockCluster();
}
function breakCathedralRockClusterFromMelee(attack){
  if(gameMode!==GameMode.PLAYING||currentLocation!==2||!scene||!hunter||!attack?.hitEnv)return false;
  const hitKey='cathedral-rock-cluster';
  if(attack.hitEnv.has(hitKey))return false;
  const dx=CATHEDRAL_ROCK_BREAK_POINT.x-hunter.position.x,dz=CATHEDRAL_ROCK_BREAK_POINT.z-hunter.position.z;
  if(Math.hypot(dx,dz)>attack.attackRange+1.5||Math.abs(hunter.position.y-CATHEDRAL_ROCK_BREAK_POINT.y)>2.5)return false;
  let diff=Math.atan2(dx,dz)-(attack.facingAngle??hunter.rotation.y);
  while(diff>Math.PI)diff-=Math.PI*2;
  while(diff<-Math.PI)diff+=Math.PI*2;
  if(Math.abs(diff)>Math.max(attack.attackAngle/2,0.6))return false;
  attack.hitEnv.add(hitKey);
  return destroyCathedralRockCluster();
}
function performPistolShot(){
  if(gameMode!==GameMode.PLAYING||stairFallAnimation||player.stamina<12) return;
  if(player.bullets <= 0){ sfx('empty'); notify('НЕТ ПАТРОНОВ'); return; }
  player.stamina -= 12; player.bullets--; updateHUD();
  startHunterRigAction('shoot',0.3);
  player.gunRecoil=0.22;
  sfx('gun');
  hunterParts.leftArm.rotation.x = -1.1;
  setTimeout(()=>hunterParts.leftArm.rotation.x = 0,300);
  const pAng = hunter.rotation.y;
  damageBreakableBarrelFromPistol(pAng);
  breakCathedralRockClusterFromPistol(pAng);
  breakStreetCourtRockBarrierFromPistol(pAng);
  if(currentLocation===2 && !campaignProgress.castleChainShot && chainTarget){
    const dx=chainTarget.x-hunter.position.x,dz=chainTarget.z-hunter.position.z,d=Math.hypot(dx,dz);
    let diff=Math.atan2(dx,dz)-pAng;while(diff>Math.PI)diff-=Math.PI*2;while(diff<-Math.PI)diff+=Math.PI*2;
    if(d<24&&Math.abs(diff)<Math.PI/10){campaignProgress.castleChainShot=true;chainTarget.mesh.visible=false;if(chainTarget.gate)chainTarget.gate.visible=false;if(chainTarget.collider){wallColliders=wallColliders.filter(c=>c!==chainTarget.collider);rebuildWallCollisionGrid();}SaveSystem.save();sfx('break');notify('ЦЕПЬ ОБОРВАНА — ВОРОТА ЗАМКА ОТКРЫТЫ');player.screenShake=0.55;}
  }
  const bltBonus = player.stats.blt*0.8;
  enemies.forEach(enemy=>{
    if(Math.abs(enemy.mesh.position.y-hunter.position.y)>FLOOR_HEIGHT*0.4) return;
    const dx = enemy.mesh.position.x - hunter.position.x;
    const dz = enemy.mesh.position.z - hunter.position.z;
    const d = Math.sqrt(dx*dx+dz*dz);
    if(d<22){
      const ang = Math.atan2(dx,dz);
      let diff = ang-pAng;
      while(diff>Math.PI) diff -= Math.PI*2;
      while(diff<-Math.PI) diff += Math.PI*2;
      if(Math.abs(diff)<Math.PI/4){
        const timeSinceAttackStart = gameTime - enemy.lastAttackStartTime;
        const isParryWindow = enemy.canParry && enemy.state === 'attack'
          && timeSinceAttackStart >= 0 && timeSinceAttackStart < enemy.attackWindup;
        if(isParryWindow){
          enemy.stunned = 3.5;
          enemy._dealt = false;
          enemy.state = 'chase';
          enemy.stateTime = 0;
          enemy.lastAttackStartTime = -Infinity;
          enemy.lastAttack = gameTime;
          sfx('parry');
          notify('PARRY! VISCERAL ATTACK READY!');
          spawnDmg(enemy.mesh.position.clone().setY(enemy.mesh.position.y+(enemy.type==='boss'?4:1.5)), 0, 'crit');
          spawnParryIndicator(enemy);
          parryCount++;
          if(parryCount >= 10) unlockAchievement('parry_king');
          SaveSystem.save();
          return;
        }
        const dmg = 16+bltBonus+Math.random()*8;
        enemy.hp -= dmg;
        spawnDmg(enemy.mesh.position.clone().setY(enemy.mesh.position.y+(enemy.type==='boss'?4:1.5)),dmg,'normal');
        if(!enemy.detected){
          enemy.detected = true;
          if(enemy.type==='boss'){ $('bossWrap').classList.add('show'); $('bossName').textContent = enemy.name; }
        }
        if(enemy.type==='boss') $('bossFill').style.width = (enemy.hp/enemy.maxHp*100)+'%';
        if(enemy.hp<=0) killEnemy(enemy);
      }
    }
  });
}
function performTransform(){
  if(player.isAttacking){ player.transformAttackBuffer = 1.0; return; }
  if(player.isDodging) return;
  player.weaponMode = 1-player.weaponMode;
  weaponComboIndex=0;
  weaponComboLastTime=-Infinity;
  sfx('transform');
  const blade = hunterParts.weaponBlade;
  if(!blade) return;
  if(player.weaponMode===1){
    blade.geometry.dispose();
    blade.geometry = new THREE.BoxGeometry(0.1,1.6,0.06);
    blade.position.y = 1.15;
    $('btnTransform').classList.add('active');
    notify('ПИЛА-КОПЬЁ');
  } else {
    blade.geometry.dispose();
    blade.geometry = new THREE.BoxGeometry(0.22,1.2,0.07);
    blade.position.y = 0.95;
    $('btnTransform').classList.remove('active');
    notify('ПИЛА-ТЕСАК');
  }
}
function useVial(){
  if(player.vials<=0){ notify('НЕТ ЗЕЛИЙ'); return; }
  if(player.hp>=player.maxHp){ notify('ЗДОРОВЬЕ ПОЛНОЕ'); return; }
  player.vials--;
  startHunterRigAction('heal',0.6);
  player.hp = Math.min(player.maxHp,player.hp+45);
  updateHUD();
  sfx('vial'); notify('ЗЕЛЬЕ ИСПОЛЬЗОВАНО');
  spawnDmg(hunter.position.clone().setY(hunter.position.y+2),45,'heal');
}
