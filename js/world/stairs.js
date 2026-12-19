function addWalkableStaircase(x,z,lowerY,upperY,run=28,width=4.8,style='stone',options={}){
  const rise=upperY-lowerY, count=Math.ceil(run/1.05), tread=run/count, stepRise=rise/count;
  const group=new THREE.Group();
  const isStone=style==='stone',isRope=style==='rope';
  const stairAxis=options.axis==='x'?'x':'z',stairRotation=stairAxis==='x'?Math.PI/2:0;
  const chapelMaps=options.chapelWall&&typeof getChapelTextureAssets==='function'?getChapelTextureAssets():null;
  const treadMaterial=new THREE.MeshStandardMaterial({color:isStone?(chapelMaps?0x55545b:0x27252a):(isRope?0x513a24:0x4d3020),map:chapelMaps?.wallDamaged,normalMap:chapelMaps?.wallDamagedNormal,roughnessMap:chapelMaps?.wallDamagedRoughness,roughness:isStone?0.94:0.82,bumpMap:createSurfaceTextures().wallBump,bumpScale:0.11});
  const edge=new THREE.MeshStandardMaterial({color:isStone?0x4a454b:(isRope?0x39281c:0x31231c),map:chapelMaps?.wall,roughness:0.9,metalness:isStone?0.05:0.02});
  const fenceMaterial=new THREE.MeshStandardMaterial({color:isStone?(chapelMaps?0x55545b:0x625e67):(isRope?0x59432e:0x68482f),map:chapelMaps?.wallDamaged,normalMap:chapelMaps?.wallDamagedNormal,roughnessMap:chapelMaps?.wallDamagedRoughness,roughness:0.94,metalness:isStone?0.03:0.02});
  if(isRope){
    const rungCount=Math.floor(run/1.15);
    const rungGeometry=new THREE.CylinderGeometry(0.12,0.12,width,8);
    for(let i=0;i<=rungCount;i++){
      const t=i/rungCount, rung=new THREE.Mesh(rungGeometry,treadMaterial);
      rung.rotation.z=Math.PI/2; rung.position.set(0,lowerY+t*rise,zOffset(t,run)); rung.castShadow=true; group.add(rung);
    }
    const ropeLength=Math.sqrt(run*run+rise*rise),ropeAngle=Math.atan2(run,rise);
    const ropeGeometry=new THREE.CylinderGeometry(0.075,0.075,ropeLength,8),anchorGeometry=new THREE.SphereGeometry(0.18,10,8);
    for(const side of [-1,1]){
      const rope=new THREE.Mesh(ropeGeometry,edge);
      rope.position.set(side*(width/2+0.1),(lowerY+upperY)/2,run/2);rope.rotation.x=ropeAngle;group.add(rope);
      const anchor=new THREE.Mesh(anchorGeometry,edge);
      anchor.position.set(side*(width/2+0.1),upperY,run);group.add(anchor);
      const railX=x+side*(width/2+0.1),railHalfWidth=0.18;
      wallColliders.push({minX:railX-railHalfWidth,maxX:railX+railHalfWidth,minY:lowerY,maxY:upperY+0.4,minZ:z-0.2,maxZ:z+run+0.2,cx:railX,cy:(lowerY+upperY)/2,cz:z+run/2,w:railHalfWidth*2,h:upperY-lowerY+0.4,d:run+0.4,floorY:lowerY,stairGuard:true,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run});
    }
  } else {
    const boxGeometry=new THREE.BoxGeometry(1,1,1);
    for(let i=0;i<count;i++){
      const treadSlab=new THREE.Mesh(boxGeometry,treadMaterial);treadSlab.scale.set(width,0.2,Math.max(0.45,tread-0.08));
      treadSlab.position.set(0,lowerY+(i+1)*stepRise-0.1,(i+0.5)*tread);treadSlab.castShadow=true;treadSlab.receiveShadow=true;group.add(treadSlab);
      const riser=new THREE.Mesh(boxGeometry,edge);riser.scale.set(width,Math.max(0.2,stepRise-0.16),0.15);
      riser.position.set(0,lowerY+(i+0.5)*stepRise,i*tread);riser.castShadow=true;group.add(riser);
    }
    for(const side of [-1,1]){
      if(options.openSide===side)continue;
      const railX=x+side*(width/2+0.12),railHalfWidth=isStone?0.24:0.18;
      const box=stairAxis==='x'?{minX:x-0.2,maxX:x+run+0.2,minZ:railX-railHalfWidth,maxZ:railX+railHalfWidth,cx:x+run/2,cz:railX}:{minX:railX-railHalfWidth,maxX:railX+railHalfWidth,minZ:z-0.2,maxZ:z+run+0.2,cx:railX,cz:z+run/2};
      wallColliders.push({...box,minY:lowerY,maxY:upperY+1.4,cy:(lowerY+upperY)/2,w:stairAxis==='x'?run+0.4:railHalfWidth*2,h:upperY-lowerY+1.4,d:stairAxis==='x'?railHalfWidth*2:run+0.4,floorY:lowerY,stairGuard:true,stairAxis,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run});
    }
  }
  addStairBodyColliders(x,z,lowerY,upperY,run,width,isRope,stairAxis);
  addStairSideFence(group,width,lowerY,upperY,run,fenceMaterial,options.openSide);
  if(options.upperPassageFenceLength>0)addStairUpperPassageFence(x,z+run,width,upperY,options.upperPassageFenceLength);
  else addStairLandingSideFence(group,x,z,width,upperY,run,fenceMaterial,options.openSide,stairAxis);
  group.position.set(x,0,z);group.rotation.y=stairRotation;scene.add(group);envObjects.push({mesh:group});
  stairs.push({x,z,lowerY,upperY,run,width,style,axis:stairAxis});
  return stairAxis==='x'?{x0:x-0.8,x1:x+run+0.8,z0:z-width/2-0.65,z1:z+width/2+0.65}:{x0:x-width/2-0.65,x1:x+width/2+0.65,z0:z-0.8,z1:z+run+0.8};
}

