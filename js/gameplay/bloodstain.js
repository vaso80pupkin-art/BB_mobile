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
  g.rotation.y=Math.PI;
  scene.add(g);
  bloodStainMesh = g;
  const pulse = new THREE.Mesh(
    new THREE.RingGeometry(0.12,0.2,32),
    new THREE.MeshBasicMaterial({color:0xff2838,transparent:true,opacity:0.9,depthWrite:false,depthTest:false,side:THREE.DoubleSide})
  );
  pulse.rotation.x=-Math.PI/2;
  pulse.rotation.y=Math.PI;
  pulse.position.set(x,floorY+0.045,z);
  pulse.renderOrder=102;
  scene.add(pulse);
  bloodParticles.push({mesh:pulse,pulse:true,life:0.9,maxLife:0.9});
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
