function disposeMergedSurfaceSources(sources,targetMaterial){
  const disposedGeometries=new Set(),disposedMaterials=new Set();
  sources.forEach(source=>{
    if(source.parent)source.parent.remove(source);
    if(source.geometry&&!disposedGeometries.has(source.geometry)){disposedGeometries.add(source.geometry);source.geometry.dispose();}
    const materials=Array.isArray(source.material)?source.material:[source.material];
    materials.forEach(material=>{
      if(material&&material!==targetMaterial&&!disposedMaterials.has(material)){disposedMaterials.add(material);material.dispose();}
    });
  });
}

function mergeStaticSurfaceMeshes(sources,material,type,baseY=0,projectFloorUv=true){
  const outputs=[],maxVertices=60000;
  let positions=[],normals=[],uvs=[],indices=[],vertexCount=0;
  const flush=()=>{
    if(!vertexCount)return;
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(new THREE.Uint16BufferAttribute(new Uint16Array(indices),1));geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const mesh=new THREE.Mesh(geometry,material);mesh.position.y=baseY;outputs.push(mesh);
    positions=[];normals=[];uvs=[];indices=[];vertexCount=0;
  };
  sources.forEach(source=>{
    const sourceGeometry=source.geometry,position=sourceGeometry&&sourceGeometry.attributes.position;
    if(!position)return;
    if(vertexCount+position.count>maxVertices)flush();
    source.updateMatrix();
    const matrix=source.matrix,normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix);
    const normal=sourceGeometry.attributes.normal,uv=sourceGeometry.attributes.uv,index=sourceGeometry.index,base=vertexCount;
    const point=new THREE.Vector3(),normalVector=new THREE.Vector3();
    for(let i=0;i<position.count;i++){
      point.set(position.getX(i),position.getY(i),position.getZ(i)).applyMatrix4(matrix);
      positions.push(point.x,type==='floor'?point.y-baseY:point.y,point.z);
      if(normal){normalVector.set(normal.getX(i),normal.getY(i),normal.getZ(i)).applyMatrix3(normalMatrix).normalize();normals.push(normalVector.x,normalVector.y,normalVector.z);}
      else normals.push(0,type==='floor'?1:0,0);
      if(type==='floor'&&projectFloorUv)uvs.push(point.x/4.5,point.z/4.5);
      else uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
    }
    if(index){for(let i=0;i<index.count;i++)indices.push(base+index.getX(i));}
    else for(let i=0;i<position.count;i++)indices.push(base+i);
    vertexCount+=position.count;
  });
  flush();
  return outputs;
}

function getSurfaceBounds(sources){
  const bounds={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};
  sources.forEach(mesh=>{
    const b=mesh.userData&&mesh.userData.bounds;
    if(b){bounds.minX=Math.min(bounds.minX,b.minX);bounds.maxX=Math.max(bounds.maxX,b.maxX);bounds.minZ=Math.min(bounds.minZ,b.minZ);bounds.maxZ=Math.max(bounds.maxZ,b.maxZ);}
    else if(mesh.userData){bounds.minX=Math.min(bounds.minX,mesh.userData.minX??mesh.position.x);bounds.maxX=Math.max(bounds.maxX,mesh.userData.maxX??mesh.position.x);bounds.minZ=Math.min(bounds.minZ,mesh.userData.minZ??mesh.position.z);bounds.maxZ=Math.max(bounds.maxZ,mesh.userData.maxZ??mesh.position.z);}
  });
  return bounds;
}

function isCathedralStartingRoomWall(mesh){
  const d=mesh&&mesh.userData;
  return !!(d&&d.isRoomBatch&&Math.abs(d.minX-stageBounds.minX)<0.01&&Math.abs(d.minZ-stageBounds.minZ)<0.01&&Math.abs(d.floorY-FLOOR_LEVELS[0])<0.01);
}

function mergeStageTwoRoomSurfaceMeshes(){
  const materials=getCathedralPbrMaterials();
  const preservedFloors=floorMeshes.filter(mesh=>mesh.userData&&mesh.userData.preserveCathedralEntry);
  const sourceFloors=floorMeshes.filter(mesh=>!preservedFloors.includes(mesh));
  const floorGroups=new Map();
  sourceFloors.forEach(mesh=>{
    const isCeiling=!!mesh.userData?.isCeiling,y=mesh.userData?.surfaceY??mesh.position.y,key=`${isCeiling?'c':'f'}:${Number(y).toFixed(3)}`;
    if(!floorGroups.has(key))floorGroups.set(key,{sources:[],isCeiling,y:Number(y)});
    floorGroups.get(key).sources.push(mesh);
  });
  const mergedFloors=[];
  floorGroups.forEach(group=>{
    const bounds=getSurfaceBounds(group.sources);
    const surfaceRegions=group.sources.map(source=>source.userData&&source.userData.bounds).filter(Boolean);
    mergeStaticSurfaceMeshes(group.sources,materials.floor,'floor',group.y).forEach(mesh=>{
      mesh.castShadow=false;mesh.receiveShadow=!group.isCeiling;
      mesh.userData={isCathedralPbr:true,isCeiling:group.isCeiling,surfaceY:group.y,bounds,surfaceRegions};
      scene.add(mesh);mergedFloors.push(mesh);
    });
    disposeMergedSurfaceSources(group.sources,materials.floor);
  });
  floorMeshes=preservedFloors.concat(mergedFloors);

  const startWalls=wallMeshes.filter(isCathedralStartingRoomWall);
  const sourceWalls=wallMeshes.filter(mesh=>mesh.userData?.isRoomBatch&&!isCathedralStartingRoomWall(mesh));
  const unbatchedWalls=wallMeshes.filter(mesh=>!mesh.userData?.isRoomBatch);
  const wallGroups=new Map();
  sourceWalls.forEach(mesh=>{
    const y=Number(mesh.userData.floorY)||0,key=y.toFixed(3);
    if(!wallGroups.has(key))wallGroups.set(key,{sources:[],floorY:y});
    wallGroups.get(key).sources.push(mesh);
  });
  const mergedWalls=[];
  wallGroups.forEach(group=>{
    const bounds=getSurfaceBounds(group.sources),colliders=group.sources.flatMap(mesh=>mesh.userData.colliders||[]);
    mergeStaticSurfaceMeshes(group.sources,materials.wall,'wall').forEach(mesh=>{
      mesh.castShadow=false;mesh.receiveShadow=false;
      mesh.userData={isRoomBatch:true,isStage2MergedSurface:true,colliders,targetOpacity:1,
        cx:(bounds.minX+bounds.maxX)/2,cy:group.floorY+5.25,cz:(bounds.minZ+bounds.maxZ)/2,
        minX:bounds.minX,maxX:bounds.maxX,minZ:bounds.minZ,maxZ:bounds.maxZ,
        w:bounds.maxX-bounds.minX,h:10.5,d:bounds.maxZ-bounds.minZ,floorY:group.floorY};
      scene.add(mesh);mergedWalls.push(mesh);
    });
    disposeMergedSurfaceSources(group.sources,materials.wall);
  });
  wallMeshes=unbatchedWalls.concat(startWalls,mergedWalls);
}