function getChapelExteriorBossStairSpec(ox,oz){
  const roomX=ox+(ROOM_COLS-1)*ROOM_WORLD_SIZE,wallZ=oz+STAGE_WORLD_DEPTH-cellSize;
  const lowerX=roomX+3,upperX=roomX+ROOM_WORLD_SIZE/2,stairOffsetFromWall=11.0;
  return {x:lowerX,z:wallZ+stairOffsetFromWall,lowerY:FLOOR_LEVELS[0],upperY:FLOOR_LEVELS[1],run:upperX-lowerX,width:5.2,style:'stone',axis:'x',openSide:1,chapelWall:true,lowerDoorX:lowerX,upperDoorX:upperX,wallZ};
}

function addWalkableSpiralStaircase(x,z,lowerY,upperY,radius=7.2,width=3.8,turns=1.22,options={}){
  const group=new THREE.Group(),count=72;
  // Нижний вход оставляем свободным, верхний участок поручня доводим до последней ступени.
  const endpointClearanceSteps=12;
  const stone=new THREE.MeshStandardMaterial({color:0x3b3940,roughness:0.92,metalness:0.08,bumpMap:createSurfaceTextures().wallBump,bumpScale:0.08});
  const edge=new THREE.MeshStandardMaterial({color:0x68636b,roughness:0.84,metalness:0.12});
  const points=[];
  for(let i=0;i<count;i++){
    const t=i/(count-1),angle=-Math.PI*0.5+turns*Math.PI*2*t;
    const px=Math.cos(angle)*radius,pz=Math.sin(angle)*radius,py=lowerY+(upperY-lowerY)*t;
    points.push({x:x+px,z:z+pz,y:py});
    const tread=new THREE.Mesh(new THREE.BoxGeometry(width,0.22,Math.max(0.8,radius*turns*Math.PI*2/count+0.18)),stone);
    tread.position.set(x+px,py-0.1,z+pz);tread.rotation.y=angle+Math.PI/2;tread.castShadow=true;tread.receiveShadow=true;group.add(tread);
    addStairBodyCollider(x,py-0.01,z+pz,width,0.24,Math.max(0.8,radius*turns*Math.PI*2/count+0.18),{stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairWidth:width,stairStepTopY:py,spiralRouteBody:true,stairRadius:radius});
  }
  const topLanding=options.topLanding;
  if(topLanding){
    const landingDx=topLanding.to.x-topLanding.from.x,landingDz=topLanding.to.z-topLanding.from.z;
    const landingDepth=Math.hypot(landingDx,landingDz),landingAngle=Math.atan2(landingDx,landingDz);
    const landingX=(topLanding.from.x+topLanding.to.x)/2,landingZ=(topLanding.from.z+topLanding.to.z)/2;
    const landing=new THREE.Mesh(new THREE.BoxGeometry(width,0.2,landingDepth),stone);
    landing.position.set(landingX,upperY-0.1,landingZ);landing.rotation.y=landingAngle;landing.castShadow=true;landing.receiveShadow=true;group.add(landing);
    addStairBodyCollider(landingX,upperY-0.1,landingZ,width,0.2,landingDepth,{stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairWidth:width,stairStepTopY:upperY,spiralRouteBody:true},landingAngle);
    points.push({x:landingX,z:landingZ,y:upperY});
  }
  const postGeometry=new THREE.BoxGeometry(0.22,2.35,0.22),railGeometry=new THREE.BoxGeometry(0.16,1,0.18);
  const addRailCollider=(start,end)=>{
    const thickness=0.18;
    const horizontalLength=Math.max(0.2,Math.hypot(end.x-start.x,end.z-start.z));
    const rotationY=Math.atan2(end.x-start.x,end.z-start.z)||1e-9;
    const minX=Math.min(start.x,end.x)-thickness,maxX=Math.max(start.x,end.x)+thickness;
    const minY=Math.min(start.y,end.y)-thickness,maxY=Math.max(start.y,end.y)+thickness;
    const minZ=Math.min(start.z,end.z)-thickness,maxZ=Math.max(start.z,end.z)+thickness;
    wallColliders.push({minX,maxX,minY,maxY,minZ,maxZ,cx:(start.x+end.x)/2,cy:(minY+maxY)/2,cz:(start.z+end.z)/2,w:thickness*2,h:maxY-minY,d:horizontalLength,rotationY,stairStepBody:true,floorY:Math.min(start.y,end.y),stairGuard:true,stairRailing:true,stairX:x,stairZ:z,stairRadius:radius,stairWidth:width,stairLowerY:lowerY,stairUpperY:upperY});
  };
  for(const side of [-1,1]){
    for(let i=0;i<count;i+=6){
      if(i<endpointClearanceSteps)continue;
      const p=points[i],angle=Math.atan2(p.z-z,p.x-x),px=p.x+Math.cos(angle)*side*(width/2+0.1),pz=p.z+Math.sin(angle)*side*(width/2+0.1);
      const post=new THREE.Mesh(postGeometry,edge);post.position.set(px,p.y+1.15,pz);post.castShadow=true;group.add(post);
      wallColliders.push({minX:px-0.16,maxX:px+0.16,minY:p.y,maxY:p.y+2.35,minZ:pz-0.16,maxZ:pz+0.16,cx:px,cy:p.y+1.15,cz:pz,w:0.32,h:2.35,d:0.32,floorY:p.y,stairGuard:true,stairRailing:true,stairX:x,stairZ:z,stairRadius:radius,stairWidth:width,stairLowerY:lowerY,stairUpperY:upperY});
    }
    for(let i=0;i<count-1;i+=2){
      if(i<endpointClearanceSteps)continue;
      const a=points[i],b=points[Math.min(count-1,i+2)],aa=Math.atan2(a.z-z,a.x-x),bb=Math.atan2(b.z-z,b.x-x);
      const start=new THREE.Vector3(a.x+Math.cos(aa)*side*(width/2+0.1),a.y+2.0,a.z+Math.sin(aa)*side*(width/2+0.1));
      const end=new THREE.Vector3(b.x+Math.cos(bb)*side*(width/2+0.1),b.y+2.0,b.z+Math.sin(bb)*side*(width/2+0.1));
      const dir=end.clone().sub(start),rail=new THREE.Mesh(railGeometry,edge);
      rail.position.copy(start).add(end).multiplyScalar(0.5);rail.scale.y=dir.length();rail.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());rail.castShadow=true;group.add(rail);
      addRailCollider(start,end);
    }
  }
  scene.add(group);envObjects.push({mesh:group});
  stairs.push({type:'spiral',x,z,lowerY,upperY,width,radius,turns,points,style:'stone'});
  return {x0:x-radius-width/2-1,x1:x+radius+width/2+1,z0:z-radius-width/2-1,z1:z+radius+width/2+1};
}

