function getNearestEnemyLockOnTarget(){
  if(!hunter)return null;
  let nearest=null,nearD=25;
  enemies.forEach(e=>{
    if(!e||!e.mesh||Math.abs(e.mesh.position.y-hunter.position.y)>FLOOR_HEIGHT*0.4) return;
    const d=hunter.position.distanceTo(e.mesh.position);
    if(d<nearD){nearD=d;nearest=e;}
  });
  return nearest;
}
function getNearestLockOnTarget(){
  const enemy=getNearestEnemyLockOnTarget();
  if(enemy)return enemy;
  return typeof getNearestBreakableBarrel==='function'?getNearestBreakableBarrel():null;
}
function isLockOnTargetActive(target){
  if(!target)return false;
  if(enemies.includes(target))return true;
  return typeof breakableBarrels!=='undefined'&&breakableBarrels.includes(target)&&!target.broken&&!getNearestEnemyLockOnTarget();
}
let targetLockIndicator=null;
function hideTargetLockIndicator(){
  if(targetLockIndicator){
    if(scene) scene.remove(targetLockIndicator);
    targetLockIndicator.geometry?.dispose();
    targetLockIndicator.material?.dispose();
  }
  targetLockIndicator=null;
}
function updateTargetLockIndicator(){
  const target=player?.lockedTarget;
  const targetMesh=target?.mesh;
  if(gameMode!==GameMode.PLAYING||!scene||!target||!targetMesh||!isLockOnTargetActive(target)){
    hideTargetLockIndicator();
    return;
  }
  if(!targetLockIndicator){
    const geometry=new THREE.RingGeometry(0.62,0.82,32);
    const material=new THREE.MeshBasicMaterial({color:0xd21f24,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false});
    targetLockIndicator=new THREE.Mesh(geometry,material);
    targetLockIndicator.rotation.x=-Math.PI/2;
    targetLockIndicator.renderOrder=20;
    scene.add(targetLockIndicator);
  }
  targetLockIndicator.position.set(targetMesh.position.x,targetMesh.position.y+0.06,targetMesh.position.z);
  targetLockIndicator.material.color.setHex(player.isCharging?0xffb000:0xd21f24);
  const pulse=1+Math.sin(Date.now()*0.008)*0.08;
  targetLockIndicator.scale.set(pulse,pulse,1);
  targetLockIndicator.rotation.z+=0.015;
}
function updateLockOnButton(){
  const button=$('btnLockOn');
  if(!button) return;
  if(gameMode!==GameMode.PLAYING||!hunter){
    hideTargetLockIndicator();
    button.classList.remove('is-visible','target-available','locked','auto-suspended');
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label','Захват цели');
    button.title='Захват цели';
    return;
  }
  const target=player.lockedTarget;
  const targetPosition=target?.mesh?.position||target;
  const targetInRange=!!(target&&targetPosition&&isLockOnTargetActive(target)&&
    Math.abs((target.mesh?.position?.y??target.floorY)-hunter.position.y)<=FLOOR_HEIGHT*0.4&&
    Math.hypot(targetPosition.x-hunter.position.x,targetPosition.z-hunter.position.z)<25);
  if(target&&!targetInRange) player.lockedTarget=null;
  if(autoLockOnEnabled&&!autoLockOnSuspended&&!player.lockedTarget){
    player.lockedTarget=getNearestLockOnTarget();
  }
  updateTargetLockIndicator();
  const hasTarget=!!getNearestLockOnTarget();
  const locked=!!player.lockedTarget;
  const autoSuspended=autoLockOnEnabled&&autoLockOnSuspended;
  button.classList.toggle('target-available',hasTarget);
  button.classList.toggle('locked',locked);
  button.classList.toggle('auto-suspended',autoSuspended);
  button.classList.toggle('is-visible',hasTarget||locked||autoSuspended);
  button.setAttribute('aria-pressed',autoLockOnEnabled?(autoSuspended?'true':'false'):(locked?'true':'false'));
  const buttonLabel=autoLockOnEnabled
    ?(autoSuspended?'Возобновить автозахват цели':'Приостановить автозахват цели')
    :(locked?'Снять захват цели':'Захват цели');
  button.setAttribute('aria-label',buttonLabel);
  button.title=buttonLabel;
}
function toggleLockOn(){
  if(autoLockOnEnabled){
    autoLockOnSuspended=!autoLockOnSuspended;
    if(autoLockOnSuspended) player.lockedTarget=null;
    notify(autoLockOnSuspended?'🎯 АВТОЗАХВАТ ПРИОСТАНОВЛЕН':'🎯 АВТОЗАХВАТ ВОЗОБНОВЛЁН');
    updateLockOnButton();
    return;
  }
  if(player.lockedTarget){
    player.lockedTarget = null;
    notify('🎯 ЗАХВАТ СНЯТ');
    updateLockOnButton();
    return;
  }
  const nearest=getNearestLockOnTarget();
  if(nearest){
    player.lockedTarget = nearest;
    hunter.rotation.y = Math.atan2(nearest.mesh.position.x-hunter.position.x, nearest.mesh.position.z-hunter.position.z);
    notify('🎯 ЗАХВАТ ЦЕЛИ');
    sfx('alert');
  } else {
    notify('НЕТ ЦЕЛЕЙ ПОБЛИЗОСТИ');
  }
  updateLockOnButton();
}
