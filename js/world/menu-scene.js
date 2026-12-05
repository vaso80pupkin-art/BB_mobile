function setupMenuScene(){
  if(!scene) return;
  clearWorld();
  gameMode = GameMode.MENU;
  currentFloorIndex=0;
  currentSkyColor = BASE_SKY_MENU;
  currentFogDensity = 0.02;
  scene.background = new THREE.Color(currentSkyColor).multiplyScalar(skyBrightness);
  scene.fog = new THREE.FogExp2(currentSkyColor, currentFogDensity);
  scene.fog.color.copy(scene.background);
  createCobblestoneFloor(30, -15, -15);

  const wallPositions = [
    [-8, -6], [8, -6], [-8, 6], [8, 6],
    [-12, 0], [12, 0], [0, -10], [0, 10]
  ];
  wallPositions.forEach(([x, z]) => {
    createGothicWall(x, 2.0, z, 3.0, 4, 3.0, true);
  });

  if(hunter){
    hunter.position.set(0, 0, 0);
    hunter.rotation.y = Math.PI;
    hunter.rotation.x = 0;
  }
  camera.position.set(0, 7.2, 12.6);
  camera.lookAt(0, 4.6, 0);

  const menuLight = new THREE.PointLight(0xdd7733, 2.2, 22, 2);
  menuLight.position.set(3, 4, 3);
  scene.add(menuLight);
  envObjects.push({mesh:menuLight});
  const menuLight2 = new THREE.PointLight(0x4455aa, 1.5, 22, 2);
  menuLight2.position.set(-3, 4, -3);
  scene.add(menuLight2);
  envObjects.push({mesh:menuLight2});

  spawnDustMotes(30);
  menuOrbitTime = 0;
  applyBrightness();
}