function mergeCathedralRouteSurfaces(root){
  if(!root||currentLocation!==1)return;
  const materials=getCathedralPbrMaterials();
  [[materials.wall,'wall'],[materials.floor,'floor']].forEach(([material,type])=>{
    const sources=root.children.filter(child=>child.isMesh&&child.material===material);
    if(!sources.length)return;
    mergeStaticSurfaceMeshes(sources,material,type,0,type!=='floor').forEach(mesh=>{
      mesh.castShadow=false;mesh.receiveShadow=type==='floor';
      mesh.userData={isCathedralPbr:true,isCathedralRouteSurface:true,isCeiling:false,surfaceY:0};root.add(mesh);
    });
    disposeMergedSurfaceSources(sources,material);
  });
}

function applyUnifiedCathedralSurfaces(){
  if(currentLocation===1){
    mergeStageTwoRoomSurfaceMeshes();
    const materials=getCathedralPbrMaterials();
    floorMeshes.forEach(mesh=>{
      if(mesh.userData?.preserveCathedralEntry)return;
      mesh.material=materials.floor;mesh.castShadow=false;mesh.receiveShadow=!mesh.userData?.isCeiling;
    });
    wallMeshes.forEach(mesh=>{
      if(isCathedralStartingRoomWall(mesh))return;
      mesh.material=materials.wall;mesh.castShadow=false;mesh.receiveShadow=false;
    });
    return;
  }
  const yharnamSurfacePass=currentLocation===0;
  const t=yharnamSurfacePass?null:createSurfaceTextures();
  const chapelMaps=yharnamSurfacePass?getChapelTextureAssets():null;
  const apply=(mesh,type)=>{
    if(!mesh||!mesh.material)return;
    const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    materials.forEach(material=>{
      if(!material||((material.name||'').toLowerCase().includes('glass')))return;
      material.color.setHex(0xffffff);
      if(yharnamSurfacePass){
        material.map=type==='floor'?chapelMaps.floor:chapelMaps.wall;
        material.normalMap=null;material.bumpMap=null;material.roughnessMap=null;material.metalnessMap=null;
        material.roughness=0.94;material.metalness=0;
      }else{
        material.map=type==='floor'?t.floor:t.wall;
        material.normalMap=type==='floor'?t.floorNormal:t.wallNormal;
        material.roughnessMap=type==='floor'?t.floorRoughness:t.wallRoughness;
        material.normalScale=new THREE.Vector2(.62,.62);material.roughness=.92;material.metalness=.02;
      }
      material.needsUpdate=true;
    });
  };
  floorMeshes.forEach(mesh=>{
    apply(mesh,'floor');
    if(yharnamSurfacePass){
      const positions=mesh.geometry&&mesh.geometry.attributes.position,uv=mesh.geometry&&mesh.geometry.attributes.uv;
      if(positions&&uv){
        for(let i=0;i<positions.count;i++){
          const worldX=mesh.position.x+positions.getX(i),worldZ=mesh.position.z-positions.getY(i);
          uv.setXY(i,(worldX-stageBounds.minX)/ROOM_WORLD_SIZE,(stageBounds.minZ+ROOM_WORLD_SIZE-worldZ)/ROOM_WORLD_SIZE);
        }
        uv.needsUpdate=true;
      }
      mesh.castShadow=false;mesh.receiveShadow=false;
    }
  });
  wallMeshes.forEach(mesh=>{
    apply(mesh,'wall');
    if(yharnamSurfacePass){
      const isStartingChapelWall=mesh.userData&&mesh.userData.isRoomBatch
        &&Math.abs(mesh.userData.minX-stageBounds.minX)<0.01
        &&Math.abs(mesh.userData.minZ-stageBounds.minZ)<0.01
        &&Math.abs(mesh.userData.floorY-FLOOR_LEVELS[0])<0.01;
      if(!isStartingChapelWall){mesh.castShadow=false;mesh.receiveShadow=false;}
    }
  });
}

