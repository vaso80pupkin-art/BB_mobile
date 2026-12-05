const proceduralSkinGeometryCache=new WeakMap();

function makeProceduralBoneDefs(geometry,archetype){
  if(!geometry.boundingBox) geometry.computeBoundingBox();
  const box=geometry.boundingBox, size=box.getSize(new THREE.Vector3()), center=box.getCenter(new THREE.Vector3());
  const w=Math.max(size.x,0.001), h=Math.max(size.y,0.001), d=Math.max(size.z,0.001);
  const defs=[];
  const add=(name,parent,x,y,z)=>defs.push({name,parent,point:new THREE.Vector3(x,y,z)});
  add('root',null,center.x,center.y,center.z);

  if(archetype==='spider'){
    add('abdomen','root',center.x,box.min.y+h*0.48,center.z);
    add('head','abdomen',center.x,box.min.y+h*0.58,center.z+d*0.12);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4, dx=Math.cos(a), dz=Math.sin(a);
      const hip=`spider${i}Upper`, knee=`spider${i}Lower`;
      add(hip,'abdomen',center.x+dx*w*0.16,box.min.y+h*0.50,center.z+dz*d*0.16);
      add(knee,hip,center.x+dx*w*0.34,box.min.y+h*0.43,center.z+dz*d*0.34);
    }
  } else if(archetype==='quadruped'){
    add('pelvis','root',center.x,box.min.y+h*0.56,center.z-d*0.10);
    add('spine','pelvis',center.x,box.min.y+h*0.65,center.z);
    add('neck','spine',center.x,box.min.y+h*0.70,center.z+d*0.23);
    add('head','neck',center.x,box.min.y+h*0.77,center.z+d*0.39);
    for(const front of [true,false]) for(const side of [-1,1]){
      const name=`${front?'front':'hind'}${side>0?'Right':'Left'}`;
      const parent=front?'spine':'pelvis', z= center.z+(front?d*0.28:-d*0.27);
      add(`${name}Upper`,parent,center.x+side*w*0.30,box.min.y+h*0.52,z);
      add(`${name}Lower`,`${name}Upper`,center.x+side*w*0.34,box.min.y+h*0.27,z+(front?d*0.06:-d*0.05));
      add(`${name}Foot`,`${name}Lower`,center.x+side*w*0.36,box.min.y+h*0.035,z+(front?d*0.09:-d*0.08));
    }
  } else {
    add('pelvis','root',center.x,box.min.y+h*0.50,center.z);
    add('spine','pelvis',center.x,box.min.y+h*0.62,center.z);
    add('chest','spine',center.x,box.min.y+h*0.73,center.z);
    add('neck','chest',center.x,box.min.y+h*0.85,center.z);
    add('head','neck',center.x,box.min.y+h*0.94,center.z);
    for(const side of [-1,1]){
      const name=side>0?'right':'left';
      add(`${name}Shoulder`,'chest',center.x+side*w*0.20,box.min.y+h*0.72,center.z);
      add(`${name}Elbow`,`${name}Shoulder`,center.x+side*w*0.38,box.min.y+h*0.59,center.z+d*0.015);
      add(`${name}Hand`,`${name}Elbow`,center.x+side*w*0.44,box.min.y+h*0.46,center.z+d*0.025);
      add(`${name}Thigh`,'pelvis',center.x+side*w*0.14,box.min.y+h*0.47,center.z);
      add(`${name}Shin`,`${name}Thigh`,center.x+side*w*0.15,box.min.y+h*0.25,center.z);
      add(`${name}Foot`,`${name}Shin`,center.x+side*w*0.16,box.min.y+h*0.035,center.z+d*0.04);
    }
  }
  const indices=new Map(defs.map((def,index)=>[def.name,index]));
  defs.forEach(def=>{ def.parentIndex=def.parent===null?-1:indices.get(def.parent); });
  return {defs,box,size,center,indices};
}

