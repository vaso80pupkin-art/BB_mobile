let pendingDeathRespawnTimer=null;
window.cancelPendingDeathRespawn=()=>{
  if(pendingDeathRespawnTimer===null)return false;
  clearTimeout(pendingDeathRespawnTimer);pendingDeathRespawnTimer=null;
  player.isDead=false;$('deathText')?.classList.remove('show');$('deathOverlay')?.classList.remove('show');
  return true;
};
function die(options={}){
  const hasLanternCheckpoint=player.respawnPoint&&
    (player.respawnPoint.loc===undefined||player.respawnPoint.loc===currentLocation);
  if(!options.respawnAtCheckpoint&&hasLanternCheckpoint){
    options={...options,respawnAtCheckpoint:true};
  }
  if(window.devSandboxActive&&!options.respawnAtCheckpoint){
    options={...options,respawnAtCheckpoint:true};
    if(!player.respawnPoint||player.respawnPoint.floorIndex!==currentFloorIndex){
      player.respawnPoint={x:hunter.position.x,y:hunter.position.y,z:hunter.position.z,loc:currentLocation,floor:currentFloorIndex,floorIndex:currentFloorIndex};
    }
  }
  const deathLocation=currentLocation;
  const checkpoint=options.respawnAtCheckpoint&&player.respawnPoint&&
    (player.respawnPoint.loc===undefined||player.respawnPoint.loc===currentLocation)
    ?{...player.respawnPoint}:null;
  player.isDead = true;
  gameMode = GameMode.DEAD;
  player.deaths++;
  const lostEchoes = Math.floor(player.echoes * 0.7);
  sfx('roar');
  $('deathText').classList.add('show');
  $('deathOverlay').classList.add('show');
  if(lostEchoes > 0||options.bloodStainPosition){
    const stain=options.bloodStainPosition;
    createBloodStain(stain?stain.x:hunter.position.x,stain?stain.z:hunter.position.z,lostEchoes,currentLocation,stain?stain.y:hunter.position.y);
  }
  if(pendingDeathRespawnTimer!==null)clearTimeout(pendingDeathRespawnTimer);
  pendingDeathRespawnTimer=setTimeout(()=>{
    pendingDeathRespawnTimer=null;
    player.hp = player.maxHp;
    player.stamina = player.maxStamina;
    player.echoes = Math.floor(player.echoes*0.3);
    player.rallyHp = 0; player.rallyMaxHp = 0;
    player.bullets = player.maxBullets;
    player.beastMode = false; player.beastTimer = 0; player.beastCharge = 0;
    player.frenzy = 0; player.frenzyActive = false;
    player.weaponDurability = player.maxWeaponDurability;
    $('deathText').classList.remove('show');
    $('deathOverlay').classList.remove('show');
    player.isDead = false;
    if(options.respawnAtCheckpoint&&checkpoint&&currentLocation===deathLocation&&hunter){
      hunter.position.set(checkpoint.x,checkpoint.y||0,checkpoint.z);
      hunter.rotation.x=0;hunter.rotation.y=Math.PI;
      currentFloorIndex=Number.isInteger(checkpoint.floor)?checkpoint.floor:0;
      cameraAngle=0;
      if(camera){camera.position.set(checkpoint.x,checkpoint.y+cameraHeight,checkpoint.z+getCameraDistance());camera.lookAt(checkpoint.x,checkpoint.y+Math.max(1.5,hunterVisualHeight*0.55),checkpoint.z);}
      player.isAttacking=false;player.isDodging=false;player.isCharging=false;player.invincible=false;player.currentAttack=null;
      player.attackBuffer=false;player.dodgeBuffer=false;player.lockedTarget=null;
      if(typeof moveData.cancel==='function')moveData.cancel();else{moveData.active=false;moveData.x=0;moveData.y=0;}
      gameMode=GameMode.PLAYING;lastRoomNotice='';updateStageLocationLabel(true);updateHUD();SaveSystem.save();
      return;
    }
    loadDream();
    updateHUD();
    SaveSystem.save();
  },3500);
}
