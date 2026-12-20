function createBloodStain(x, z, echoes, loc, floorY=0){
  if(!scene) return;
  removeBloodStain();
  bloodStain = { x, z, echoes, loc, floorY };
  const g = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 16),
    new THREE.MeshBasicMaterial({color:0x660000, transparent:true, opacity:0.85, depthWrite:false})
  );
  disc.rotation.x = -Math.PI/2;
  disc.position.y = 0.02;
  g.add(disc);
  const light = new THREE.PointLight(0xdd2222, 1.2, 6, 2);
  light.position.y = 0.5;
  g.add(light);
  g.position.set(x, floorY, z);
  scene.add(g);
  bloodStainMesh = g;
}
function removeBloodStain(){
  if(bloodStainMesh && scene){ scene.remove(bloodStainMesh); disposeTransientEffectResources(bloodStainMesh); }
  bloodStainMesh = null;
  bloodStain = null;
}
function checkBloodStainPickup(){
  if(!bloodStain || !bloodStainMesh || !hunter) return;
  if(player.isDead || gameMode !== GameMode.PLAYING) return;
  if(bloodStain.loc !== currentLocation) return;
  const d = hunter.position.distanceTo(new THREE.Vector3(bloodStain.x,bloodStain.floorY||0,bloodStain.z));
  if(d < 2.2){
    player.echoes += bloodStain.echoes;
    showBloodstainHint('+'+bloodStain.echoes+' 💀 ДУШ УМЕРШИХ ВОЗВРАЩЕНО');
    sfx('insight');
    removeBloodStain();
    updateHUD();
    SaveSystem.save();
  }
}
