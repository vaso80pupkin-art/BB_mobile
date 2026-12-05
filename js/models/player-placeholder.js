function createHunter(){
  if(hunter || !scene) return;
  hunter = new THREE.Group();
  hunterMotionPivot = new THREE.Group();
  hunterMotionPivot.position.y = 1.4;
  hunter.add(hunterMotionPivot);
  hunterVisualRoot = new THREE.Group();
  hunterVisualRoot.position.y = -1.4;
  hunterMotionPivot.add(hunterVisualRoot);
  const coatMat = new THREE.MeshStandardMaterial({color:0x3a2818, roughness:0.8, metalness:0.15});
  const leatherMat = new THREE.MeshStandardMaterial({color:0x4a3e30, roughness:0.85, metalness:0.1});
  const metalMat = new THREE.MeshStandardMaterial({color:0xc8c8d0, metalness:0.9, roughness:0.2});
  const clothMat = new THREE.MeshStandardMaterial({color:0x1e1408, roughness:0.95});

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.5,1.3,16),coatMat);
  torso.position.y = 1.25; torso.castShadow = true; hunterVisualRoot.add(torso);
  hunterParts.torso = torso;
  const coatBack = new THREE.Mesh(new THREE.BoxGeometry(0.95,1.7,0.2),coatMat);
  coatBack.position.set(0,0.65,-0.6); coatBack.rotation.x = 0.3; coatBack.castShadow = true;
  hunterVisualRoot.add(coatBack); hunterParts.coatBack = coatBack;
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12,1.1,0.05),clothMat);
  strap.position.set(0.12,1.45,0.45); strap.rotation.z = 0.5; hunterVisualRoot.add(strap);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.15,0.15,0.08),metalMat);
  buckle.position.set(0.12,1.45,0.49); buckle.rotation.z = 0.5; hunterVisualRoot.add(buckle);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.52,0.52,0.15,16),leatherMat);
  belt.position.y = 0.72; hunterVisualRoot.add(belt);
  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.08),metalMat);
  beltBuckle.position.set(0,0.72,0.5); hunterVisualRoot.add(beltBuckle);
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.28,0.35,0.2),leatherMat);
  pouch.position.set(-0.45,0.58,0.22); pouch.rotation.y = -0.3; hunterVisualRoot.add(pouch);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.26,0.45,16), new THREE.MeshStandardMaterial({color:0x8a7868, roughness:0.85}));
  head.position.y = 2.15; head.castShadow = true; hunterVisualRoot.add(head);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.85,0.85,0.08,20),leatherMat);
  hatBrim.scale.set(1,1,0.9); hatBrim.position.y = 2.42; hatBrim.castShadow = true; hunterVisualRoot.add(hatBrim);
  const hatTop = new THREE.Mesh(new THREE.ConeGeometry(0.45,0.55,16),leatherMat);
  hatTop.position.y = 2.72; hatTop.castShadow = true; hunterVisualRoot.add(hatTop);
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.12,0.62,14),coatMat);
  rightArm.position.set(0.48,1.75,0.25); rightArm.rotation.x = -0.35; rightArm.castShadow = true;
  hunterVisualRoot.add(rightArm); hunterParts.rightArm = rightArm;

  const weapon = new THREE.Group();
  weapon.position.set(0.52,1.38,0.48); weapon.rotation.x = -Math.PI/3;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.065,0.75,14),leatherMat);
  handle.rotation.x = Math.PI/2; weapon.add(handle);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.07,0.12),metalMat);
  guard.position.set(0,0.38,0); weapon.add(guard);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22,1.2,0.07),metalMat);
  blade.position.set(0,0.95,0); blade.rotation.x = Math.PI/2; blade.castShadow = true; weapon.add(blade);
  for(let i=0;i<10;i++){
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.055,0.18,8),metalMat);
    t.position.set(-0.035,0.58+i*0.12,0.09); t.rotation.z = Math.PI/2.5; t.castShadow = true; weapon.add(t);
  }
  hunterParts.weaponBlade = blade;
  hunterVisualRoot.add(weapon); hunterParts.weapon = weapon;
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.12,0.62,14),coatMat);
  leftArm.position.set(-0.48,1.75,0.25); leftArm.rotation.x = -0.35; leftArm.castShadow = true;
  hunterVisualRoot.add(leftArm); hunterParts.leftArm = leftArm;
  const gun = new THREE.Group();
  gun.position.set(-0.52,1.38,0.48); gun.rotation.x = -Math.PI/2;
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.14,0.16,0.42),metalMat);
  gunBody.castShadow = true; gun.add(gunBody);
  const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.55,14),metalMat);
  gunBarrel.rotation.x = Math.PI/2; gunBarrel.position.z = 0.48; gunBarrel.castShadow = true; gun.add(gunBarrel);
  hunterVisualRoot.add(gun); hunterParts.gun = gun;
  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.14,1.15,14),leatherMat);
  leftLeg.position.set(-0.22,0.52,0); leftLeg.castShadow = true; hunterVisualRoot.add(leftLeg);
  hunterParts.leftLeg = leftLeg;
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.14,1.15,14),leatherMat);
  rightLeg.position.set(0.22,0.52,0); rightLeg.castShadow = true; hunterVisualRoot.add(rightLeg);
  hunterParts.rightLeg = rightLeg;
  scene.add(hunter);
  if(player.weaponMode === 1){
    blade.geometry.dispose();
    blade.geometry = new THREE.BoxGeometry(0.1,1.6,0.06);
    blade.position.y = 1.15;
    $('btnTransform').classList.add('active');
  }
}