function getSpiralStairHeight(stair,x,z,currentY){
  let best=null,bestScore=Infinity;
  stair.points.forEach(point=>{
    const horizontal=Math.hypot(x-point.x,z-point.z);
    if(horizontal>stair.width/2+1.6)return;
    const score=horizontal+Math.abs(currentY-point.y)*0.22;
    if(score<bestScore){bestScore=score;best=point.y;}
  });
  return best;
}

function registerGeneratedDungeonStaircase(stair){
  const {x,z,lower_y:lowerY,upper_y:upperY,run,width}=stair;
  stairs.push({x,z,lowerY,upperY,run,width,style:'stone'});
  addStairBodyColliders(x,z,lowerY,upperY,run,width,false);
  for(const side of [-1,1]){
    const railX=x+side*(width/2+0.25),halfWidth=0.225;
    wallColliders.push({minX:railX-halfWidth,maxX:railX+halfWidth,minY:lowerY,maxY:upperY,
      minZ:z-0.2,maxZ:z+run+0.2,cx:railX,cy:(lowerY+upperY)/2,cz:z+run/2,
      w:halfWidth*2,h:upperY-lowerY,d:run+0.4,floorY:lowerY,stairGuard:true,
      stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run});
  }
}

function addStairBodyCollider(cx,cy,cz,width,height,depth,stairData={},rotationY=0){
  const cos=Math.abs(Math.cos(rotationY)),sin=Math.abs(Math.sin(rotationY));
  const halfX=(width*cos+depth*sin)/2,halfZ=(width*sin+depth*cos)/2;
  wallColliders.push({minX:cx-halfX,maxX:cx+halfX,minY:cy-height/2,maxY:cy+height/2,minZ:cz-halfZ,maxZ:cz+halfZ,
    cx,cy,cz,w:width,h:height,d:depth,rotationY,...stairData,stairStepBody:true});
}

