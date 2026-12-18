// Поколение меняется при любой очистке мира, включая переход в меню/сон.
let worldLoadGeneration=0;
const worldAssetTextures=new WeakMap();

function isWorldLoadCurrent(generation,locationIndex){
  return generation===worldLoadGeneration&&currentLocation===locationIndex&&!!scene&&
    (gameMode===GameMode.PLAYING||gameMode===GameMode.PAUSED);
}
function ownWorldAssetTexture(root,texture){
  if(!texture||!texture.isTexture)return;
  let owned=worldAssetTextures.get(root);
  if(!owned){owned=new Set();worldAssetTextures.set(root,owned);}
  owned.add(texture);
}
function ownWorldAssetResources(root){
  if(!root||typeof root.traverse!=='function')return;
  root.traverse(node=>{
    const materials=Array.isArray(node.material)?node.material:[node.material];
    materials.forEach(material=>{
      if(material)Object.values(material).forEach(value=>ownWorldAssetTexture(root,value));
    });
  });
}
function disposeDetachedWorldAsset(root){
  ownWorldAssetResources(root);
  disposeWorldAssetWithDetachedMeshes(root,{geometries:new Set(),materials:new Set()},
    {geometries:new Set(),materials:new Set(),textures:new Set()});
}

function collectSharedWorldResources(){
  const shared={geometries:new Set(),materials:new Set()};
  const addRoot=root=>{
    if(!root||typeof root.traverse!=='function') return;
    root.traverse(node=>{
      if(node.geometry) shared.geometries.add(node.geometry);
      if(node.material){
        const materials=Array.isArray(node.material)?node.material:[node.material];
        materials.forEach(material=>{if(material) shared.materials.add(material);});
      }
    });
  };
  const addCache=cache=>Object.values(cache||{}).forEach(resource=>{
    if(resource&&resource.isBufferGeometry) shared.geometries.add(resource);
    if(resource&&resource.isMaterial) shared.materials.add(resource);
  });
  addRoot(hunterModelSource);
  addRoot(spiderModelBundle&&spiderModelBundle.scene);
  addRoot(spiderFallbackBundle&&spiderFallbackBundle.scene);
  addRoot(darkSpiderModelBundle&&darkSpiderModelBundle.scene);
  addRoot(hunterEnemyBundle&&hunterEnemyBundle.scene);
  Object.values(extraModelBundles||{}).forEach(bundle=>addRoot(bundle&&bundle.scene));
  addCache(cryptAtmosphereAssets);
  addCache(horizonAssets);
  return shared;
}

function disposeWorldObjectResources(root,shared,disposed){
  if(!root||typeof root.traverse!=='function') return;
  root.traverse(node=>{
    const geometry=node.geometry;
    if(geometry&&!shared.geometries.has(geometry)&&!disposed.geometries.has(geometry)){
      disposed.geometries.add(geometry);
      geometry.dispose();
    }
    if(node.material){
      const materials=Array.isArray(node.material)?node.material:[node.material];
      materials.forEach(material=>{
        if(material&&!shared.materials.has(material)&&!disposed.materials.has(material)){
          disposed.materials.add(material);
          material.dispose();
        }
      });
    }
  });
  // Только текстуры этого GLB, а не chapel/PBR/horizon-кэши.
  const owned=worldAssetTextures.get(root);
  if(owned){
    if(!disposed.textures)disposed.textures=new Set();
    owned.forEach(texture=>{
      if(!disposed.textures.has(texture)){disposed.textures.add(texture);texture.dispose();}
    });
    worldAssetTextures.delete(root);
  }
}
function disposeWorldAssetWithDetachedMeshes(root,shared,disposed){
  disposeWorldObjectResources(root,shared,disposed);
  const detached=root&&root.userData&&root.userData.detachedRockMeshes;
  if(!Array.isArray(detached))return;
  detached.forEach(mesh=>disposeWorldObjectResources(mesh,shared,disposed));
  detached.length=0;
}

function clearWorld(){
  worldLoadGeneration++;
  if(typeof restoreHunterCameraFade==='function')restoreHunterCameraFade();
  if(typeof clearCameraWallCutout==='function')clearCameraWallCutout();
  if(typeof stopAmbient==='function')stopAmbient();
  if(!scene) return;
  if(typeof clearGraphicsPointLights==='function')clearGraphicsPointLights();
  if(typeof resetCathedralGroundTierAtmosphere==='function')resetCathedralGroundTierAtmosphere();
  flameGlowLightSlots.forEach(light=>scene.remove(light));
  altarFireRefs.length=0;altarEmberRefs.length=0;roomFlameGlowRefs.length=0;torchParticleSystems.length=0;flameGlowLightRefs.length=0;flameGlowAnchors.length=0;flameGlowLightSlots.length=0;flameGlowLastSelectionTime=null;altarFireLight=null;
  if(worldTutorialTimers) worldTutorialTimers.forEach(clearTimeout);
  worldTutorialTimers=[];
  clearEnemyModelAttachQueue();
  const shared=collectSharedWorldResources(),disposed={geometries:new Set(),materials:new Set()};
  const removeObject=object=>{
    if(!object) return;
    scene.remove(object);
    disposeWorldAssetWithDetachedMeshes(object,shared,disposed);
  };
  [...enemies,...chests,...hiddenChestRecords,...lanterns,...envObjects].forEach(object=>removeObject(object&&object.mesh));
  floorMeshes.forEach(removeObject);
  wallMeshes.forEach(wall=>removeObject(wall&&(wall.mesh||(!wall.isDeco?wall:null))));
  dustMotes.forEach(mote=>removeObject(mote&&mote.mesh));
  ambientCreatures.forEach(creature=>removeObject(creature&&creature.mesh));
  attackTrails.forEach(trail=>{removeObject(trail&&trail.mesh);if(trail&&trail.light) scene.remove(trail.light);});
  parryIndicators.forEach(indicator=>removeObject(indicator&&indicator.mesh));
  toolProjectiles.forEach(projectile=>removeObject(projectile&&projectile.mesh));
  bloodParticles.forEach(particle=>removeObject(particle&&particle.mesh));
  removeObject(doll);
  removeObject(workshop);
  removeObject(waystone);
  removeObject(bloodStainMesh);
  bloodStainMesh = null;
  if(typeof releaseCathedralPbrSurfaceResources==='function')releaseCathedralPbrSurfaceResources();
  enemies = []; breakableBarrels = []; wallMeshes = []; wallColliders=[]; floorMeshes=[]; stairs=[]; chests = []; hiddenChestRecords = []; lanterns = []; envObjects = [];
  bloodParticles=[];dustMotes = []; ambientCreatures=[]; attackTrails = []; parryIndicators = []; toolProjectiles = [];
  mountainWalkableSurfaces=[];mountainFallZones=[];mountainFloorVoids=[];
  if(typeof cathedralExteriorBounds!=='undefined'){cathedralExteriorBounds=null;cathedralExteriorSurfaces=[];cathedralExteriorRamps=[];cathedralFatalFallZones=[];}
  doll = null; workshop = null; waystone = null;
  nearbyLantern = null; nearbyDoll = false; nearbyWorldInteractable=null;
  shortcutGates=[]; stageElevators=[]; worldInteractables=[]; chainTarget=null; breakableBarriers=[];
  if(typeof wallCollisionGrid!=='undefined')wallCollisionGrid.clear();
  if(typeof window.resetDevSandboxTracking==='function')window.resetDevSandboxTracking();
}
