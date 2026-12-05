let cathedralSliceLoadToken=0;
function loadCathedralHallSlice(x,y,z,locationIndex,scale=1){
  if(!THREE.GLTFLoader||!scene)return;
  const token=++cathedralSliceLoadToken;
  const generation=worldLoadGeneration;
  new THREE.GLTFLoader().load(assetUrl(GameAssets.levels.cathedralSlice),gltf=>{
    if(token!==cathedralSliceLoadToken||!isWorldLoadCurrent(generation,locationIndex)){
      disposeDetachedWorldAsset(gltf.scene);return;
    }
    const root=gltf.scene;
    ownWorldAssetResources(root);
    root.userData.generatedAsset='cathedral_ground_slice.glb';
    root.position.set(x,y,z);root.scale.setScalar(scale);
    const cathedralTextures=createSurfaceTextures();
    cathedralTextures.wall.encoding=THREE.LinearEncoding;cathedralTextures.floor.encoding=THREE.LinearEncoding;
    root.traverse(object=>{
      if(!object.isMesh)return;
      object.castShadow=false;object.receiveShadow=true;
      const materials=Array.isArray(object.material)?object.material:[object.material];
      materials.forEach(material=>{
        const name=(material.name||'').toLowerCase();
        if(material.color){
          if(name.includes('glass'))material.color.setHex(0x0d2947);
          else if(locationIndex===2&&name.includes('wood'))material.color.setHex(0x68452b);
          else if(locationIndex===2&&name.includes('pine'))material.color.setHex(0x234735);
          else if(locationIndex===2&&name.includes('fire'))material.color.setHex(0xff6b20);
          else if(locationIndex===2&&name.includes('abyss'))material.color.setHex(0x05090e);
          else if(locationIndex===2&&name.includes('ruin'))material.color.setHex(0x555b62);
          else if(locationIndex===2&&name.includes('rock'))material.color.setHex(0x1c2931);
          else if(name.includes('limestone')||name.includes('trim'))material.color.setHex(0x4a5055);
          else if(name.includes('brass')||name.includes('metal'))material.color.setHex(0x6a4420);
          else material.color.setHex(0x1b242b);
        }
        if(locationIndex!==2&&!name.includes('glass')){
          material.map=name.includes('floor')?cathedralTextures.floor:cathedralTextures.wall;
          material.normalMap=name.includes('floor')?cathedralTextures.floorNormal:cathedralTextures.wallNormal;
          material.roughnessMap=name.includes('floor')?cathedralTextures.floorRoughness:cathedralTextures.wallRoughness;
          material.needsUpdate=true;
        }
        if(material.emissive){material.emissive.setHex(name.includes('fire')?0xff3a0a:(name.includes('glass')?0x06172b:0x000000));material.emissiveIntensity=name.includes('fire')?1.8:(name.includes('glass')?0.14:0);}
        if(name.includes('glass')){material.transparent=true;material.opacity=0.44;material.depthWrite=false;}
        if(material.roughness!==undefined)material.roughness=0.92;
      });
    });
    scene.add(root);envObjects.push({mesh:root});
    if(locationIndex===2){
      const moon=new THREE.DirectionalLight(0x83a9c8,0.38);moon.position.set(x-20,32,z+28);moon.target.position.set(x,0,z-16);scene.add(moon,moon.target);envObjects.push({mesh:moon},{mesh:moon.target});
      const camp=new THREE.PointLight(0xff7130,1.45,24,2);camp.position.set(x,2.5,z-16);registerGraphicsPointLight(camp);scene.add(camp);envObjects.push({mesh:camp});
    }
  },undefined,error=>console.warn('[BB] Cathedral slice GLB unavailable; existing procedural visuals remain active.',error));
}
function loadCathedralGroundSlice(entranceRoom){
  if(!entranceRoom||entranceRoom.floorIndex!==0)return;
  loadCathedralHallSlice(entranceRoom.roomX+ROOM_WORLD_SIZE/2,entranceRoom.floorY,entranceRoom.roomZ+ROOM_WORLD_SIZE/2,1,1);
}