function addStairBodyColliders(x,z,lowerY,upperY,run,width,isRope=false,axis='z'){
  const rise=upperY-lowerY,rotationY=axis==='x'?Math.PI/2:0,axisData={stairAxis:axis};
  if(isRope){
    const rungCount=Math.max(1,Math.floor(run/1.15));
    for(let i=0;i<=rungCount;i++){
      const t=i/rungCount,cy=lowerY+t*rise,cx=axis==='x'?x+t*run:x,cz=axis==='x'?z:z+t*run;
      addStairBodyCollider(cx,cy,cz,width,0.24,0.24,{...axisData,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run,stairWidth:width,stairStepTopY:cy+0.12},rotationY);
    }
    return;
  }
  const count=Math.ceil(run/1.05),tread=run/count,stepRise=rise/count;
  for(let i=0;i<count;i++){
    const treadY=lowerY+(i+1)*stepRise-0.1,alongTread=axis==='x'?x+(i+0.5)*tread:z+(i+0.5)*tread;
    addStairBodyCollider(axis==='x'?alongTread:x,treadY,axis==='x'?z:alongTread,width,0.2,Math.max(0.45,tread-0.08),
      {...axisData,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run,stairWidth:width,stairStepTopY:treadY+0.1},rotationY);
    const riserHeight=Math.max(0.2,stepRise-0.16),riserY=lowerY+(i+0.5)*stepRise,alongRiser=axis==='x'?x+i*tread:z+i*tread;
    addStairBodyCollider(axis==='x'?alongRiser:x,riserY,axis==='x'?z:alongRiser,width,riserHeight,0.15,
      {...axisData,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run,stairWidth:width,stairStepTopY:riserY+riserHeight/2},rotationY);
  }
}