function proceduralSkinGeometry(sourceGeometry,archetype){
  let cache=proceduralSkinGeometryCache.get(sourceGeometry);
  if(!cache){ cache=new Map(); proceduralSkinGeometryCache.set(sourceGeometry,cache); }
  if(cache.has(archetype)) return cache.get(archetype);
  const geometry=sourceGeometry;
  const blueprint=makeProceduralBoneDefs(geometry,archetype);
  const position=geometry.attributes.position;
  const count=position.count, skinIndices=new Uint8Array(count*4), skinWeights=new Uint8Array(count*4);
  const {box,size,center,indices}=blueprint;
  const w=Math.max(size.x,0.001),h=Math.max(size.y,0.001),d=Math.max(size.z,0.001);
  const clamp01=v=>Math.max(0,Math.min(1,v));
  const setPair=(i,a,b,t)=>{
    const o=i*4, ia=indices.get(a)??0, ib=indices.get(b)??ia, blend=clamp01(t);
    skinIndices[o]=ia; skinIndices[o+1]=ib; skinWeights[o]=Math.round((1-blend)*255); skinWeights[o+1]=Math.round(blend*255);
    skinWeights[o+2]=0; skinWeights[o+3]=0;
  };
  for(let i=0;i<count;i++){
    const p=position.getX(i), y=position.getY(i), z=position.getZ(i);
    const ny=clamp01((y-box.min.y)/h);
    if(archetype==='spider'){
      const nx=(p-center.x)/(w*0.5), nz=(z-center.z)/(d*0.5);
      const radius=Math.sqrt(nx*nx+nz*nz);
      if(radius>0.31){
        let angle=Math.atan2(nz,nx); if(angle<0) angle+=Math.PI*2;
        const leg=Math.round(angle/(Math.PI/4))%8;
        setPair(i,`spider${leg}Upper`,`spider${leg}Lower`,(radius-0.28)/0.38);
      } else if(ny>0.58) setPair(i,'abdomen','head',(ny-0.58)/0.22);
      else setPair(i,'root','abdomen',ny/0.7);
    } else if(archetype==='quadruped'){
      const nx=(p-center.x)/(w*0.5), nz=(z-center.z)/d;
      if(ny<0.53 && (Math.abs(nx)>0.30 || Math.abs(nz)>0.30)){
        const front=nz>0.02, side=nx>0?'Right':'Left', limb=`${front?'front':'hind'}${side}`;
        if(ny>0.25) setPair(i,`${limb}Upper`,`${limb}Lower`,(0.53-ny)/0.28);
        else setPair(i,`${limb}Lower`,`${limb}Foot`,(0.25-ny)/0.22);
      } else if(ny>0.68 && nz>0.12) setPair(i,'neck','head',(ny-0.68)/0.18);
      else if(ny>0.57) setPair(i,'spine','neck',(ny-0.57)/0.18);
      else setPair(i,'pelvis','spine',(ny-0.40)/0.25);
    } else {
      const nx=(p-center.x)/(w*0.5), side=nx>=0?'right':'left';
      if(ny>0.84) setPair(i,'neck','head',(ny-0.84)/0.13);
      else if(ny>0.48 && Math.abs(nx)>0.28){
        if(ny>0.65) setPair(i,'chest',`${side}Shoulder`,Math.abs(nx));
        else if(ny>0.57) setPair(i,`${side}Shoulder`,`${side}Elbow`,(0.66-ny)/0.10);
        else setPair(i,`${side}Elbow`,`${side}Hand`,(0.57-ny)/0.10);
      } else if(ny<0.50 && Math.abs(nx)>0.13){
        if(ny>0.26) setPair(i,`${side}Thigh`,`${side}Shin`,(0.50-ny)/0.24);
        else setPair(i,`${side}Shin`,`${side}Foot`,(0.26-ny)/0.22);
      } else if(ny<0.55) setPair(i,'pelvis','spine',(ny-0.38)/0.22);
      else if(ny<0.77) setPair(i,'spine','chest',(ny-0.55)/0.22);
      else setPair(i,'chest','neck',(ny-0.75)/0.12);
    }
  }
  geometry.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(skinIndices,4));
  geometry.setAttribute('skinWeight',new THREE.Uint8BufferAttribute(skinWeights,4,true));
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  const result={geometry,blueprint};
  cache.set(archetype,result);
  return result;
}

