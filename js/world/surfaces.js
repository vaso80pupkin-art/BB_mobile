let altarFireRefs=[];
let altarFireLight=null;
let altarEmberRefs=[];
function createAltarFlameGeometry(){
  const profile=[[0,0.31,0],[0.12,0.41,0.015],[0.34,0.32,0.045],[0.58,0.22,0.105],[0.79,0.13,0.16],[0.94,0.055,0.205],[1,0.008,0.225]];
  const segments=9,vertices=[],indices=[];
  profile.forEach(([y,r,shift])=>{
    for(let i=0;i<segments;i++){
      const angle=i/segments*Math.PI*2;
      vertices.push(Math.cos(angle)*r+shift,y,Math.sin(angle)*r);
    }
  });
  for(let row=0;row<profile.length-1;row++)for(let i=0;i<segments;i++){
    const a=row*segments+i,b=row*segments+(i+1)%segments,c=(row+1)*segments+i,d=(row+1)*segments+(i+1)%segments;
    indices.push(a,b,c,b,d,c);
  }
  const tip=vertices.length/3;vertices.push(0.23,1.04,0);
  const last=(profile.length-1)*segments;
  for(let i=0;i<segments;i++)indices.push(last+i,last+(i+1)%segments,tip);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  return geometry;
}
function updateAltarFire(time){
  if(!altarFireRefs.length)return;
  altarFireRefs.forEach(flame=>{
    const data=flame.userData,phase=data.phase;
    const pulse=0.93+Math.sin(time*8.5+phase)*0.095+Math.sin(time*15.7+phase*0.63)*0.045;
    flame.scale.set(data.baseScaleX*(1+Math.sin(time*7+phase)*0.035),data.baseScaleY*pulse,data.baseScaleZ*(1+Math.sin(time*9+phase)*0.045));
    flame.position.set(data.baseX+Math.sin(time*4.2+phase)*0.035,data.baseY+Math.sin(time*10+phase)*0.018,data.baseZ+Math.cos(time*3.7+phase)*0.025);
    flame.rotation.z=data.baseRotation+Math.sin(time*5.4+phase)*0.065;
  });
  altarEmberRefs.forEach(ember=>{
    const data=ember.userData,p=(time*data.speed+data.phase)%1;
    ember.position.set(data.baseX+Math.sin(time*4+data.phase)*0.11,data.baseY+p*data.rise,data.baseZ+Math.cos(time*3.2+data.phase)*0.08);
    ember.material.opacity=(1-p)*0.76;ember.scale.setScalar(data.baseSize*(1-p*0.38));
  });
  if(altarFireLight){const flicker=0.92+Math.sin(time*8.2)*0.08+Math.sin(time*15.3+0.7)*0.045;altarFireLight.intensity=1.8*flicker;altarFireLight.position.y=altarFireLight.userData.baseY+Math.sin(time*6.5)*0.025;}
}

function splitSurfaceRegionAroundRect(region,bounds){
  const x0=Math.max(region.x0,bounds.minX),x1=Math.min(region.x1,bounds.maxX),z0=Math.max(region.z0,bounds.minZ),z1=Math.min(region.z1,bounds.maxZ);
  if(x0>=x1||z0>=z1)return [region];
  const pieces=[];
  if(z0>region.z0)pieces.push({x0:region.x0,x1:region.x1,z0:region.z0,z1:z0});
  if(z1<region.z1)pieces.push({x0:region.x0,x1:region.x1,z0:z1,z1:region.z1});
  if(x0>region.x0)pieces.push({x0:region.x0,x1,z0,z1});
  if(x1<region.x1)pieces.push({x0:x1,x1:region.x1,z0,z1});
  pieces.push({x0,x1,z0,z1,preserveCathedralEntry:true});
  return pieces;
}

