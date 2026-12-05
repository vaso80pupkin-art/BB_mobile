function createGothicWall(worldX,worldY,worldZ,w,h,d,isBoundary){
  if(!scene) return null;
  const surfaces = createSurfaceTextures();
  const mat = new THREE.MeshStandardMaterial({color:getLocationVisualPalette(currentLocation).wall,map:surfaces.wall,normalMap:surfaces.wallNormal,normalScale:new THREE.Vector2(0.62,0.62),roughnessMap:surfaces.wallRoughness,roughness:0.92,metalness:0.02,transparent:true,opacity:1});
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  wall.position.set(worldX,worldY,worldZ);
  wall.castShadow = false; wall.receiveShadow = true;
  wall.userData = { minX: worldX - w/2, maxX: worldX + w/2, minY:worldY-h/2, maxY:worldY+h/2, minZ: worldZ - d/2, maxZ: worldZ + d/2, targetOpacity: 1, isBoundary, cx: worldX, cy: worldY, cz: worldZ, w, h, d };
  scene.add(wall);
  wallMeshes.push(wall);
  wallColliders.push(wall.userData);

  if(h < 4.5 && !isBoundary){
    const archMat = new THREE.MeshStandardMaterial({color:0x1e1a28, roughness:0.9});
    const arch = new THREE.Mesh(new THREE.BoxGeometry(w*0.7, 0.5, d*0.7), archMat);
    arch.position.set(worldX, worldY+h/2+0.15, worldZ);
    arch.castShadow = true;
    scene.add(arch);
    const deco = {mesh:arch,userData:{cx:worldX, cy:h+0.15, cz:worldZ, minX:1, maxX:-1, minZ:1, maxZ:-1}, material:archMat, visible:true, isDeco:true, isMesh:true, remove(){ scene.remove(arch); }};
    wallMeshes.push(deco);
  }
  return wall;
}
function buildLocationLandmarks(locationIndex,ox,oz){
  if(!scene) return;
  if(locationIndex===2) return;
  const rng=seededRandom(0x51a7+locationIndex*7919),trees=[],rocks=[],props=[];
  const treeGeo=new THREE.CylinderGeometry(0.35,0.62,5,6),pineGeo=new THREE.ConeGeometry(2.2,6,6);
  const rockGeo=new THREE.DodecahedronGeometry(1.25,0),treeMat=new THREE.MeshStandardMaterial({color:0x211c1b,roughness:1});
  const pineMat=new THREE.MeshStandardMaterial({color:0x26362d,roughness:1}),rockMat=new THREE.MeshStandardMaterial({color:locationIndex===3?0x312931:0x4a4643,roughness:0.96});
  const nearStartingChapel=(x,z,padding)=>locationIndex===0&&x>=ox-padding&&x<=ox+ROOM_WORLD_SIZE+padding&&z>=oz-padding&&z<=oz+ROOM_WORLD_SIZE+padding;
  const addInstances=(geometry,material,items)=>{
    if(!items.length)return;const mesh=new THREE.InstancedMesh(geometry,material,items.length),dummy=new THREE.Object3D();
    items.forEach((o,index)=>{dummy.position.set(o.x,o.y,o.z);dummy.rotation.set(o.rx||0,o.ry||0,o.rz||0);dummy.scale.set(o.sx||1,o.sy||1,o.sz||1);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);});
    mesh.castShadow=false;mesh.receiveShadow=true;scene.add(mesh);envObjects.push({mesh});
  };
  // Visually dress route edges and open courtyards with instanced scenery, not hundreds of standalone meshes.
  for(let i=0;i<44;i++){
    const x=ox+8+rng()*(STAGE_WORLD_WIDTH-16),z=oz+8+rng()*(STAGE_WORLD_DEPTH-16);
    if(Math.hypot(x-(ox+12),z-(oz+12))<18)continue;
    const p=rng()<0.5?-1:1;
    if(locationIndex===0){
      const propRotation=rng()*Math.PI*2;
      if(!nearStartingChapel(x,z,2))props.push({x,y:0.45,z,ry:propRotation,sx:1.6,sy:0.9,sz:0.8});
      const treeX=x+p*2,treeZ=z+p*2;
      if(i%2===0&&!nearStartingChapel(treeX,treeZ,14))trees.push({x:treeX,y:2.4,z:treeZ,sy:1.2});
    }
    else if(locationIndex===3&&i<28){props.push({x,y:0.35,z,ry:rng()*Math.PI*2,sx:1.1,sy:0.8,sz:1.4});}
  }
  if(locationIndex===0){
    addInstances(treeGeo,treeMat,trees);addInstances(pineGeo,pineMat,trees.map(t=>({x:t.x,y:t.y+5.1,z:t.z,sx:t.sy,sy:t.sy,sz:t.sy})));
  }
  addInstances(rockGeo,rockMat,rocks);
  if(props.length)addInstances(rockGeo,locationIndex===3?rockMat:new THREE.MeshStandardMaterial({color:0x493b36,roughness:1}),props);
  if(locationIndex===3){
    const webMat=new THREE.LineBasicMaterial({color:0xb9b1a6,transparent:true,opacity:0.22});
    for(let i=0;i<10;i++){
      const x=ox+12+(i%5)*ROOM_WORLD_SIZE,z=oz+12+Math.floor(i/5)*ROOM_WORLD_SIZE;
      const points=[];for(let j=0;j<7;j++)points.push(new THREE.Vector3(x-3+j,8+Math.sin(j/6*Math.PI)*2,z));
      const web=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),webMat);scene.add(web);envObjects.push({mesh:web});
    }
  }
}
