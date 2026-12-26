function useToolItem(tool){
  if(stairFallAnimation) return;
  if(tool === 'molotov'){
    if(player.tools.molotov <= 0){ notify('НЕТ МОЛОТОВЫХ КОКТЕЙЛЕЙ'); return; }
    player.tools.molotov--; sfx('throw'); spawnMolotov();
  } else if(tool === 'knife'){
    if(player.tools.knife <= 0){ notify('НЕТ НОЖЕЙ'); return; }
    player.tools.knife--; sfx('throw'); spawnKnife();
  } else if(tool === 'firepaper'){
    if(player.tools.firepaper <= 0){ notify('НЕТ ОГНЕННОЙ БУМАГИ'); return; }
    player.tools.firepaper--;
    player.firePaperTimer = 15;
    sfx('firepaper');
    notify('🔥 ОГНЕННАЯ БУМАГА АКТИВИРОВАНА!');
  }
  updateHUD();
}
function spawnMolotov(){
  if(!hunter || !scene) return;
  const geo = new THREE.SphereGeometry(0.2, 8, 8);
  const mat = new THREE.MeshStandardMaterial({color:0x9a4418, emissive:0x551800, emissiveIntensity:0.8});
  const m = new THREE.Mesh(geo, mat);
  const startPos = hunter.position.clone(); startPos.y += 1.5;
  m.position.copy(startPos);
  const target = typeof getNearestEnemyLockOnTarget==='function' ? getNearestEnemyLockOnTarget() : null;
  const targetPos = target?.mesh?.position?.clone();
  let velocity;
  if(targetPos){
    const aimPos=targetPos.clone();
    aimPos.y+=Math.max(0.8,(target.radius||1)*0.5);
    const horizontal=aimPos.clone().sub(startPos); horizontal.y=0;
    const distance=horizontal.length();
    const flightFrames=Math.max(18,Math.min(72,distance/0.62));
    velocity=distance>0.001?horizontal.normalize().multiplyScalar(distance/flightFrames):new THREE.Vector3();
    velocity.y=(aimPos.y-startPos.y+0.5*0.01*flightFrames*flightFrames)/flightFrames;
  }else{
    velocity=new THREE.Vector3(Math.sin(hunter.rotation.y),0.3,Math.cos(hunter.rotation.y)).normalize().multiplyScalar(0.5);
  }
  scene.add(m);
  toolProjectiles.push({mesh:m, velocity, life:2.0, type:'molotov', target});
}
function spawnKnife(){
  if(!hunter || !scene) return;
  const geo = new THREE.ConeGeometry(0.05, 0.3, 4);
  const mat = new THREE.MeshStandardMaterial({color:0xbbbbc0, metalness:0.9, roughness:0.2});
  const m = new THREE.Mesh(geo, mat);
  const startPos = hunter.position.clone(); startPos.y += 1.5;
  m.position.copy(startPos);
  const dir = new THREE.Vector3(Math.sin(hunter.rotation.y), 0, Math.cos(hunter.rotation.y)).normalize();
  m.rotation.x = Math.PI/2; m.rotation.y = hunter.rotation.y;
  scene.add(m);
  toolProjectiles.push({mesh:m, velocity:dir.multiplyScalar(0.8), life:1.5, type:'knife'});
}
function explodeMolotov(pos){
  if(!scene) return;
  sfx('molotov');
  const fireGeo = new THREE.SphereGeometry(3, 16, 16);
  const fireMat = new THREE.MeshBasicMaterial({color:0xdd3300, transparent:true, opacity:0.75});
  const fire = new THREE.Mesh(fireGeo, fireMat);
  fire.position.copy(pos); scene.add(fire);
  const light = new THREE.PointLight(0xdd5522, 5, 10, 2);
  light.position.copy(pos); scene.add(light);
  attackTrails.push({mesh:fire, life:0.8, maxLife:0.8, isFire:true, light});
  player.screenShake = 0.4;
  enemies.forEach(e => {
    const d = e.mesh.position.distanceTo(pos);
    if(d < 3.5){
      e.burning = 3.0;
      e.hp -= 30;
      spawnDmg(e.mesh.position.clone().setY(2), 30, 'heavy');
      if(e.hp <= 0) killEnemy(e);
    }
  });
}