function createProceduralSkeleton(visual,archetype){
  if(!visual) return null;
  const meshes=[];
  visual.traverse(node=>{if(node.isMesh && !node.isSkinnedMesh) meshes.push(node);});
  const rigs=[];
  meshes.forEach(source=>{
    if(!source.geometry || !source.geometry.attributes.position) return;
    const cached=proceduralSkinGeometry(source.geometry,archetype);
    const parent=source.parent;
    const skinMaterial=Array.isArray(source.material)
      ? source.material.map(material=>{const clone=material.clone();clone.skinning=true;return clone;})
      : source.material.clone();
    if(!Array.isArray(skinMaterial)) skinMaterial.skinning=true;
    const skin=new THREE.SkinnedMesh(cached.geometry,skinMaterial);
    skin.name=source.name; skin.position.copy(source.position); skin.quaternion.copy(source.quaternion); skin.scale.copy(source.scale);
    skin.castShadow=source.castShadow; skin.receiveShadow=source.receiveShadow; skin.renderOrder=source.renderOrder;
    skin.frustumCulled=false;
    const {defs}=cached.blueprint, bones=[], byName=new Map();
    defs.forEach((def,index)=>{
      const bone=new THREE.Bone(); bone.name=def.name;
      if(def.parentIndex>=0){
        bones[def.parentIndex].add(bone);
        bone.position.copy(def.point).sub(defs[def.parentIndex].point);
      } else bone.position.copy(def.point);
      bones.push(bone); byName.set(def.name,bone);
    });
    parent.add(skin); parent.remove(source);
    skin.add(bones[0]); skin.updateMatrixWorld(true);
    const skeleton=new THREE.Skeleton(bones); skeleton.calculateInverses();
    skin.bind(skeleton,skin.matrixWorld);
    rigs.push({root:bones[0],bones,byName,skeleton,archetype,baseRootPosition:bones[0].position.clone(),phase:Math.random()*Math.PI*2});
  });
  return rigs.length?{archetype,meshes:rigs}:null;
}

function createProceduralSpiderRigFromSkinnedModel(visual){
  if(!visual) return null;
  const sources=[];
  visual.traverse(node=>{
    if(node.isSkinnedMesh && node.geometry && node.geometry.attributes.position) sources.push(node);
  });
  const rigs=[];
  sources.forEach(source=>{
    const parent=source.parent;
    if(!parent) return;
    const geometry=source.geometry.clone();
    const cached=proceduralSkinGeometry(geometry,'spider');
    const skinMaterial=Array.isArray(source.material)
      ? source.material.map(material=>{const clone=material.clone();clone.skinning=true;return clone;})
      : source.material.clone();
    if(!Array.isArray(skinMaterial)) skinMaterial.skinning=true;
    const skin=new THREE.SkinnedMesh(cached.geometry,skinMaterial);
    skin.name=source.name;
    skin.position.copy(source.position);
    skin.quaternion.copy(source.quaternion);
    skin.scale.copy(source.scale);
    skin.castShadow=source.castShadow;
    skin.receiveShadow=source.receiveShadow;
    skin.renderOrder=source.renderOrder;
    skin.frustumCulled=false;
    const {defs}=cached.blueprint,bones=[],byName=new Map();
    defs.forEach((def,index)=>{
      const bone=new THREE.Bone();
      bone.name=def.name;
      if(def.parentIndex>=0){
        bones[def.parentIndex].add(bone);
        bone.position.copy(def.point).sub(defs[def.parentIndex].point);
      }else bone.position.copy(def.point);
      bones.push(bone);
      byName.set(def.name,bone);
    });
    parent.add(skin);
    parent.remove(source);
    skin.add(bones[0]);
    skin.updateMatrixWorld(true);
    const skeleton=new THREE.Skeleton(bones);
    skeleton.calculateInverses();
    skin.bind(skeleton,skin.matrixWorld);
    rigs.push({root:bones[0],bones,byName,skeleton,archetype:'spider',baseRootPosition:bones[0].position.clone(),phase:Math.random()*Math.PI*2});
  });
  return rigs.length?{archetype:'spider',meshes:rigs}:null;
}

