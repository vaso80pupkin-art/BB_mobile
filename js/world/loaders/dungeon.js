let generatedDungeonLoadToken=0;
const CANONICAL_DUNGEON_LAYOUT=window.BB_GENERATED_DUNGEON_LAYOUT||null;
let alternateDungeonLayoutPromise=null;
window.BB_CANONICAL_DUNGEON_LAYOUT=CANONICAL_DUNGEON_LAYOUT;
window.BB_ACTIVE_DUNGEON_PRESET=0;
function translateDungeonLayoutForStage(layout,dx,dz){
  const cloneGrid=grid=>Array.isArray(grid)?grid.map(row=>row.slice()):grid;
  return {
    ...layout,
    world:{...layout.world,origin_x:layout.world.origin_x+dx,origin_z:layout.world.origin_z+dz},
    layers:layout.layers?.map(layer=>({...layer,grid:cloneGrid(layer.grid)})),
    rooms:layout.rooms?.map(floor=>floor.map(room=>({...room,grid:cloneGrid(room.grid)}))),
    staircases:layout.staircases?.map(stair=>({...stair,x:stair.x+dx,z:stair.z+dz})),
    lift:layout.lift?{...layout.lift,x:layout.lift.x+dx,z:layout.lift.z+dz}:layout.lift,
    shortcuts:layout.shortcuts?.map(gate=>({...gate,world_x:gate.world_x+dx,world_z:gate.world_z+dz}))
  };
}
window.restoreCanonicalDungeonPreset=()=>{
  window.BB_GENERATED_DUNGEON_LAYOUT=CANONICAL_DUNGEON_LAYOUT;
  window.BB_ACTIVE_DUNGEON_PRESET=0;
};
window.startDungeonDevPreset=async presetId=>{
  if(window.devSandboxToolsEnabled!==true)throw new Error('Игровые пресеты доступны только после входа в dev-инструменты.');
  const id=Number(presetId);
  if(id!==1&&id!==2)throw new Error('Игровые карты подключены только для пресетов 1 и 2.');
  let layout=CANONICAL_DUNGEON_LAYOUT;
  if(id===2){
    if(!alternateDungeonLayoutPromise)alternateDungeonLayoutPromise=fetch(assetUrl(GameAssets.levels.dungeonPreset2),{cache:'no-cache'}).then(response=>{
      if(!response.ok)throw new Error(`HTTP ${response.status} при загрузке Preset 2.`);return response.json();
    }).catch(error=>{alternateDungeonLayoutPromise=null;throw error;});
    layout=await alternateDungeonLayoutPromise;
  }
  const world=layout&&layout.world;
  if(!layout||layout.schema!=='bb-dungeon-layout/1'||!world||world.origin_x!==-135||world.origin_z!==-54||world.cell_size!==6||world.width_cells!==45||world.depth_cells!==18||world.floor_levels?.[0]!==0||world.floor_levels?.[1]!==17||layout.layers?.length!==2||layout.rooms?.length!==2||layout.staircases?.length!==3||!layout.lift||layout.shortcuts?.length!==2){
    throw new Error(`Preset ${id} не соответствует координатному контракту Паучьего замка.`);
  }
  const previousLayout=window.BB_GENERATED_DUNGEON_LAYOUT,previousPreset=window.BB_ACTIVE_DUNGEON_PRESET,previousDevState=window.devSandboxActive;
  window.BB_GENERATED_DUNGEON_LAYOUT=layout;window.BB_ACTIVE_DUNGEON_PRESET=id;window.devSandboxActive=true;
  try{
    if(loadLocation(3,{devDungeonPreset:true})!==true)throw new Error(`Не удалось загрузить Preset ${id}.`);
    return true;
  }catch(error){
    window.BB_GENERATED_DUNGEON_LAYOUT=previousLayout;window.BB_ACTIVE_DUNGEON_PRESET=previousPreset;window.devSandboxActive=previousDevState;throw error;
  }
};
function loadGeneratedDungeonArt(){
  if(!THREE.GLTFLoader||!window.BB_GENERATED_DUNGEON_LAYOUT) return;
  // The canonical labyrinth is currently authored from the regenerated masks.
  // Do not overlay the older GLB: it still contains the removed map-wide X route.
  // Procedural walls/floors remain the source of truth until the matching GLB is rebuilt.
  if(window.BB_GENERATED_DUNGEON_LAYOUT.visual_mode==='procedural') return;
  const loadToken=generatedDungeonLoadToken;
  const generation=worldLoadGeneration;
  const loader=new THREE.GLTFLoader();
  loader.load(assetUrl(GameAssets.levels.dungeon),gltf=>{
    if(loadToken!==generatedDungeonLoadToken||!isWorldLoadCurrent(generation,3)){
      disposeDetachedWorldAsset(gltf.scene);return;
    }
    const layout=window.BB_GENERATED_DUNGEON_LAYOUT;
    const legacyBatches=wallMeshes.filter(mesh=>mesh&&mesh.userData&&mesh.userData.isRoomBatch);
    const legacyColliders=new Set(legacyBatches.flatMap(mesh=>mesh.userData.colliders||[]));
    const shared=collectSharedWorldResources(),disposed={geometries:new Set(),materials:new Set()};
    legacyBatches.forEach(mesh=>{
      scene.remove(mesh);disposeWorldObjectResources(mesh,shared,disposed);
    });
    wallMeshes=wallMeshes.filter(mesh=>!legacyBatches.includes(mesh));
    floorMeshes.forEach(mesh=>{
      scene.remove(mesh);disposeWorldObjectResources(mesh,shared,disposed);
    });
    floorMeshes=[];
    wallColliders=wallColliders.filter(box=>!legacyColliders.has(box));
    wallColliders.push(...getGeneratedDungeonWallColliders(layout));
    const root=gltf.scene;
    ownWorldAssetResources(root);
    root.position.x=layout.world.origin_x+135;root.position.z=layout.world.origin_z+54;
    root.rotation.x=Math.PI/2; // Restore game Y-up after Blender's GLTF axis conversion.
    root.traverse(object=>{
      if(object.name&&object.name.indexOf('Locked_Shortcut_Gates')>=0){object.visible=false;return;}
      if(object.isMesh){object.castShadow=graphicsQuality==='ultra';object.receiveShadow=true;}
    });
    scene.add(root);envObjects.push({mesh:root});
    if(typeof carveStageBossArenaVisuals==='function')carveStageBossArenaVisuals(root);
    new THREE.TextureLoader().load(assetUrl(GameAssets.levels.dungeonAO),aoMap=>{
      if(loadToken!==generatedDungeonLoadToken||!isWorldLoadCurrent(generation,3)||root.parent!==scene){
        aoMap.dispose();return;
      }
      ownWorldAssetTexture(root,aoMap);
      aoMap.flipY=false;aoMap.encoding=THREE.LinearEncoding;
      root.traverse(object=>{
        if(!object.isMesh||!object.geometry.attributes.uv) return;
        object.geometry.setAttribute('uv2',object.geometry.attributes.uv);
        const materials=Array.isArray(object.material)?object.material:[object.material];
        materials.forEach(material=>{material.aoMap=aoMap;material.aoMapIntensity=0.72;material.needsUpdate=true;});
      });
    },undefined,error=>console.warn('[BB] Не удалось загрузить дополнительную dungeon AO-текстуру; используются базовые материалы.',error));
    rebuildWallCollisionGrid();
  },undefined,error=>console.warn('[BB] Gothic dungeon GLB load failed; keeping the procedural fallback.',error));
}