function addStairUpperPassageFence(x,startZ,width,upperY,length){
  const group=new THREE.Group(),material=new THREE.MeshStandardMaterial({color:0x4b5860,roughness:0.48,metalness:0.78});
  const postHeight=2.4,sideOffset=width/2+0.14,postCount=Math.max(2,Math.ceil(length/3.5));
  const postGeometry=new THREE.BoxGeometry(0.2,postHeight,0.2),posts=new THREE.InstancedMesh(postGeometry,material,(postCount+1)*2),marker=new THREE.Object3D();
  let postIndex=0;
  for(const side of [-1,1])for(let i=0;i<=postCount;i++){
    const t=i/postCount;marker.position.set(side*sideOffset,upperY+postHeight/2,t*length);marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();posts.setMatrixAt(postIndex++,marker.matrix);
  }
  posts.instanceMatrix.needsUpdate=true;posts.name='stair-upper-metal-passage-fence-posts';posts.castShadow=true;posts.receiveShadow=true;posts.frustumCulled=false;group.add(posts);
  const railGeometry=new THREE.BoxGeometry(0.14,0.14,length),rails=new THREE.InstancedMesh(railGeometry,material,4);let railIndex=0;
  for(const side of [-1,1])for(const height of [upperY+postHeight*0.48,upperY+postHeight*0.96]){
    marker.position.set(side*sideOffset,height,length/2);marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();rails.setMatrixAt(railIndex++,marker.matrix);
  }
  rails.instanceMatrix.needsUpdate=true;rails.name='stair-upper-metal-passage-fence-rails';rails.castShadow=true;rails.receiveShadow=true;rails.frustumCulled=false;group.add(rails);
  group.position.set(x,0,startZ);scene.add(group);envObjects.push({mesh:group});
  for(const side of [-1,1]){
    const railX=x+side*sideOffset,halfWidth=0.14;
    wallColliders.push({minX:railX-halfWidth,maxX:railX+halfWidth,minY:upperY,maxY:upperY+postHeight,minZ:startZ,maxZ:startZ+length,
      cx:railX,cy:upperY+postHeight/2,cz:startZ+length/2,w:halfWidth*2,h:postHeight,d:length,floorY:upperY,stairUpperPassageFence:true});
  }
}

