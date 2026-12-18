let altarFireRefs=[];
let altarFireLight=null;
let altarEmberRefs=[];
let roomFlameGlowRefs=[];
let torchParticleSystems=[];
let flameGlowLightRefs=[];
let flameGlowAnchors=[];
let flameGlowLightSlots=[];
let flameGlowLastSelectionTime=null;
const flameGlowNearest=[null,null,null,null];
const flameGlowNearestDistances=[Infinity,Infinity,Infinity,Infinity];
const _flameGlowWorldPosition=new THREE.Vector3();
function createAltarFlameGeometry(){
  const profile=[[0,0.27,0],[0.1,0.36,-0.025],[0.24,0.37,0.015],[0.4,0.31,0.075],[0.57,0.25,0.13],[0.72,0.19,0.17],[0.85,0.13,0.105],[0.94,0.07,0.025],[1,0.012,-0.065]];
  const segments=16,vertices=[],indices=[];
  profile.forEach(([y,r,shift])=>{
    for(let i=0;i<segments;i++){
      const angle=i/segments*Math.PI*2;
      const uneven=1+Math.sin(angle*3+y*8)*0.055+Math.cos(angle*5-y*6)*0.025;
      const radius=r*uneven;
      vertices.push(Math.cos(angle)*radius+shift+Math.sin(y*9+angle*2)*0.018,y,Math.sin(angle)*radius*0.82);
    }
  });
  for(let row=0;row<profile.length-1;row++)for(let i=0;i<segments;i++){
    const a=row*segments+i,b=row*segments+(i+1)%segments,c=(row+1)*segments+i,d=(row+1)*segments+(i+1)%segments;
    indices.push(a,b,c,b,d,c);
  }
  const tip=vertices.length/3;vertices.push(0.12,1.08,0.02);
  const last=(profile.length-1)*segments;
  for(let i=0;i<segments;i++)indices.push(last+i,last+(i+1)%segments,tip);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  return geometry;
}
function createCandleFlameMesh(geometry,{x,y,z,scaleX=0.1,scaleY=0.27,scaleZ=0.1,phase=0,opacity=0.88,material=null,glow=true}){
  material=material||new THREE.MeshBasicMaterial({color:0xffbd5a,transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const flame=new THREE.Mesh(geometry,material);
  flame.position.set(x,y,z);flame.scale.set(scaleX,scaleY,scaleZ);flame.renderOrder=4;
  flame.userData={baseX:x,baseY:y,baseZ:z,baseScaleX:scaleX,baseScaleY:scaleY,baseScaleZ:scaleZ,baseRotation:0,phase,baseOpacity:opacity};
  if(glow)flameGlowAnchors.push(flame);
  return flame;
}
function addColumnCandleFlames(group,columns,phaseOffset=0){
  if(!group||!Array.isArray(columns)||!columns.length)return;
  const geometry=createAltarFlameGeometry(),material=new THREE.MeshBasicMaterial({color:0xffbd5a,transparent:true,opacity:0.88,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const bronze=new THREE.MeshStandardMaterial({color:0x55432e,metalness:0.66,roughness:0.42});
  const bracket=new THREE.InstancedMesh(new THREE.BoxGeometry(0.68,0.13,0.16),bronze,columns.length*4);
  const stem=new THREE.InstancedMesh(new THREE.BoxGeometry(0.13,0.52,0.13),bronze,columns.length*4);
  const transform=new THREE.Object3D(),particleSites=[];let mountIndex=0;
  columns.forEach((column,columnIndex)=>{
    for(let side=0;side<4;side++){
      const angle=side*Math.PI/2+Math.PI/4;
      const x=column.x+Math.cos(angle)*column.radius,z=column.z+Math.sin(angle)*column.radius,y=column.floorY+4.82;
      particleSites.push({x,y,z,phase:phaseOffset+columnIndex*0.71+side*0.43});
      transform.position.set(x,y-0.16,z);transform.rotation.set(0,angle,0);transform.scale.set(1,1,1);transform.updateMatrix();bracket.setMatrixAt(mountIndex,transform.matrix);
      transform.position.set(x,y-0.31,z);transform.updateMatrix();stem.setMatrixAt(mountIndex,transform.matrix);
      const flame=createCandleFlameMesh(geometry,{x,y,z,scaleX:0.16,scaleY:0.34,scaleZ:0.16,phase:phaseOffset+columnIndex*0.71+side*0.43,material});
      altarFireRefs.push(flame);group.add(flame);
      mountIndex++;
    }
  });
  bracket.instanceMatrix.needsUpdate=true;stem.instanceMatrix.needsUpdate=true;
  bracket.castShadow=false;bracket.receiveShadow=false;stem.castShadow=false;stem.receiveShadow=false;group.add(bracket,stem);
  addTorchAtmosphereParticles(group,particleSites,phaseOffset);
}
function addTorchAtmosphereParticles(group,sites,phaseOffset=0){
  // Искры и дым отключены для снижения числа draw calls и обновлений матриц.
}
function addRoomFlameGlowLights(group,rooms){
  if(!group||!Array.isArray(rooms))return;
  rooms.forEach((room,index)=>{
    const light=new THREE.PointLight(0xdd9933,2.8,ROOM_WORLD_SIZE*1.4,1);
    light.position.set(room.roomX+ROOM_WORLD_SIZE/2,room.floorY+4.9,room.roomZ+ROOM_WORLD_SIZE/2);
    light.userData.baseIntensity=2.8;light.userData.flickerPhase=room.roomX*1.7+room.roomZ*0.8+index*0.37;
    light.castShadow=false;registerGraphicsPointLight(light);group.add(light);
    roomFlameGlowRefs.push(light);
  });
}
function updateAltarFire(time){
  if(!altarFireRefs.length&&!roomFlameGlowRefs.length&&!torchParticleSystems.length&&!flameGlowAnchors.length)return;
  if(flameGlowAnchors.length){
    if(!flameGlowLightSlots.length&&typeof scene!=='undefined'&&scene){
      for(let index=0;index<4;index++){
        const light=new THREE.PointLight(0xdd9933,0,18,2);light.castShadow=false;light.visible=false;
        light.userData={targetAnchor:null,targetPosition:new THREE.Vector3(),flickerPhase:index,initialized:false};
        registerGraphicsPointLight(light);scene.add(light);flameGlowLightSlots.push(light);
      }
    }
    const sourcePosition=typeof hunter!=='undefined'&&hunter?hunter.position:null;
    if(flameGlowLastSelectionTime===null||time-flameGlowLastSelectionTime>=0.08){
      flameGlowLastSelectionTime=time;
      for(let index=0;index<4;index++){flameGlowNearest[index]=null;flameGlowNearestDistances[index]=Infinity;}
      flameGlowAnchors.forEach(flame=>{
        if(!flame||!flame.parent)return;
        let distance=0;
        if(sourcePosition){flame.getWorldPosition(_flameGlowWorldPosition);distance=_flameGlowWorldPosition.distanceToSquared(sourcePosition);}
        for(let index=0;index<4;index++){
          if(distance>=flameGlowNearestDistances[index])continue;
          for(let shift=3;shift>index;shift--){flameGlowNearest[shift]=flameGlowNearest[shift-1];flameGlowNearestDistances[shift]=flameGlowNearestDistances[shift-1];}
          flameGlowNearest[index]=flame;flameGlowNearestDistances[index]=distance;break;
        }
      });
    }
    flameGlowLightSlots.forEach((light,index)=>{
      const entry=flameGlowNearest[index];
      const data=light.userData;
      if(entry){
        entry.getWorldPosition(_flameGlowWorldPosition);data.targetPosition.copy(_flameGlowWorldPosition);data.targetPosition.y+=0.25;
        light.position.copy(data.targetPosition);data.initialized=true;
        data.targetAnchor=entry;data.flickerPhase=entry.userData.phase||index;
      }else data.targetAnchor=null;
      const level=Math.max(0,Math.min(200,Number(flameGlowBoost)||0)),scale=level/50;
      const targetIntensity=data.targetAnchor?(2.8+Math.sin(time*8+(data.flickerPhase||index))*0.85)*scale:0;
      light.intensity=targetIntensity>0?targetIntensity:0;
      light.visible=!!data.targetAnchor&&light.intensity>0.01;
    });
  }
  altarFireRefs.forEach(flame=>{
    const data=flame.userData,phase=data.phase;
    const pulse=0.92+Math.sin(time*8.5+phase)*0.1+Math.sin(time*17.3+phase*0.63)*0.055;
    flame.scale.set(data.baseScaleX*(1+Math.sin(time*7.8+phase)*0.055),data.baseScaleY*pulse,data.baseScaleZ*(1+Math.sin(time*11.2+phase)*0.07));
    flame.position.set(data.baseX+Math.sin(time*4.8+phase)*0.045,data.baseY+Math.sin(time*12+phase)*0.025,data.baseZ+Math.cos(time*4.1+phase)*0.035);
    flame.rotation.z=data.baseRotation+Math.sin(time*6.2+phase)*0.095;
    if(flame.material&&data.baseOpacity!==undefined)flame.material.opacity=data.baseOpacity*(0.86+Math.sin(time*13.1+phase)*0.1+Math.sin(time*21+phase)*0.04);
  });
  altarEmberRefs.forEach(ember=>{
    const data=ember.userData,p=(time*data.speed+data.phase)%1;
    ember.position.set(data.baseX+Math.sin(time*4+data.phase)*0.11,data.baseY+p*data.rise,data.baseZ+Math.cos(time*3.2+data.phase)*0.08);
    ember.material.opacity=(1-p)*(data.baseOpacity===undefined?0.76:data.baseOpacity);ember.scale.setScalar(data.baseSize*(1-p*0.38));
  });
  if(roomFlameGlowRefs.length){
    roomFlameGlowRefs=roomFlameGlowRefs.filter(light=>light&&light.parent);
    roomFlameGlowRefs.forEach(light=>{
      const data=light.userData,phase=data.flickerPhase||0;
      const level=Math.max(0,Math.min(200,Number(flameGlowBoost)||0)),scale=level/50;
      light.intensity=data.baseIntensity*scale+Math.sin(time*8+phase)*0.85*scale;
    });
  }
  flameGlowLightSlots.forEach((light,index)=>{
    if(!light.userData.targetAnchor&&light.intensity<=0.01)light.visible=false;
  });
  if(altarFireLight){const flicker=0.9+Math.sin(time*9.1)*0.09+Math.sin(time*17.7+0.7)*0.06;altarFireLight.intensity=2.15*flicker;altarFireLight.position.y=altarFireLight.userData.baseY+Math.sin(time*7.2)*0.045;}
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
  const material=new THREE.MeshStandardMaterial({color:palette.wall,map:tex.wall,normalMap:tex.wallNormal,normalScale:new THREE.Vector2(0.62,0.62),roughnessMap:tex.wallRoughness,roughness:0.92,metalness:0.02});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.userData={isRoomBatch:true,colliders:boxes,cx:(roomBounds.minX+roomBounds.maxX)/2,cy:floorY+5.25,cz:(roomBounds.minZ+roomBounds.maxZ)/2,minX:roomBounds.minX,maxX:roomBounds.maxX,minZ:roomBounds.minZ,maxZ:roomBounds.maxZ,w:roomBounds.maxX-roomBounds.minX,h:10.5,d:roomBounds.maxZ-roomBounds.minZ,floorY};
  scene.add(mesh); wallMeshes.push(mesh); wallColliders.push(...boxes);
}