function animateProceduralSkeleton(modelRig,pose,time,attackTime=0,attackHand=0,rollProgress=0){
  if(!modelRig) return;
  const clamp01=v=>Math.max(0,Math.min(1,v));
  modelRig.meshes.forEach(rig=>{
    const bones=rig.byName, set=(name,x=0,y=0,z=0,blend=0.24)=>{
      const bone=bones.get(name); if(!bone) return;
      bone.rotation.x=lerp(bone.rotation.x,x,blend);
      bone.rotation.y=lerp(bone.rotation.y,y,blend);
      bone.rotation.z=lerp(bone.rotation.z,z,blend);
    };
    const moving=pose==='walk'||pose==='run', running=pose==='run';
    const phase=time*(running?13:8.5)+rig.phase;
    const amp=running?0.82:0.52;
    rig.bones.forEach(bone=>{
      if(bone!==rig.root){ set(bone.name,0,0,0,0.15); }
    });
    if(rig.archetype==='spider'){
      for(let i=0;i<8;i++){
        const gait=moving?Math.sin(phase+(i%2?Math.PI:0))*amp*0.55:Math.sin(time*1.6+i+rig.phase)*0.07;
        set(`spider${i}Upper`,0,gait,0.08*Math.sin(phase+i),0.30);
        set(`spider${i}Lower`,0,-gait*0.65,0.12+Math.max(0,gait)*0.45,0.30);
        if(pose==='attack') set(`spider${i}Upper`,0,Math.sin(time*15+i)*0.35,0.32,0.32);
      }
      set('head',pose==='attack'?-0.10:Math.sin(time*1.4)*0.015,0,0,0.12);
    } else if(rig.archetype==='quadruped'){
      for(const front of [true,false]) for(const side of ['Left','Right']){
        const name=`${front?'front':'hind'}${side}`;
        const offset=(front===(side==='Right'))?0:Math.PI;
        const gait=moving?Math.sin(phase+offset)*amp:0;
        set(`${name}Upper`,gait,0,0,0.28);
        set(`${name}Lower`,Math.max(0,-gait)*0.65+(pose==='attack'&&front?0.4:0),0,0,0.28);
        set(`${name}Foot`,-Math.max(0,gait)*0.25,0,0,0.20);
      }
      set('head',pose==='attack'?-0.30:(moving?0.04:0),0,moving?Math.sin(phase)*0.025:0,0.22);
      set('spine',0,0,moving?Math.sin(phase*2)*0.025:0,0.18);
    } else {
      const leftPhase=Math.sin(phase), rightPhase=Math.sin(phase+Math.PI);
      set('leftThigh',moving?leftPhase*amp:0); set('rightThigh',moving?rightPhase*amp:0);
      set('leftShin',moving?Math.max(0,-leftPhase)*amp*0.8:0); set('rightShin',moving?Math.max(0,-rightPhase)*amp*0.8:0);
      set('leftFoot',moving?-Math.max(0,leftPhase)*0.18:0); set('rightFoot',moving?-Math.max(0,rightPhase)*0.18:0);
      set('leftShoulder',moving?-rightPhase*amp*0.65:0); set('rightShoulder',moving?-leftPhase*amp*0.65:0);
      set('leftElbow',moving?0.12+Math.max(0,leftPhase)*0.18:0); set('rightElbow',moving?0.12+Math.max(0,rightPhase)*0.18:0);
      if(pose==='attack'){
        const side=attackHand===0?'right':'left', other=side==='right'?'left':'right';
        const swing=attackTime<0.28?lerp(0,-1.05,clamp01(attackTime/0.28)):attackTime<0.62?lerp(-1.05,1.38,(attackTime-0.28)/0.34):lerp(1.38,0,clamp01((attackTime-0.62)/0.28));
        set(`${side}Shoulder`,swing,0,0,0.48); set(`${side}Elbow`,attackTime<0.35?0.2:-0.38,0,0,0.42);
        set(`${other}Shoulder`,-swing*0.22,0,0,0.35); set('chest',0,side==='right'?-0.16:0.16,0,0.28);
      }
      set('spine',0,moving?Math.sin(phase)*0.025:0,pose==='hit'?0.16:0,0.15);
    }
    if(pose==='hit') set('root',0,0,0.12,0.35);
    if(pose==='roll'){
      const root=rig.root, target=-Math.PI*2*clamp01(rollProgress);
      root.rotation.x=lerp(root.rotation.x,target,0.85);
      set('leftThigh',0.75); set('rightThigh',0.75); set('leftShoulder',-0.8); set('rightShoulder',-0.8);
    } else {
      rig.root.rotation.x=lerp(rig.root.rotation.x,0,0.25);
      rig.root.position.y=rig.baseRootPosition.y+(moving?Math.abs(Math.sin(phase*2))*(running?0.018:0.009):Math.sin(time*1.5+rig.phase)*0.003);
    }
  });
}

