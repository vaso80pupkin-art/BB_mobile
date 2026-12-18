function makeLancetShape(width,height){
  const half=width/2,shape=new THREE.Shape();
  shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(half,height*0.62);
  shape.quadraticCurveTo(half,height*0.82,0,height);
  shape.quadraticCurveTo(-half,height*0.82,-half,height*0.62);shape.closePath();
  return shape;
}

let chapelTextureAssets=null;
let chapelReferenceWindowLoadToken=0;
function getChapelTextureAssets(){
  if(chapelTextureAssets) return chapelTextureAssets;
  const loader=new THREE.TextureLoader();
  const load=(file,repeatX=1,repeatY=1,isColor=false)=>{
    const texture=loader.load(assetUrl(GameAssets.textures.chapelDirectory+file),undefined,undefined,error=>console.warn('[BB] Не удалось загрузить текстуру часовни:',file,error));
    texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(repeatX,repeatY);
    texture.anisotropy=renderer?Math.min(8,renderer.capabilities.getMaxAnisotropy()):1;
    if(isColor&&THREE.sRGBEncoding!==undefined) texture.encoding=THREE.sRGBEncoding;
    return texture;
  };
  chapelTextureAssets={
    wall:load('wall-albedo.webp',1,1,true),
    wallDamaged:load('wall-damaged-albedo.webp',1,1,true),
    wallDamagedNormal:load('wall-damaged-normal.webp',1,1),
    wallDamagedRoughness:load('wall-damaged-roughness.webp',1,1),
    floor:load('floor-albedo.webp',6,6,true),
    floorNormal:load('floor-normal.webp',6,6),
    floorRoughness:load('floor-roughness.webp',6,6),
    floorRubble:load('floor-rubble-albedo.webp',1,1,true),
    floorRubbleNormal:load('floor-rubble-normal.webp',1,1),
    floorRubbleRoughness:load('floor-rubble-roughness.webp',1,1),
    glass:load('stained-glass.webp',1,1,true)
  };
  return chapelTextureAssets;
}

let chapelWindowRayTexture=null;
function getChapelWindowRayTexture(){
  if(chapelWindowRayTexture)return chapelWindowRayTexture;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
  const context=canvas.getContext('2d');
  const lengthFade=context.createLinearGradient(0,0,0,512);
  lengthFade.addColorStop(0,'rgba(255,255,255,0.18)');lengthFade.addColorStop(0.32,'rgba(255,255,255,0.22)');
  lengthFade.addColorStop(0.78,'rgba(255,255,255,0.11)');lengthFade.addColorStop(1,'rgba(255,255,255,0.02)');
  context.fillStyle=lengthFade;context.fillRect(0,0,256,512);context.globalCompositeOperation='destination-in';
  const edgeFade=context.createLinearGradient(0,0,256,0);
  edgeFade.addColorStop(0,'rgba(255,255,255,0)');edgeFade.addColorStop(0.18,'rgba(255,255,255,0.55)');
  edgeFade.addColorStop(0.5,'rgba(255,255,255,0.88)');edgeFade.addColorStop(0.82,'rgba(255,255,255,0.55)');edgeFade.addColorStop(1,'rgba(255,255,255,0)');
  context.fillStyle=edgeFade;context.fillRect(0,0,256,512);context.globalCompositeOperation='source-over';
  chapelWindowRayTexture=new THREE.CanvasTexture(canvas);
  chapelWindowRayTexture.wrapS=THREE.ClampToEdgeWrapping;chapelWindowRayTexture.wrapT=THREE.ClampToEdgeWrapping;
  chapelWindowRayTexture.minFilter=THREE.LinearFilter;chapelWindowRayTexture.magFilter=THREE.LinearFilter;chapelWindowRayTexture.generateMipmaps=false;
  if(THREE.sRGBEncoding!==undefined)chapelWindowRayTexture.encoding=THREE.sRGBEncoding;
  return chapelWindowRayTexture;
}