function createCobblestoneFloor(width,ox,oz,depth=width,levelY=0,holes=[],ceiling=false,segmentSpacing=3){
  if(!scene) return;
  const surfaces=createSurfaceTextures();
  surfaces.floor.repeat.set(Math.max(1,width/4.5),Math.max(1,depth/4.5));
  surfaces.floorBump.repeat.set(Math.max(1,width/4.5),Math.max(1,depth/4.5));
  surfaces.floorNormal.repeat.copy(surfaces.floor.repeat);
  surfaces.floorRoughness.repeat.copy(surfaces.floor.repeat);
  let regions=[{x0:ox,x1:ox+width,z0:oz,z1:oz+depth}];
  holes.forEach(hole=>{
    const next=[];
    regions.forEach(region=>{
      const x0=Math.max(region.x0,hole.x0),x1=Math.min(region.x1,hole.x1),z0=Math.max(region.z0,hole.z0),z1=Math.min(region.z1,hole.z1);
      if(x0>=x1||z0>=z1){next.push(region);return;}
      if(z0>region.z0) next.push({x0:region.x0,x1:region.x1,z0:region.z0,z1:z0});
      if(z1<region.z1) next.push({x0:region.x0,x1:region.x1,z0:z1,z1:region.z1});
      if(x0>region.x0) next.push({x0:region.x0,x1:x0,z0:z0,z1:z1});
      if(x1<region.x1) next.push({x0:x1,x1:region.x1,z0:z0,z1:z1});
    });
    regions=next;
  });
  const preserveStartRoom=currentLocation===1&&((!ceiling&&Math.abs(levelY-FLOOR_LEVELS[0])<0.01)||(ceiling&&Math.abs(levelY-15.5)<0.01));
  if(preserveStartRoom){
    const startBounds={minX:stageBounds.minX,maxX:stageBounds.minX+ROOM_WORLD_SIZE,minZ:stageBounds.minZ,maxZ:stageBounds.minZ+ROOM_WORLD_SIZE};
    regions=regions.flatMap(region=>splitSurfaceRegionAroundRect(region,startBounds));
  }
  regions.forEach(r=>addCobblePatch(r.x1-r.x0,r.z1-r.z0,(r.x0+r.x1)/2,(r.z0+r.z1)/2,levelY,ceiling,segmentSpacing,r.preserveCathedralEntry?{preserveCathedralEntry:true}:null));
}

let roomWallUnitGeometry=null;
function addRoomWallBatch(boxes,roomBounds,floorY,locationIndex=currentLocation){
  if(!boxes.length) return;
  if(!roomWallUnitGeometry) roomWallUnitGeometry=new THREE.BoxGeometry(1,1,1);
  const p=roomWallUnitGeometry.attributes.position.array,n=roomWallUnitGeometry.attributes.normal.array,u=roomWallUnitGeometry.attributes.uv.array,idx=roomWallUnitGeometry.index.array;
  const positions=[],normals=[],uvs=[],indices=[];
  boxes.forEach(box=>{
    const width=box.maxX-box.minX,height=box.maxY-box.minY,depth=box.maxZ-box.minZ,base=positions.length/3;
    for(let i=0;i<p.length;i+=3) positions.push(p[i]*width+box.cx,p[i+1]*height+box.cy,p[i+2]*depth+box.cz);
    for(let i=0;i<n.length;i++) normals.push(n[i]);
    for(let i=0;i<u.length;i+=2){
      const normalX=n[(i/2)*3];
      const faceWidth=Math.abs(normalX)>0.5?box.maxZ-box.minZ:(box.maxX-box.minX);
      uvs.push(u[i]*Math.max(0.5,faceWidth/4.5),u[i+1]*Math.max(0.5,box.h/4.5));
    }
    for(let i=0;i<idx.length;i++) indices.push(base+idx[i]);
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices); geometry.computeBoundingSphere();
  const tex=createSurfaceTextures(),palette=getLocationVisualPalette(locationIndex);
  const material=new THREE.MeshStandardMaterial({color:palette.wall,map:tex.wall,normalMap:tex.wallNormal,normalScale:new THREE.Vector2(0.62,0.62),roughnessMap:tex.wallRoughness,roughness:0.92,metalness:0.02,transparent:true,opacity:1});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.userData={isRoomBatch:true,colliders:boxes,targetOpacity:1,cx:(roomBounds.minX+roomBounds.maxX)/2,cy:floorY+5.25,cz:(roomBounds.minZ+roomBounds.maxZ)/2,minX:roomBounds.minX,maxX:roomBounds.maxX,minZ:roomBounds.minZ,maxZ:roomBounds.maxZ,w:roomBounds.maxX-roomBounds.minX,h:10.5,d:roomBounds.maxZ-roomBounds.minZ,floorY};
  scene.add(mesh); wallMeshes.push(mesh); wallColliders.push(...boxes);
}

