function spawnAttackTrail(){
  if(!hunter || !scene) return;
  const geo = new THREE.RingGeometry(1.8, 7.5, 24, 1, -Math.PI*0.55, Math.PI*1.1);
  let color = 0xddbb55;
  if(player.firePaperTimer > 0) color = 0xdd5522;
  const mat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.85,
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI/2;
  m.position.copy(hunter.position);
  m.position.y += 1.5;
  m.rotation.y = hunter.rotation.y - Math.PI/2;
  scene.add(m);
  attackTrails.push({mesh:m, life:0.35, maxLife:0.35});
}
function spawnParryIndicator(enemy){
  if(!scene) return;
  const geo = new THREE.RingGeometry(enemy.radius*1.3, enemy.radius*1.5, 24);
  const mat = new THREE.MeshBasicMaterial({color: 0xdddd33, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false});
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI/2;
  m.position.copy(enemy.mesh.position);
  m.position.y += 0.1;
  scene.add(m);
  parryIndicators.push({mesh:m, enemy, life:0.4, maxLife:0.4});
}

