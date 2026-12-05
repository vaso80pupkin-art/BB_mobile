function makeLancetShape(width,height){
  const half=width/2,shape=new THREE.Shape();
  shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(half,height*0.62);
  shape.quadraticCurveTo(half,height*0.82,0,height);
  shape.quadraticCurveTo(-half,height*0.82,-half,height*0.62);shape.closePath();
  return shape;
}

let chapelTextureAssets=null;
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
    floor:load('floor-albedo.webp',6,6,true),
    glass:load('stained-glass.webp',1,1,true)
  };
  return chapelTextureAssets;
}

function buildOedonChapelFoyer(room,floorY){
  if(!room||!scene) return;
  const group=new THREE.Group(),cx=room.roomX+cellSize*3.5,cz=room.roomZ+cellSize*3.5;
  const chapelMaps=getChapelTextureAssets();
  const surfaces=createSurfaceTextures();
  const stone=new THREE.MeshStandardMaterial({color:0x96979d,map:chapelMaps.wall,normalMap:surfaces.wallNormal,normalScale:new THREE.Vector2(0.48,0.48),roughnessMap:surfaces.wallRoughness,roughness:0.96});
  const darkStone=new THREE.MeshStandardMaterial({color:0x5b5c64,map:chapelMaps.wall,normalMap:surfaces.wallNormal,normalScale:new THREE.Vector2(0.42,0.42),roughnessMap:surfaces.wallRoughness,roughness:0.94,metalness:0.02});
  const brass=new THREE.MeshStandardMaterial({color:0x665035,roughness:0.68,metalness:0.58});
  const stainedGlass=new THREE.MeshBasicMaterial({color:0xffffff,map:chapelMaps.glass,side:THREE.DoubleSide,toneMapped:false});
  const makeBox=(w,h,d,material,x,y,z)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;};
  const makeBeam=(a,b,width,depth,material)=>{
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),direction=end.clone().sub(start);
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,direction.length(),depth),material);
    mesh.position.copy(start.add(end).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
    mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
  };

  const chapelWall=wallMeshes.find(wall=>wall.userData&&wall.userData.isRoomBatch&&Math.abs(wall.userData.minX-room.roomX)<0.01&&Math.abs(wall.userData.minZ-room.roomZ)<0.01&&Math.abs(wall.userData.floorY-floorY)<0.01);
  if(chapelWall){
    chapelWall.material.map=chapelMaps.wall;chapelWall.material.normalMap=surfaces.wallNormal;chapelWall.material.roughnessMap=surfaces.wallRoughness;
    chapelWall.material.normalScale.set(0.48,0.48);chapelWall.material.color.setHex(0x999ba3);chapelWall.material.roughness=0.96;chapelWall.material.metalness=0;
    chapelWall.material.needsUpdate=true;
  }
  const floorWash=new THREE.Mesh(new THREE.PlaneGeometry(cellSize*mazeSize,cellSize*mazeSize),new THREE.MeshStandardMaterial({color:0x38414c,map:chapelMaps.floor,normalMap:surfaces.floorNormal,normalScale:new THREE.Vector2(0.48,0.48),roughnessMap:surfaces.floorRoughness,roughness:0.84,metalness:0.025}));
  floorWash.rotation.x=-Math.PI/2;floorWash.position.set(cx,floorY+0.018,cz);group.add(floorWash);
  const mosaicGeometry=new THREE.CircleGeometry(5.3,64),mosaicUv=mosaicGeometry.attributes.uv;
  for(let i=0;i<mosaicUv.count;i++) mosaicUv.setXY(i,0.5+(mosaicUv.getX(i)-0.5)*0.2,0.5+(mosaicUv.getY(i)-0.5)*0.2);
  mosaicUv.needsUpdate=true;
  const mosaic=new THREE.Mesh(mosaicGeometry,new THREE.MeshStandardMaterial({color:0x555d68,map:chapelMaps.floor,normalMap:surfaces.floorNormal,normalScale:new THREE.Vector2(0.35,0.35),roughnessMap:surfaces.floorRoughness,roughness:0.72,metalness:0.04}));
  mosaic.rotation.x=-Math.PI/2;mosaic.position.set(cx,floorY+0.045,cz);group.add(mosaic);
  for(const [inner,outer,color] of [[4.1,4.22,0x514231],[2.4,2.49,0x482f34],[0.52,0.66,0x5b503d]]){
    const ring=new THREE.Mesh(new THREE.RingGeometry(inner,outer,48),new THREE.MeshStandardMaterial({color,roughness:0.88,metalness:0.12,side:THREE.DoubleSide}));
    ring.rotation.x=-Math.PI/2;ring.position.set(cx,floorY+0.065,cz);group.add(ring);
  }
  for(let i=0;i<8;i++){
    const spoke=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.035,3.55),brass);
    spoke.position.set(cx,floorY+0.075,cz);spoke.rotation.y=i*Math.PI/4;group.add(spoke);
  }

  const columnXs=[cx-11,cx+11],columnZs=[cz-11,cz+11];
  columnZs.forEach(z=>{
    const left=[cx-11,floorY+9.25,z],right=[cx+11,floorY+9.25,z],peak=[cx,floorY+10.55,z];
    makeBeam(left,peak,0.52,0.62,stone);makeBeam(peak,right,0.52,0.62,stone);
  });
  const frontPeak=[cx,floorY+10.55,cz+11],backPeak=[cx,floorY+10.55,cz-11],centerPeak=[cx,floorY+11.1,cz];
  makeBeam(backPeak,centerPeak,0.42,0.52,stone);makeBeam(centerPeak,frontPeak,0.42,0.52,stone);
  makeBeam([cx-11,floorY+10.55,cz],centerPeak,0.42,0.52,stone);makeBeam(centerPeak,[cx+11,floorY+10.55,cz],0.42,0.52,stone);
  const addPointedRib=(left,peak,right)=>{
    const apex=new THREE.Vector3(...peak);
    [left,right].forEach(startValues=>{
      const start=new THREE.Vector3(...startValues),control=start.clone().lerp(apex,0.62);control.y=apex.y-1.15;
      const curve=new THREE.QuadraticBezierCurve3(start,control,apex);
      const rib=new THREE.Mesh(new THREE.TubeGeometry(curve,24,0.2,8,false),stone);
      rib.castShadow=true;rib.receiveShadow=true;group.add(rib);
    });
  };
  columnZs.forEach(z=>addPointedRib([cx-11,floorY+9.25,z],[cx,floorY+10.75,z],[cx+11,floorY+9.25,z]));
  columnXs.forEach(x=>addPointedRib([x,floorY+9.25,cz-11],[x,floorY+11.1,cz],[x,floorY+9.25,cz+11]));
  const columnAccentGeometry=new THREE.TorusGeometry(0.72,0.045,7,18);
  columnXs.forEach(x=>columnZs.forEach(z=>{
    for(const [radius,height,y,material] of [[0.92,0.48,0.24,darkStone],[0.68,8.55,4.75,stone],[0.9,0.55,9.3,darkStone],[1.08,0.38,9.76,stone]]){
      const piece=new THREE.Mesh(new THREE.CylinderGeometry(radius*0.94,radius,height,14),material);
      piece.position.set(x,floorY+y,z);piece.castShadow=true;piece.receiveShadow=true;group.add(piece);
    }
    for(const y of [floorY+0.66,floorY+8.9]){
      const accent=new THREE.Mesh(columnAccentGeometry,brass);accent.rotation.x=Math.PI/2;accent.position.set(x,y,z);group.add(accent);
    }
    wallColliders.push({minX:x-0.68,maxX:x+0.68,minZ:z-0.68,maxZ:z+0.68,minY:floorY,maxY:floorY+9.5,cx:x,cy:floorY+4.75,cz:z,w:1.36,h:9.5,d:1.36,floorY});
  }));
  const fluteGeometry=new THREE.CylinderGeometry(0.045,0.045,8.15,6);
  const columnFlutes=new THREE.InstancedMesh(fluteGeometry,darkStone,columnXs.length*columnZs.length*8),fluteTransform=new THREE.Object3D();
  let fluteIndex=0;
  columnXs.forEach(x=>columnZs.forEach(z=>{
    for(let i=0;i<8;i++){
      const angle=i/8*Math.PI*2;
      fluteTransform.position.set(x+Math.cos(angle)*0.64,floorY+4.75,z+Math.sin(angle)*0.64);
      fluteTransform.updateMatrix();columnFlutes.setMatrixAt(fluteIndex++,fluteTransform.matrix);
    }
  }));
  columnFlutes.instanceMatrix.needsUpdate=true;columnFlutes.castShadow=true;columnFlutes.receiveShadow=true;group.add(columnFlutes);

  const windowZ=room.roomZ+cellSize+0.88;
  [room.roomX+cellSize*2,room.roomX+cellSize*3.5,room.roomX+cellSize*5].forEach(x=>{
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
    const glassGlow=new THREE.PointLight(0x779bd0,0.42,10,2);glassGlow.position.set(0,4.1,0.22);registerGraphicsPointLight(glassGlow);window.add(glassGlow);
    const beamStart=new THREE.Vector3(0,4.1,0.26);
    const beamEnd=new THREE.Vector3(cx+2.4-x,-1.72,cz+1-windowZ);
    const beamDirection=beamEnd.clone().sub(beamStart),beamLength=beamDirection.length();
    const moonRay=new THREE.SpotLight(0x86a7d3,1.35,beamLength+2,Math.PI/7,0.72,1.6);
    moonRay.position.copy(beamStart);moonRay.target.position.copy(beamEnd);window.add(moonRay);window.add(moonRay.target);
    const shaft=new THREE.Mesh(new THREE.ConeGeometry(3.1,beamLength,16,1,true),new THREE.MeshBasicMaterial({color:0x8aaad4,transparent:true,opacity:0.055,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:true}));
    shaft.position.copy(beamStart).add(beamEnd).multiplyScalar(0.5);
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),beamDirection.normalize());
    shaft.renderOrder=1;window.add(shaft);
    window.position.set(x,floorY+1.9,windowZ);group.add(window);
  });

  const altarZ=cz-8.5;
  makeBox(5.0,0.46,2.8,darkStone,cx,floorY+0.23,altarZ);
  makeBox(4.2,0.72,2.0,stone,cx,floorY+0.82,altarZ);
  makeBox(2.7,0.22,1.5,brass,cx,floorY+1.29,altarZ);
  const brazier=new THREE.Mesh(new THREE.CylinderGeometry(0.78,0.98,0.34,12,1,true),darkStone);
  brazier.position.set(cx,floorY+1.56,altarZ);brazier.castShadow=true;group.add(brazier);
  const embers=new THREE.Mesh(new THREE.CircleGeometry(0.63,16),new THREE.MeshBasicMaterial({color:0xff4d14,toneMapped:false}));
  embers.rotation.x=-Math.PI/2;embers.position.set(cx,floorY+1.75,altarZ);group.add(embers);
  const flameShapes=[[0,1.14,0.39,0xff8a20],[0.24,0.92,0.31,0xff5f16],[-0.23,0.86,0.29,0xff741b],[0.02,0.73,0.22,0xffe58a]];
  const flameGeometry=createAltarFlameGeometry();
  flameShapes.forEach(([offset,height,radius,color],index)=>{
    const material=new THREE.MeshBasicMaterial({color,toneMapped:false,transparent:true,opacity:index===0?0.88:0.94,depthWrite:false,side:THREE.DoubleSide});
    const flame=new THREE.Mesh(flameGeometry,material);
    flame.scale.set(radius/0.41,height,radius/0.41);
    flame.position.set(cx+offset,floorY+1.76,altarZ+(index%2?0.12:-0.1));
    flame.rotation.z=(index%2?1:-1)*0.08;
    flame.userData={baseX:flame.position.x,baseY:flame.position.y,baseZ:flame.position.z,baseScaleX:flame.scale.x,baseScaleY:height,baseScaleZ:flame.scale.z,baseRotation:flame.rotation.z,phase:index*1.73};
    flame.renderOrder=4;group.add(flame);altarFireRefs.push(flame);
  });
  const emberGeometry=new THREE.SphereGeometry(1,6,5),emberColors=[0xffdb83,0xff8b35,0xffc25e];
  emberColors.forEach((color,index)=>{
    const material=new THREE.MeshBasicMaterial({color,toneMapped:false,transparent:true,opacity:0.75,depthWrite:false});
    const ember=new THREE.Mesh(emberGeometry,material),phase=index*0.37;
    ember.scale.setScalar(0.045+index*0.008);ember.position.set(cx,floorY+1.86,altarZ);ember.renderOrder=5;
    ember.userData={baseX:cx,baseY:floorY+1.86,baseZ:altarZ,baseSize:0.045+index*0.008,phase,speed:0.55+index*0.12,rise:0.7+index*0.12};
    group.add(ember);altarEmberRefs.push(ember);
  });
  altarFireLight=new THREE.PointLight(0xff762b,1.8,18,2);altarFireLight.position.set(cx,floorY+2.25,altarZ);altarFireLight.userData.baseY=altarFireLight.position.y;registerGraphicsPointLight(altarFireLight);group.add(altarFireLight);

  const urnPoints=[new THREE.Vector2(0,0),new THREE.Vector2(0.36,0),new THREE.Vector2(0.52,0.24),new THREE.Vector2(0.45,0.48),new THREE.Vector2(0.68,0.82),new THREE.Vector2(0.62,1.15),new THREE.Vector2(0.38,1.38),new THREE.Vector2(0.4,1.52),new THREE.Vector2(0.5,1.58),new THREE.Vector2(0,1.58)];
  const urnGeo=new THREE.LatheGeometry(urnPoints,16);
  for(const side of [-1,1]) for(const dz of [-3,3,9]){
    const x=cx+side*13.5,z=cz+dz;
    const pedestal=new THREE.Mesh(new THREE.BoxGeometry(1.65,0.55,1.65),darkStone);pedestal.position.set(x,floorY+0.28,z);pedestal.castShadow=true;group.add(pedestal);
    const urn=new THREE.Mesh(urnGeo,stone);urn.position.set(x,floorY+0.56,z);urn.castShadow=true;urn.receiveShadow=true;group.add(urn);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(0.47,0.07,8,18),brass);rim.rotation.x=Math.PI/2;rim.position.set(x,floorY+2.0,z);group.add(rim);
  }

  const candleMat=new THREE.MeshStandardMaterial({color:0x51412e,roughness:0.9});
  const flameMat=new THREE.MeshBasicMaterial({color:0xffad50});
  [[cx-2.3,altarZ],[cx+2.3,altarZ],[cx,altarZ-1.1]].forEach(([x,z])=>{
    for(let i=-1;i<=1;i++){
      const candle=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,0.75+Math.abs(i)*0.13,8),candleMat);
      candle.position.set(x+i*0.38,floorY+1.55,z);candle.castShadow=true;group.add(candle);
      const flame=new THREE.Mesh(new THREE.SphereGeometry(0.09,8,8),flameMat);flame.position.set(x+i*0.38,floorY+1.98+Math.abs(i)*0.13,z);group.add(flame);
    }
  });
  for(const [x,z] of [[cx-2,altarZ-1],[cx+2,altarZ-1],[cx,altarZ-2]]){
    const light=new THREE.PointLight(0xffbd78,0.95,9,2);light.position.set(x,floorY+2.2,z);group.add(light);
  }
  const puddleMaterial=new THREE.MeshStandardMaterial({color:0x111b26,metalness:0.24,roughness:0.16,transparent:true,opacity:0.58,side:THREE.DoubleSide,depthWrite:false});
  const puddleGeometry=new THREE.CircleGeometry(1,24);
  [[cx-7,cz+7,1.7,0.72],[cx+8,cz+5,1.35,0.62],[cx-9,cz-6,1.45,0.7],[cx+8,cz-4,1.1,0.58]].forEach(([x,z,sx,sz])=>{
    const puddle=new THREE.Mesh(puddleGeometry,puddleMaterial);puddle.rotation.x=-Math.PI/2;puddle.position.set(x,floorY+0.028,z);puddle.scale.set(sx,sz,1);group.add(puddle);
  });
  const rubbleGeometry=new THREE.DodecahedronGeometry(0.62,0),rubbleMaterial=new THREE.MeshStandardMaterial({color:0x292a31,roughness:0.98,bumpMap:surfaces.wallBump,bumpScale:0.12});
  [[cx-15,cz-8,0.9,0.55,1.1],[cx-13,cz-9,0.55,0.42,0.7],[cx+15,cz-8,0.75,0.8,0.65],[cx+14,cz+9,0.95,0.56,1.25],[cx-15,cz+8,0.68,0.6,0.82]].forEach(([x,z,sx,sy,sz])=>{
    const stoneChip=new THREE.Mesh(rubbleGeometry,rubbleMaterial);stoneChip.position.set(x,floorY+0.24,z);stoneChip.rotation.set(0.18,sx*1.7,0.32);stoneChip.scale.set(sx,sy,sz);stoneChip.castShadow=false;stoneChip.receiveShadow=true;group.add(stoneChip);
  });
  const chain=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,2.0,6),brass);chain.position.set(cx,floorY+14,cz);group.add(chain);
  const censer=new THREE.Mesh(new THREE.IcosahedronGeometry(0.55,1),darkStone);censer.position.set(cx,floorY+12.7,cz);censer.castShadow=true;group.add(censer);
  const censerRings=new THREE.Mesh(new THREE.TorusGeometry(0.67,0.07,8,18),brass);censerRings.position.copy(censer.position);censerRings.rotation.x=Math.PI/2;group.add(censerRings);

  scene.add(group);envObjects.push({mesh:group});
}