function addStairSideFence(group,width,lowerY,upperY,run,material,openSide=null){
  const rise=upperY-lowerY;
  const fenceHeight=3.8;
  const sideOffset=width/2+0.14;
  const postCount=Math.max(2,Math.ceil(run/3.5));
  const postGeometry=new THREE.BoxGeometry(0.24,fenceHeight,0.24);
  const sideCount=openSide===null?2:1,posts=new THREE.InstancedMesh(postGeometry,material,(postCount+1)*sideCount);
  const marker=new THREE.Object3D();
  let postIndex=0;
  for(const side of [-1,1])if(side!==openSide)for(let i=0;i<=postCount;i++){
    const t=i/postCount;
    marker.position.set(side*sideOffset,lowerY+rise*t+fenceHeight/2,run*t);
    marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();
    posts.setMatrixAt(postIndex++,marker.matrix);
  }
  posts.instanceMatrix.needsUpdate=true;posts.name='stair-waist-fence-posts';
  posts.castShadow=true;posts.receiveShadow=true;posts.frustumCulled=false;group.add(posts);

  const railLength=Math.sqrt(run*run+rise*rise),railAngle=Math.atan2(run,rise);
  const railGeometry=new THREE.BoxGeometry(0.18,railLength,0.24);
  const rails=new THREE.InstancedMesh(railGeometry,material,sideCount*2);
  let railIndex=0;
  for(const side of [-1,1])if(side!==openSide)for(const heightRatio of [0.5,0.98]){
    marker.position.set(side*sideOffset,lowerY+rise/2+fenceHeight*heightRatio,run/2);
    marker.rotation.set(railAngle,0,0);marker.scale.set(1,1,1);marker.updateMatrix();
    rails.setMatrixAt(railIndex++,marker.matrix);
  }
  rails.instanceMatrix.needsUpdate=true;rails.name='stair-waist-fence-rails';
  rails.castShadow=true;rails.receiveShadow=true;rails.frustumCulled=false;group.add(rails);
}

function addStairLandingSideFence(group,x,z,width,upperY,run,material,openSide=null,axis='z'){
  const landingDepth=3.5,fenceHeight=3.8,sideOffset=width/2+0.14;
  const marker=new THREE.Object3D();
  const postGeometry=new THREE.BoxGeometry(0.24,fenceHeight,0.24);
  const sideCount=openSide===null?2:1,posts=new THREE.InstancedMesh(postGeometry,material,sideCount);
  let postIndex=0;
  for(const side of [-1,1])if(side!==openSide){
    marker.position.set(side*sideOffset,upperY+fenceHeight/2,run+landingDepth);
    marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();
    posts.setMatrixAt(postIndex++,marker.matrix);
  }
  posts.instanceMatrix.needsUpdate=true;posts.name='stair-landing-fence-posts';
  posts.castShadow=true;posts.receiveShadow=true;posts.frustumCulled=false;group.add(posts);

  const railGeometry=new THREE.BoxGeometry(0.24,0.18,landingDepth);
  const rails=new THREE.InstancedMesh(railGeometry,material,sideCount*2);
  let railIndex=0;
  for(const side of [-1,1])if(side!==openSide)for(const heightRatio of [0.5,0.98]){
    marker.position.set(side*sideOffset,upperY+fenceHeight*heightRatio,run+landingDepth/2);
    marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();
    rails.setMatrixAt(railIndex++,marker.matrix);
  }
  rails.instanceMatrix.needsUpdate=true;rails.name='stair-landing-fence-rails';
  rails.castShadow=true;rails.receiveShadow=true;rails.frustumCulled=false;group.add(rails);

  const halfWidth=0.18;
  for(const side of [-1,1])if(side!==openSide){
    if(axis==='x'){
      const railZ=z-side*sideOffset,minX=x+run-0.12,maxX=x+run+landingDepth+0.12;
      wallColliders.push({minX,maxX,minY:upperY,maxY:upperY+fenceHeight,minZ:railZ-halfWidth,maxZ:railZ+halfWidth,
        cx:(minX+maxX)/2,cy:upperY+fenceHeight/2,cz:railZ,w:maxX-minX,h:fenceHeight,d:halfWidth*2,floorY:upperY,stairLandingFence:true});
    }else{
      const railX=x+side*sideOffset,minZ=z+run-0.12,maxZ=z+run+landingDepth+0.12;
      wallColliders.push({minX:railX-halfWidth,maxX:railX+halfWidth,minY:upperY,maxY:upperY+fenceHeight,
        minZ,maxZ,cx:railX,cy:upperY+fenceHeight/2,cz:(minZ+maxZ)/2,
        w:halfWidth*2,h:fenceHeight,d:maxZ-minZ,floorY:upperY,stairLandingFence:true});
    }
  }
}

function zOffset(t,run){return t*run;}