function createChapelMoonBreachGeometry(boxes){
  const unit=new THREE.BoxGeometry(1,1,1),p=unit.attributes.position.array,n=unit.attributes.normal.array,u=unit.attributes.uv.array,idx=unit.index.array;
  const positions=[],normals=[],uvs=[],indices=[];
  boxes.forEach(box=>{
    const width=box.maxX-box.minX,height=box.maxY-box.minY,depth=box.maxZ-box.minZ,cx=(box.minX+box.maxX)/2,cy=(box.minY+box.maxY)/2,cz=(box.minZ+box.maxZ)/2,base=positions.length/3;
    for(let i=0;i<p.length;i+=3)positions.push(p[i]*width+cx,p[i+1]*height+cy,p[i+2]*depth+cz);
    for(let i=0;i<n.length;i++)normals.push(n[i]);
    for(let i=0;i<u.length;i+=2){
      const faceWidth=Math.abs(n[(i/2)*3])>0.5?depth:width;
      uvs.push(u[i]*Math.max(0.5,faceWidth/4.5),u[i+1]*Math.max(0.5,height/4.5));
    }
    for(let i=0;i<idx.length;i++)indices.push(base+idx[i]);
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);geometry.computeBoundingSphere();unit.dispose();
  return geometry;
}

function addChapelMoonBreachBarrier(group,room,floorY,material){
  const gap=getChapelMoonGap(room.roomX),width=gap.end-gap.start,depth=0.72,boxes=[];
  const addBox=(minX,maxX,bottom,top)=>{
    const minY=floorY+bottom,maxY=floorY+top,minZ=room.roomZ-depth/2,maxZ=room.roomZ+depth/2;
    boxes.push({minX,maxX,minY,maxY,minZ,maxZ,cx:(minX+maxX)/2,cy:(minY+maxY)/2,cz:room.roomZ,w:maxX-minX,h:maxY-minY,d:depth,floorY,isChapelMoonBreach:true});
  };
  addBox(gap.start,gap.end,0,CHAPEL_MOON_GAP_GUARD_BOTTOM);
  for(let slice=0;slice<CHAPEL_MOON_GAP_BOTTOMS.length;slice++){
    const x0=gap.start+width*CHAPEL_MOON_GAP_CUTS[slice],x1=gap.start+width*CHAPEL_MOON_GAP_CUTS[slice+1];
    addBox(x0,x1,CHAPEL_MOON_GAP_GUARD_BOTTOM,CHAPEL_MOON_GAP_BOTTOMS[slice]);
  }
  const mesh=new THREE.Mesh(createChapelMoonBreachGeometry(boxes),material);
  mesh.name='chapel-moon-breach-barrier';mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={isChapelMoonBreach:true,colliders:boxes};
  group.add(mesh);wallColliders.push(...boxes);
  return {mesh,colliders:boxes};
}

function addChapelMoonBreachRubble(group,breach){
  if(!group||!breach||breach.rubbleAdded)return;
  const random=seededRandom(0x6d6f6f6e),transform=new THREE.Object3D();
  const blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),breach.stoneMaterial,20);
  for(let i=0;i<14;i++){
    const side=i%2===0?-1:1,width=0.32+random()*0.48,height=0.18+random()*0.28,depth=0.3+random()*0.48;
    const outside=i%4===0;
    transform.position.set(breach.centerX+side*(0.72+random()*0.88),breach.floorY+height/2,breach.wallZ+(outside?-1:1)*(0.55+random()*(outside?1.1:2.0)));
    transform.rotation.set((random()-0.5)*0.32,random()*Math.PI*2,(random()-0.5)*0.28);
    transform.scale.set(width,height,depth);transform.updateMatrix();blocks.setMatrixAt(i,transform.matrix);
  }
  // Rough remnants along both lower corners; keep the central 1.2 m route unobstructed.
  for(let i=0;i<6;i++){
    const side=i<3?-1:1,width=0.16+random()*0.08,height=0.12+random()*0.19,depth=0.22+random()*0.2;
    transform.position.set(breach.centerX+side*(0.77+random()*0.04),breach.floorY+height/2,breach.wallZ+0.12+random()*0.28);
    transform.rotation.set((random()-0.5)*0.3,random()*Math.PI*2,(random()-0.5)*0.24);
    transform.scale.set(width,height,depth);transform.updateMatrix();blocks.setMatrixAt(14+i,transform.matrix);
  }
  blocks.name='chapel-moon-breach-floor-rubble-and-jagged-bottom-edge';blocks.instanceMatrix.needsUpdate=true;blocks.castShadow=true;blocks.receiveShadow=true;blocks.frustumCulled=false;
  const chips=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.34,0),breach.rubbleMaterial,20);
  for(let i=0;i<20;i++){
    const side=i%2===0?-1:1,size=0.24+random()*0.42,outside=i%5===0;
    transform.position.set(breach.centerX+side*(0.55+random()*1.15),breach.floorY+0.08+random()*0.1,breach.wallZ+(outside?-1:1)*(0.35+random()*2.35));
    transform.rotation.set(random()*Math.PI,random()*Math.PI,random()*Math.PI);transform.scale.set(size,0.55+random()*0.7,size*0.8);transform.updateMatrix();chips.setMatrixAt(i,transform.matrix);
  }
  chips.name='chapel-moon-breach-stone-chips';chips.instanceMatrix.needsUpdate=true;chips.castShadow=true;chips.receiveShadow=true;chips.frustumCulled=false;
  group.add(blocks,chips);breach.rubbleAdded=true;
}

function addChapelBossExitRubble(breach){
  if(!breach||breach.rubbleAdded)return;
  const random=seededRandom(0xb055e17),transform=new THREE.Object3D();
  const blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),breach.stoneMaterial,14);
  for(let i=0;i<14;i++){
    const side=i%2?1:-1,height=0.16+random()*0.34,width=0.35+random()*0.58,depth=0.3+random()*0.5;
    transform.position.set(breach.centerX+side*(1.5+random()*1.15),breach.floorY+height/2,breach.wallZ+0.35+random()*1.6);
    transform.rotation.set((random()-0.5)*0.3,random()*Math.PI*2,(random()-0.5)*0.26);
    transform.scale.set(width,height,depth);transform.updateMatrix();blocks.setMatrixAt(i,transform.matrix);
  }
  const chips=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.34,0),breach.rubbleMaterial,18);
  for(let i=0;i<18;i++){
    const side=i%2?1:-1,size=0.2+random()*0.36;
    transform.position.set(breach.centerX+side*(0.95+random()*1.75),breach.floorY+0.08+random()*0.1,breach.wallZ+0.3+random()*2.1);
    transform.rotation.set(random()*Math.PI,random()*Math.PI,random()*Math.PI);transform.scale.set(size,0.5+random()*0.8,size*0.82);transform.updateMatrix();chips.setMatrixAt(i,transform.matrix);
  }
  blocks.name='chapel-boss-exit-masonry-rubble';blocks.instanceMatrix.needsUpdate=true;blocks.castShadow=true;blocks.receiveShadow=true;blocks.frustumCulled=false;
  chips.name='chapel-boss-exit-stone-chips';chips.instanceMatrix.needsUpdate=true;chips.castShadow=true;chips.receiveShadow=true;chips.frustumCulled=false;
  breach.group.add(blocks,chips);breach.rubbleAdded=true;
}

function buildChapelBossExitBreach(room){
  if(!room||!scene)return null;
  const maps=getChapelTextureAssets(),group=new THREE.Group(),centerX=room.roomX+ROOM_WORLD_SIZE/2,wallZ=room.roomZ+ROOM_WORLD_SIZE-cellSize;
  const halfWidth=2.4,depth=0.72,baseTop=5.15,topHeights=[6.1,7.15,6.65,7.4,6.55,7.05],boxes=[];
  const addBox=(minX,maxX,bottom,top)=>{
    const minY=room.floorY+bottom,maxY=room.floorY+top,minZ=wallZ-depth/2,maxZ=wallZ+depth/2;
    boxes.push({minX,maxX,minY,maxY,minZ,maxZ,cx:(minX+maxX)/2,cy:(minY+maxY)/2,cz:wallZ,w:maxX-minX,h:maxY-minY,d:depth,floorY:room.floorY,isChapelBossExitBreach:true});
  };
  addBox(centerX-halfWidth,centerX+halfWidth,0,baseTop);
  for(let i=0;i<topHeights.length;i++){
    const x0=centerX-halfWidth+(2*halfWidth)*i/topHeights.length,x1=centerX-halfWidth+(2*halfWidth)*(i+1)/topHeights.length;
    addBox(x0,x1,baseTop,topHeights[i]);
  }
  const breach={group,mesh:null,colliders:[],centerX,wallZ,floorY:room.floorY,stoneMaterial:maps.wallDamaged,rubbleMaterial:maps.wall,rubbleAdded:false};
  group.userData.isChapelBossExitBreach=true;group.userData.chapelBossExitBreach=breach;
  if(campaignProgress.brokenSecrets[CHAPEL_BOSS_EXIT_BREACH_KEY])addChapelBossExitRubble(breach);
  else{
    const material=new THREE.MeshStandardMaterial({color:0x5c5e66,map:maps.wallDamaged,normalMap:maps.wallDamagedNormal,roughnessMap:maps.wallDamagedRoughness,roughness:0.97});
    const mesh=new THREE.Mesh(createChapelMoonBreachGeometry(boxes),material);
    mesh.name='chapel-boss-exit-breakable-masonry';mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={isChapelBossExitBreach:true,colliders:boxes};
    group.add(mesh);wallColliders.push(...boxes);breach.mesh=mesh;breach.colliders=boxes;
  }
  scene.add(group);envObjects.push({mesh:group});
  return breach;
}

function buildOedonChapelFoyer(room,floorY){
  if(!room||!scene) return;
  const group=new THREE.Group(),cx=room.roomX+ROOM_WORLD_SIZE/2,cz=room.roomZ+ROOM_WORLD_SIZE/2;
  const chapelMaps=getChapelTextureAssets();
  const surfaces=createSurfaceTextures();
  const stone=new THREE.MeshStandardMaterial({color:0x5c5e66,map:chapelMaps.wall,normalMap:surfaces.wallNormal,normalScale:new THREE.Vector2(0.48,0.48),roughnessMap:surfaces.wallRoughness,roughness:0.97});
  const darkStone=new THREE.MeshStandardMaterial({color:0x2e3038,map:chapelMaps.wall,normalMap:surfaces.wallNormal,normalScale:new THREE.Vector2(0.42,0.42),roughnessMap:surfaces.wallRoughness,roughness:0.97,metalness:0.01});
  const brass=new THREE.MeshStandardMaterial({color:0x463d34,roughness:0.84,metalness:0.28});
  const stainedGlass=new THREE.MeshBasicMaterial({color:0xffffff,map:chapelMaps.glass,side:THREE.DoubleSide,toneMapped:false});
  const makeBox=(w,h,d,material,x,y,z)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;};
  const makeBeam=(a,b,width,depth,material)=>{
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),direction=end.clone().sub(start);
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,direction.length(),depth),material);
    mesh.position.copy(start.add(end).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
    mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
  };
  const addBrokenFloor=()=>{
    const random=seededRandom(0x0ed04),clusters=[[cx-19,cz-15,3.35,2.55],[cx+19,cz-14.5,3.1,2.3],[cx-19.5,cz+15,3.35,2.5],[cx+18.5,cz+15.5,3.05,2.45]];
    const brokenSurface=new THREE.MeshStandardMaterial({color:0xffffff,map:chapelMaps.floorRubble,normalMap:chapelMaps.floorRubbleNormal,normalScale:new THREE.Vector2(0.82,0.82),roughnessMap:chapelMaps.floorRubbleRoughness,roughness:0.96,metalness:0.01,side:THREE.DoubleSide});
    const makeShape=(radiusX,radiusZ,points)=>{
      const shape=new THREE.Shape();
      for(let i=0;i<points;i++){
        const angle=i/points*Math.PI*2+(random()-0.5)*0.2,scale=0.58+random()*0.58;
        const px=Math.cos(angle)*radiusX*scale,pz=Math.sin(angle)*radiusZ*scale;
        if(i===0)shape.moveTo(px,pz);else shape.lineTo(px,pz);
      }
      shape.closePath();return shape;
    };
    const mapShapeUvs=(geometry,rx,rz)=>{
      const positions=geometry.getAttribute('position'),uvs=geometry.getAttribute('uv'),angle=random()*Math.PI*2,cos=Math.cos(angle),sin=Math.sin(angle),offsetU=random(),offsetV=random();
      for(let i=0;i<uvs.count;i++){
        const px=positions.getX(i)/(rx*2),py=positions.getY(i)/(rz*2);
        uvs.setXY(i,0.5+cos*px-sin*py+offsetU,0.5+sin*px+cos*py+offsetV);
      }
      uvs.needsUpdate=true;
    };
    const shardShape=new THREE.Shape();
    shardShape.moveTo(-0.55,-0.34);shardShape.lineTo(-0.18,-0.54);shardShape.lineTo(0.39,-0.43);shardShape.lineTo(0.58,-0.04);
    shardShape.lineTo(0.28,0.46);shardShape.lineTo(-0.14,0.52);shardShape.lineTo(-0.52,0.22);shardShape.closePath();
    const shardGeometry=new THREE.ExtrudeGeometry(shardShape,{depth:0.2,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:0.025,bevelThickness:0.018});
    shardGeometry.rotateX(-Math.PI/2);
    const chipGeometry=new THREE.IcosahedronGeometry(0.2,0);
    const shards=new THREE.InstancedMesh(shardGeometry,brokenSurface,clusters.length*12);
    const chips=new THREE.InstancedMesh(chipGeometry,brokenSurface,clusters.length*24);
    const transform=new THREE.Object3D();let shardIndex=0,chipIndex=0;
    clusters.forEach(([px,pz,rx,rz])=>{
      const damageGeometry=new THREE.ShapeGeometry(makeShape(rx,rz,15),1);mapShapeUvs(damageGeometry,rx,rz);damageGeometry.rotateX(-Math.PI/2);
      const damage=new THREE.Mesh(damageGeometry,brokenSurface);damage.position.set(px,floorY+0.028,pz);damage.receiveShadow=true;group.add(damage);
      for(let i=0;i<12;i++){
        const angle=random()*Math.PI*2,dist=0.72+random()*0.72,stretch=0.62+random()*0.6;
        transform.position.set(px+Math.cos(angle)*rx*dist,floorY+0.035+random()*0.08,pz+Math.sin(angle)*rz*dist);
        transform.rotation.set((random()-0.5)*0.38,random()*Math.PI*2,(random()-0.5)*0.3);
        transform.scale.set(stretch,0.55+random()*1.15,0.45+random()*0.72);transform.updateMatrix();shards.setMatrixAt(shardIndex++,transform.matrix);
      }
      for(let i=0;i<24;i++){
        const angle=random()*Math.PI*2,dist=Math.sqrt(random())*0.92;
        transform.position.set(px+Math.cos(angle)*rx*dist,floorY+0.045+random()*0.13,pz+Math.sin(angle)*rz*dist);
        transform.rotation.set(random()*Math.PI,random()*Math.PI,random()*Math.PI);
        transform.scale.set(0.35+random()*0.9,0.3+random()*0.72,0.35+random()*0.88);transform.updateMatrix();chips.setMatrixAt(chipIndex++,transform.matrix);
      }
    });
    shards.count=shardIndex;chips.count=chipIndex;shards.instanceMatrix.needsUpdate=true;chips.instanceMatrix.needsUpdate=true;
    shards.castShadow=false;shards.receiveShadow=true;chips.castShadow=false;chips.receiveShadow=true;
    group.add(shards,chips);
  };

  const chapelWall=wallMeshes.find(wall=>wall.userData&&wall.userData.isRoomBatch&&Math.abs(wall.userData.minX-room.roomX)<0.01&&Math.abs(wall.userData.minZ-room.roomZ)<0.01&&Math.abs(wall.userData.floorY-floorY)<0.01);
  if(chapelWall){
    chapelWall.material.map=chapelMaps.wallDamaged;chapelWall.material.normalMap=chapelMaps.wallDamagedNormal;chapelWall.material.roughnessMap=chapelMaps.wallDamagedRoughness;
    chapelWall.material.normalScale.set(0.62,0.62);chapelWall.material.color.setHex(0x5c5e66);chapelWall.material.roughness=0.97;chapelWall.material.metalness=0;
    chapelWall.material.needsUpdate=true;
  }
  const floorWash=new THREE.Mesh(new THREE.PlaneGeometry(cellSize*mazeSize,cellSize*mazeSize),new THREE.MeshStandardMaterial({color:0x8f9299,map:chapelMaps.floor,normalMap:chapelMaps.floorNormal,normalScale:new THREE.Vector2(0.72,0.72),roughnessMap:chapelMaps.floorRoughness,roughness:0.95,metalness:0.01}));
  floorWash.rotation.x=-Math.PI/2;floorWash.position.set(cx,floorY+0.018,cz);floorWash.receiveShadow=true;group.add(floorWash);addBrokenFloor();
  const medallionGeometry=new THREE.CircleGeometry(5.06,64),medallionUv=medallionGeometry.getAttribute('uv');
  for(let i=0;i<medallionUv.count;i++){medallionUv.setXY(i,0.5+(medallionUv.getX(i)-0.5)*0.2,0.5+(medallionUv.getY(i)-0.5)*0.2);}
  medallionUv.needsUpdate=true;
  const medallion=new THREE.Mesh(medallionGeometry,new THREE.MeshStandardMaterial({color:0x858890,map:chapelMaps.floor,normalMap:chapelMaps.floorNormal,normalScale:new THREE.Vector2(0.64,0.64),roughnessMap:chapelMaps.floorRoughness,roughness:0.97,metalness:0.01}));
  medallion.rotation.x=-Math.PI/2;medallion.position.set(cx,floorY+0.023,cz);medallion.receiveShadow=true;group.add(medallion);
  const medallionRim=new THREE.Mesh(new THREE.RingGeometry(4.84,5.06,64),new THREE.MeshStandardMaterial({color:0x4b4c52,roughness:0.98,metalness:0.01,side:THREE.DoubleSide}));
  medallionRim.rotation.x=-Math.PI/2;medallionRim.position.set(cx,floorY+0.045,cz);group.add(medallionRim);

  const columnXs=[room.roomX+6.5,room.roomX+ROOM_WORLD_SIZE-6.5],columnZs=[room.roomZ+9.5,cz,room.roomZ+ROOM_WORLD_SIZE-9.5];
  const springY=floorY+10.0,vaultY=floorY+14.35;
  const addPointedRib=(left,peak,right,radius=0.18)=>{
    const apex=new THREE.Vector3(...peak);
    [left,right].forEach(startValues=>{
      const start=new THREE.Vector3(...startValues),control=start.clone().lerp(apex,0.62);control.y=apex.y-1.15;
      const curve=new THREE.QuadraticBezierCurve3(start,control,apex);
      const rib=new THREE.Mesh(new THREE.TubeGeometry(curve,28,radius,8,false),stone);
      rib.castShadow=true;rib.receiveShadow=true;group.add(rib);
    });
  };
  columnZs.forEach(z=>addPointedRib([columnXs[0],springY,z],[cx,vaultY,z],[columnXs[1],springY,z],0.22));
  columnXs.forEach(x=>addPointedRib([x,springY,columnZs[0]],[x,vaultY,cz],[x,springY,columnZs[2]],0.19));
  const columnAccentGeometry=new THREE.TorusGeometry(0.72,0.045,7,18);
  const fluteGeometry=new THREE.CylinderGeometry(0.045,0.045,7.9,6);
  const columnFlutes=new THREE.InstancedMesh(fluteGeometry,darkStone,columnXs.length*columnZs.length*8),fluteTransform=new THREE.Object3D();
  let fluteIndex=0;
  const chapelColumnCandleSites=[];
  columnXs.forEach(x=>columnZs.forEach(z=>{
    makeBox(1.9,0.48,1.9,darkStone,x,floorY+0.24,z);
    const lower=new THREE.Mesh(new THREE.CylinderGeometry(0.86,0.98,0.38,16),stone);lower.position.set(x,floorY+0.68,z);lower.castShadow=true;group.add(lower);
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.66,0.82,7.55,16),stone);shaft.position.set(x,floorY+4.64,z);shaft.castShadow=true;shaft.receiveShadow=true;group.add(shaft);
    const capital=new THREE.Mesh(new THREE.CylinderGeometry(0.98,0.72,0.64,16),darkStone);capital.position.set(x,floorY+8.86,z);capital.castShadow=true;group.add(capital);
    makeBox(1.72,0.32,1.72,stone,x,floorY+9.34,z);
    const capTop=new THREE.Mesh(new THREE.CylinderGeometry(1.08,0.92,0.26,16),darkStone);capTop.position.set(x,floorY+9.63,z);group.add(capTop);
    for(const y of [floorY+0.92,floorY+9.78]){
      const accent=new THREE.Mesh(columnAccentGeometry,brass);accent.rotation.x=Math.PI/2;accent.position.set(x,y,z);group.add(accent);
    }
    wallColliders.push({minX:x-1.02,maxX:x+1.02,minZ:z-1.02,maxZ:z+1.02,minY:floorY,maxY:floorY+10.1,cx:x,cy:floorY+5.05,cz:z,w:2.04,h:10.1,d:2.04,floorY});
    chapelColumnCandleSites.push({x,z,floorY,radius:1.02});
    for(let i=0;i<8;i++){
      const angle=i/8*Math.PI*2;
      fluteTransform.position.set(x+Math.cos(angle)*0.69,floorY+4.72,z+Math.sin(angle)*0.69);
      fluteTransform.updateMatrix();columnFlutes.setMatrixAt(fluteIndex++,fluteTransform.matrix);
    }
  }));
  columnFlutes.instanceMatrix.needsUpdate=true;columnFlutes.castShadow=true;columnFlutes.receiveShadow=true;group.add(columnFlutes);
  addColumnCandleFlames(group,chapelColumnCandleSites,1.2);

  const addDoorArch=(side,along)=>{
    const width=cellSize,height=8.9,plane=side==='east'?room.roomX+ROOM_WORLD_SIZE-0.24:room.roomZ+ROOM_WORLD_SIZE-0.24;
    const points=side==='east'
      ?[[plane,floorY+0.08,along-width/2],[plane,floorY+height*0.58,along-width*0.48],[plane,floorY+height,along],[plane,floorY+height*0.58,along+width*0.48],[plane,floorY+0.08,along+width/2]]
      :[[along-width/2,floorY+0.08,plane],[along-width*0.48,floorY+height*0.58,plane],[along,floorY+height,plane],[along+width*0.48,floorY+height*0.58,plane],[along+width/2,floorY+0.08,plane]];
    const curve=new THREE.CatmullRomCurve3(points.map(point=>new THREE.Vector3(...point)),false,'centripetal',0.45);
    const arch=new THREE.Mesh(new THREE.TubeGeometry(curve,36,0.22,8,false),stone);arch.castShadow=true;arch.receiveShadow=true;group.add(arch);
    for(const sideSign of [-1,1]){
      const offset=sideSign*width/2;
      if(side==='east')makeBox(0.58,7.9,0.58,stone,plane,floorY+3.95,along+offset);
      else makeBox(0.58,7.9,0.58,stone,along+offset,floorY+3.95,plane);
    }
  };
  const startEdges=getStageRoomEdges(0,0);
  if(startEdges.has(stageEdgeKey(0,1)))addDoorArch('east',room.roomZ+cellSize*2.5);
  if(startEdges.has(stageEdgeKey(0,ROOM_COLS)))addDoorArch('south',room.roomX+cellSize*6.5);

  const windowColors=[0x9bb9e5,0xaabde2,0x91add8],windowZ=room.roomZ+0.22;
  [room.roomX+cellSize*2.25,room.roomX+cellSize*4.5,room.roomX+cellSize*6.75].forEach((x,windowIndex)=>{
    const window=new THREE.Group();
    const frame=new THREE.Mesh(new THREE.ExtrudeGeometry(makeLancetShape(4.2,7.25),{depth:0.24,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:0.09,bevelThickness:0.07}),stone);
    frame.position.z=0.02;window.add(frame);
    const archPoints=[[-2.55,0],[-2.55,4.3],[-2.1,5.75],[-1.35,6.85],[0,7.5],[1.35,6.85],[2.1,5.75],[2.55,4.3],[2.55,0]].map(([px,py])=>new THREE.Vector3(px,py,0.3));
    const archCurve=new THREE.CatmullRomCurve3(archPoints,false,'centripetal',0.45);
    const archRib=new THREE.Mesh(new THREE.TubeGeometry(archCurve,48,0.15,8,false),new THREE.MeshStandardMaterial({color:0x42414a,roughness:0.96,metalness:0.01}));
    archRib.castShadow=true;archRib.receiveShadow=true;window.add(archRib);
    const glassWidth=3.55,glassHeight=6.65;
    const glassGeometry=new THREE.ShapeGeometry(makeLancetShape(glassWidth,glassHeight)),glassUv=glassGeometry.attributes.uv,glassPositions=glassGeometry.attributes.position;
    for(let i=0;i<glassUv.count;i++) glassUv.setXY(i,(glassPositions.getX(i)+glassWidth/2)/glassWidth,glassPositions.getY(i)/glassHeight);
    glassUv.needsUpdate=true;
    const glass=new THREE.Mesh(glassGeometry,stainedGlass);
    glass.position.set(0,0,0.34);window.add(glass);
    const leadMat=new THREE.MeshStandardMaterial({color:0x20232c,roughness:0.62,metalness:0.18});
    const addLeadStroke=(points,radius=0.045)=>{
      const curve=new THREE.CatmullRomCurve3(points.map(([px,py])=>new THREE.Vector3(px,py,0.47)));
      const stroke=new THREE.Mesh(new THREE.TubeGeometry(curve,20,radius,5,false),leadMat);stroke.castShadow=false;stroke.receiveShadow=false;window.add(stroke);
    };
    const mullion=new THREE.Mesh(new THREE.BoxGeometry(0.085,6.2,0.055),leadMat);mullion.position.set(0,3.05,0.42);window.add(mullion);
    for(const xSide of [-0.92,0.92]){const bar=new THREE.Mesh(new THREE.BoxGeometry(0.055,5.6,0.05),leadMat);bar.position.set(xSide,2.85,0.42);window.add(bar);}
    for(const y of [0.92,1.8,3.75,5.25,6.12]){const bar=new THREE.Mesh(new THREE.BoxGeometry(3.1,0.07,0.05),leadMat);bar.position.set(0,y,0.42);window.add(bar);}
    for(const side of [-1,1]){
      const c=side*1.34;
      addLeadStroke([[c-0.38,0.35],[c-0.38,3.85],[c-0.32,4.52],[c,5.18],[c+0.32,4.52],[c+0.38,3.85],[c+0.38,0.35]],0.038);
      const lancetBar=new THREE.Mesh(new THREE.BoxGeometry(0.045,3.35,0.04),leadMat);lancetBar.position.set(c,2.0,0.46);window.add(lancetBar);
    }
    const rose=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.035,6,20),brass);rose.position.set(0,4.75,0.43);window.add(rose);
    const roseInner=new THREE.Mesh(new THREE.TorusGeometry(0.22,0.028,5,18),leadMat);roseInner.position.set(0,4.75,0.455);window.add(roseInner);
    for(let spoke=0;spoke<4;spoke++){
      const ray=new THREE.Mesh(new THREE.BoxGeometry(0.045,0.76,0.045),leadMat);ray.position.set(0,4.75,0.44);ray.rotation.z=spoke*Math.PI/4;window.add(ray);
    }
    const roseGem=new THREE.Mesh(new THREE.SphereGeometry(0.075,8,6),new THREE.MeshBasicMaterial({color:0xd94d56,toneMapped:false}));roseGem.position.set(0,4.75,0.49);window.add(roseGem);
    addLeadStroke([[-1.72,0.36],[-1.72,4.1],[-1.58,5.25],[-1.12,6.35],[0,6.72],[1.12,6.35],[1.58,5.25],[1.72,4.1],[1.72,0.36]],0.045);
    const poolTargetX=x+(cx-x)*0.6,poolTargetZ=room.roomZ+cellSize*2.4;
    window.position.set(x,floorY+1.9,windowZ);
    const windowLight=new THREE.DirectionalLight(windowColors[windowIndex],0.62);
    windowLight.position.set(0,5.8,-4.8);windowLight.target.position.set(poolTargetX-x,-1.84,poolTargetZ-windowZ);
    window.add(windowLight,windowLight.target);
    const beamStart=new THREE.Vector3(x,floorY+7.15,windowZ+0.62),beamEnd=new THREE.Vector3(poolTargetX,floorY+0.035,poolTargetZ);
    const beamDirection=beamEnd.clone().sub(beamStart),beamSide=new THREE.Vector3(-beamDirection.z,0,beamDirection.x).normalize();
    const beamNearLeft=beamStart.clone().addScaledVector(beamSide,-1.1),beamNearRight=beamStart.clone().addScaledVector(beamSide,1.1);
    const beamFarLeft=beamEnd.clone().addScaledVector(beamSide,-3.55),beamFarRight=beamEnd.clone().addScaledVector(beamSide,3.55);
    const beamGeometry=new THREE.BufferGeometry();
    beamGeometry.setAttribute('position',new THREE.Float32BufferAttribute([
      beamNearLeft.x,beamNearLeft.y,beamNearLeft.z,beamNearRight.x,beamNearRight.y,beamNearRight.z,
      beamFarLeft.x,beamFarLeft.y,beamFarLeft.z,beamFarRight.x,beamFarRight.y,beamFarRight.z
    ],3));
    beamGeometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));beamGeometry.setIndex([0,1,2,2,1,3]);beamGeometry.computeVertexNormals();
    const shaft=new THREE.Mesh(beamGeometry,new THREE.MeshBasicMaterial({map:getChapelWindowRayTexture(),color:windowColors[windowIndex],transparent:true,opacity:0.44,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:true}));
    shaft.frustumCulled=false;shaft.renderOrder=1;group.add(shaft);
    const landing=new THREE.Mesh(new THREE.PlaneGeometry(7.4,10.8),new THREE.MeshBasicMaterial({map:getChapelWindowRayTexture(),color:windowColors[windowIndex],transparent:true,opacity:0.2,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));
    landing.rotation.x=-Math.PI/2;landing.position.set(poolTargetX,floorY+0.032,poolTargetZ+1.3);landing.renderOrder=2;group.add(landing);
    group.add(window);
  });

  // Reference window on the left exterior wall: when facing the three
  // existing stained-glass windows, this is the wall to the left.
  if(THREE.GLTFLoader&&GameAssets.models.chapelReferenceWindow){
    const loadToken=++chapelReferenceWindowLoadToken,generation=worldLoadGeneration;
    new THREE.GLTFLoader().load(assetUrl(GameAssets.models.chapelReferenceWindow),gltf=>{
      if(loadToken!==chapelReferenceWindowLoadToken||!isWorldLoadCurrent(generation,0)){
        disposeDetachedWorldAsset(gltf.scene);return;
      }
      const root=gltf.scene;
      ownWorldAssetResources(root);
      root.name='chapel-reference-window-left-wall';
      root.position.set(room.roomX+0.36,floorY+1.9,room.roomZ+ROOM_WORLD_SIZE/2);
      root.userData={isChapelReferenceWindow:true,baseHeight:7,width:3.92,depth:0.72,floorY};
      root.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});
      group.add(root);
    },undefined,error=>console.warn('[BB] Не удалось загрузить окно стартовой комнаты:',error));
  }

  const moonGap=getChapelMoonGap(room.roomX),moonGapCenterX=moonGap.center,moonColor=windowColors[2];
  const breachState={mesh:null,colliders:[],centerX:moonGapCenterX,wallZ:room.roomZ,floorY,group,stoneMaterial:chapelWall?chapelWall.material:stone,rubbleMaterial:darkStone,rubbleAdded:false};
  group.userData.isOedonChapelFoyer=true;group.userData.moonBreach=breachState;
  if(!campaignProgress.brokenSecrets[CHAPEL_MOON_BREACH_KEY])Object.assign(breachState,addChapelMoonBreachBarrier(group,room,floorY,breachState.stoneMaterial));
  else addChapelMoonBreachRubble(group,breachState);
  const moonTargetX=moonGapCenterX+(cx-moonGapCenterX)*0.55,moonTargetZ=room.roomZ+cellSize*2.25;
  const moonLight=new THREE.DirectionalLight(moonColor,0.38);
  moonLight.position.set(moonGapCenterX,floorY+9.3,room.roomZ+0.5);
  moonLight.target.position.set(moonTargetX,floorY+0.05,moonTargetZ);group.add(moonLight,moonLight.target);
  const moonBeamStart=new THREE.Vector3(moonGapCenterX,floorY+9.3,room.roomZ+0.62);
  const moonBeamEnd=new THREE.Vector3(moonTargetX,floorY+0.035,moonTargetZ);
  const moonBeamDirection=moonBeamEnd.clone().sub(moonBeamStart),moonBeamSide=new THREE.Vector3(-moonBeamDirection.z,0,moonBeamDirection.x).normalize();
  const moonNearLeft=moonBeamStart.clone().addScaledVector(moonBeamSide,-0.42),moonNearRight=moonBeamStart.clone().addScaledVector(moonBeamSide,0.42);
  const moonFarLeft=moonBeamEnd.clone().addScaledVector(moonBeamSide,-2.3),moonFarRight=moonBeamEnd.clone().addScaledVector(moonBeamSide,2.3);
  const moonBeamGeometry=new THREE.BufferGeometry();
  moonBeamGeometry.setAttribute('position',new THREE.Float32BufferAttribute([
    moonNearLeft.x,moonNearLeft.y,moonNearLeft.z,moonNearRight.x,moonNearRight.y,moonNearRight.z,
    moonFarLeft.x,moonFarLeft.y,moonFarLeft.z,moonFarRight.x,moonFarRight.y,moonFarRight.z
  ],3));
  moonBeamGeometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));moonBeamGeometry.setIndex([0,1,2,2,1,3]);moonBeamGeometry.computeVertexNormals();
  const moonShaft=new THREE.Mesh(moonBeamGeometry,new THREE.MeshBasicMaterial({map:getChapelWindowRayTexture(),color:moonColor,transparent:true,opacity:0.38,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:true}));
  moonShaft.frustumCulled=false;moonShaft.renderOrder=1;group.add(moonShaft);
  const moonLanding=new THREE.Mesh(new THREE.PlaneGeometry(4.8,6.4),new THREE.MeshBasicMaterial({map:getChapelWindowRayTexture(),color:moonColor,transparent:true,opacity:0.18,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));
  moonLanding.rotation.x=-Math.PI/2;moonLanding.position.set(moonTargetX,floorY+0.032,moonTargetZ+0.8);moonLanding.renderOrder=2;group.add(moonLanding);

  const rubbleRandom=seededRandom(0x4d4f4f4e),rubbleTransform=new THREE.Object3D();
  const rubbleBlocks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),stone,11);
  for(let i=0;i<11;i++){
    const width=0.42+rubbleRandom()*0.58,height=0.22+rubbleRandom()*0.28,depth=0.34+rubbleRandom()*0.5;
    rubbleTransform.position.set(moonGapCenterX+(rubbleRandom()-0.5)*3.0,floorY+height/2,room.roomZ+0.65+rubbleRandom()*2.65);
    rubbleTransform.rotation.set((rubbleRandom()-0.5)*0.34,rubbleRandom()*Math.PI,(rubbleRandom()-0.5)*0.3);
    rubbleTransform.scale.set(width,height,depth);rubbleTransform.updateMatrix();rubbleBlocks.setMatrixAt(i,rubbleTransform.matrix);
  }
  rubbleBlocks.instanceMatrix.needsUpdate=true;rubbleBlocks.castShadow=true;rubbleBlocks.receiveShadow=true;rubbleBlocks.frustumCulled=false;group.add(rubbleBlocks);
  const rubbleChips=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.4,0),darkStone,17);
  for(let i=0;i<17;i++){
    const sx=0.5+rubbleRandom()*0.7,sy=0.35+rubbleRandom()*0.55,sz=0.45+rubbleRandom()*0.65;
    rubbleTransform.position.set(moonGapCenterX+(rubbleRandom()-0.5)*3.5,floorY+sy*0.2,room.roomZ+0.55+rubbleRandom()*3.0);
    rubbleTransform.rotation.set(rubbleRandom()*Math.PI,rubbleRandom()*Math.PI,rubbleRandom()*Math.PI);
    rubbleTransform.scale.set(sx,sy,sz);rubbleTransform.updateMatrix();rubbleChips.setMatrixAt(i,rubbleTransform.matrix);
  }
  rubbleChips.instanceMatrix.needsUpdate=true;rubbleChips.castShadow=true;rubbleChips.receiveShadow=true;rubbleChips.frustumCulled=false;group.add(rubbleChips);

  // Visual-only broken masonry around the moon opening; the wall and its colliders stay unchanged.
  const breachRandom=seededRandom(0x6d6f6f6e),breachTransform=new THREE.Object3D(),breachHalfWidth=0.85;
  const breachLeft=moonGapCenterX-breachHalfWidth,breachRight=moonGapCenterX+breachHalfWidth;
  const breachStones=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.42,0),stone,28);
  let breachIndex=0;
  const addBreachStone=(x,y,vertical)=>{
    breachTransform.position.set(x+(breachRandom()-0.5)*0.3,y+(breachRandom()-0.5)*0.24,room.roomZ+0.4+breachRandom()*0.12);
    breachTransform.rotation.set((breachRandom()-0.5)*0.75,breachRandom()*Math.PI*2,(breachRandom()-0.5)*0.75);
    breachTransform.scale.set(vertical?0.58+breachRandom()*0.5:1.0+breachRandom()*0.55,
      vertical?1.0+breachRandom()*0.65:0.52+breachRandom()*0.45,0.8+breachRandom()*0.55);
    breachTransform.updateMatrix();breachStones.setMatrixAt(breachIndex++,breachTransform.matrix);
  };
  for(let i=0;i<7;i++){
    const y=floorY+5.15+i*0.72;
    addBreachStone(breachLeft,y,true);addBreachStone(breachRight,y,true);
  }
  for(let i=0;i<7;i++){
    const x=breachLeft+0.06+(breachRight-breachLeft-0.12)*(i+0.5)/7;
    addBreachStone(x,floorY+5.36,false);addBreachStone(x,floorY+10.12,false);
  }
  breachStones.instanceMatrix.needsUpdate=true;breachStones.castShadow=true;breachStones.receiveShadow=true;breachStones.frustumCulled=false;group.add(breachStones);

  const altarZ=room.roomZ+cellSize*2.85;
  makeBox(5.6,0.46,3.2,darkStone,cx,floorY+0.23,altarZ);
  makeBox(4.7,0.72,2.8,stone,cx,floorY+0.82,altarZ);
  makeBox(4.2,0.22,2.6,darkStone,cx,floorY+1.29,altarZ);
  wallColliders.push({minX:cx-2.8,maxX:cx+2.8,minY:floorY,maxY:floorY+1.4,minZ:altarZ-1.6,maxZ:altarZ+1.6,
    cx,cy:floorY+0.7,cz:altarZ,w:5.6,h:1.4,d:3.2,floorY,isChapelAltar:true});
  const brazierMaterial=new THREE.MeshStandardMaterial({color:0x292a30,roughness:0.84,metalness:0.28});
  const brazier=new THREE.Mesh(new THREE.CylinderGeometry(0.76,0.98,0.34,18,1,true),brazierMaterial);brazier.position.set(cx,floorY+1.56,altarZ);brazier.castShadow=true;group.add(brazier);
  const brazierFoot=new THREE.Mesh(new THREE.CylinderGeometry(0.46,0.58,0.25,12),darkStone);brazierFoot.position.set(cx,floorY+1.515,altarZ);brazierFoot.castShadow=true;group.add(brazierFoot);
  const brazierRim=new THREE.Mesh(new THREE.TorusGeometry(0.82,0.055,8,24),brass);brazierRim.rotation.x=Math.PI/2;brazierRim.position.set(cx,floorY+1.73,altarZ);group.add(brazierRim);
  const emberBed=new THREE.Mesh(new THREE.CircleGeometry(0.68,24),new THREE.MeshBasicMaterial({color:0x6a1b08,toneMapped:false}));emberBed.rotation.x=-Math.PI/2;emberBed.position.set(cx,floorY+1.735,altarZ);group.add(emberBed);
  const emberGlow=new THREE.Mesh(new THREE.CircleGeometry(0.52,24),new THREE.MeshBasicMaterial({color:0xff4b12,transparent:true,opacity:0.36,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));emberGlow.rotation.x=-Math.PI/2;emberGlow.position.set(cx,floorY+1.75,altarZ);group.add(emberGlow);
  const flameGeometry=createAltarFlameGeometry();
  const flameLayers=[
    {x:-0.28,z:0.06,sx:0.58,sy:1.34,sz:0.58,rz:-0.2,color:0xff4710,opacity:0.5},
    {x:0.2,z:-0.08,sx:0.62,sy:1.52,sz:0.62,rz:0.18,color:0xff5b11,opacity:0.54},
    {x:0,z:0.04,sx:0.75,sy:1.86,sz:0.72,rz:0.01,color:0xff7620,opacity:0.57},
    {x:-0.04,z:-0.12,sx:0.49,sy:1.54,sz:0.47,rz:-0.04,color:0xffaa31,opacity:0.77},
    {x:0.03,z:-0.16,sx:0.27,sy:1.12,sz:0.3,rz:0.05,color:0xffe49a,opacity:0.88}
  ];
  flameLayers.forEach((layer,index)=>{
    const material=new THREE.MeshBasicMaterial({color:layer.color,transparent:true,opacity:layer.opacity,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
    const flame=new THREE.Mesh(flameGeometry,material);
    flame.position.set(cx+layer.x,floorY+1.72,altarZ+layer.z);flame.scale.set(layer.sx,layer.sy,layer.sz);flame.rotation.z=layer.rz;flame.renderOrder=4;
    flame.userData={baseX:flame.position.x,baseY:flame.position.y,baseZ:flame.position.z,baseScaleX:layer.sx,baseScaleY:layer.sy,baseScaleZ:layer.sz,baseRotation:layer.rz,phase:index*1.31+0.4,baseOpacity:layer.opacity};
    altarFireRefs.push(flame);group.add(flame);
  });
  altarFireLight=new THREE.PointLight(0xff8734,2.15,16,2);altarFireLight.position.set(cx,floorY+2.35,altarZ);altarFireLight.userData.baseY=altarFireLight.position.y;registerGraphicsPointLight(altarFireLight);group.add(altarFireLight);

  const candleMat=new THREE.MeshStandardMaterial({color:0xa79c88,roughness:0.98});
  const holderMat=new THREE.MeshStandardMaterial({color:0x4a4034,roughness:0.86,metalness:0.16});
  const candleSites=[
    [cx-1.45,altarZ-0.78,0.72],[cx-1.45,altarZ,0.84],[cx-1.45,altarZ+0.78,0.68],
    [cx+1.45,altarZ-0.78,0.68],[cx+1.45,altarZ,0.84],[cx+1.45,altarZ+0.78,0.72]
  ];
  candleSites.forEach(([x,z,height],index)=>{
    const holder=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.21,0.08,10),holderMat);holder.position.set(x,floorY+1.44,z);holder.castShadow=true;group.add(holder);
    const candleBase=floorY+1.48,candle=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.11,height,10),candleMat);
    candle.position.set(x,candleBase+height/2,z);candle.castShadow=true;group.add(candle);
    const flameHeight=0.27+(index%2)*0.035,candleFlame=createCandleFlameMesh(flameGeometry,{x,y:candleBase+height+0.015,z,scaleX:0.1,scaleY:flameHeight,scaleZ:0.1,phase:index*0.91+x*0.13});
    altarFireRefs.push(candleFlame);group.add(candleFlame);
  });
  const emberGeometry=new THREE.SphereGeometry(1,7,6);
  for(let i=0;i<6;i++){
    const phase=(i*0.23)%1,speed=0.22+(i%3)*0.055,baseSize=0.035+(i%3)*0.012;
    const ember=new THREE.Mesh(emberGeometry,new THREE.MeshBasicMaterial({color:i%2?0xffa438:0xffd477,transparent:true,opacity:0.72,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
    ember.position.set(cx,floorY+1.9,altarZ);ember.scale.setScalar(baseSize);ember.renderOrder=5;
    ember.userData={baseX:cx+Math.sin(i*2.2)*0.42,baseY:floorY+1.88,baseZ:altarZ+Math.cos(i*2.2)*0.38,phase,speed,rise:0.72+(i%3)*0.24,baseSize,baseOpacity:0.72};
    altarEmberRefs.push(ember);group.add(ember);
  }
  for(const x of [cx-1.45,cx+1.45]){
    const light=new THREE.PointLight(0xffc98b,0.38,5.5,2);light.position.set(x,floorY+2.1,altarZ);group.add(light);
  }

  scene.add(group);envObjects.push({mesh:group});
}
