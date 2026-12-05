function getCryptAtmosphereAssets(){
  if(cryptAtmosphereAssets) return cryptAtmosphereAssets;
  const puddleShape=new THREE.Shape();
  const puddlePoints=[];
  for(let i=0;i<18;i++){
    const a=i/18*Math.PI*2, r=0.78+0.12*Math.sin(i*2.31)+0.07*Math.cos(i*4.7);
    puddlePoints.push(new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r));
  }
  puddleShape.moveTo(puddlePoints[0].x,puddlePoints[0].y);
  for(let i=1;i<puddlePoints.length;i++) puddleShape.lineTo(puddlePoints[i].x,puddlePoints[i].y);
  puddleShape.closePath();
  const wingShape=new THREE.Shape();
  wingShape.moveTo(0,0);wingShape.lineTo(0.22,0.17);wingShape.lineTo(0.76,0.34);
  wingShape.lineTo(0.57,0.10);wingShape.lineTo(0.94,-0.02);wingShape.lineTo(0.66,-0.22);
  wingShape.lineTo(0.39,-0.29);wingShape.lineTo(0.13,-0.12);wingShape.closePath();
  cryptAtmosphereAssets={
    puddleGeometry:new THREE.ShapeGeometry(puddleShape,1),
    batWingGeometry:new THREE.ShapeGeometry(wingShape,1),
    skullGeometry:new THREE.SphereGeometry(0.36,12,10),
    jawGeometry:new THREE.SphereGeometry(0.23,10,8),
    socketGeometry:new THREE.SphereGeometry(0.115,8,6),
    noseGeometry:new THREE.SphereGeometry(0.055,6,5),
    batBodyGeometry:new THREE.SphereGeometry(0.18,9,7),
    batHeadGeometry:new THREE.SphereGeometry(0.105,8,6),
    batEarGeometry:new THREE.ConeGeometry(0.055,0.16,5),
    batEyeGeometry:new THREE.SphereGeometry(0.025,6,4),
    flyBodyGeometry:new THREE.SphereGeometry(0.045,6,4),
    flyWingGeometry:new THREE.PlaneGeometry(0.085,0.05),
    skullMaterial:new THREE.MeshStandardMaterial({color:0xaaa08a,roughness:0.96}),
    socketMaterial:new THREE.MeshStandardMaterial({color:0x100e12,roughness:1}),
    slimeMaterial:new THREE.MeshStandardMaterial({color:0x271317,roughness:0.2,metalness:0.18,transparent:true,opacity:0.88,side:THREE.DoubleSide,depthWrite:false}),
    stainMaterial:new THREE.MeshStandardMaterial({color:0x3b1c1b,roughness:0.72,transparent:true,opacity:0.75,side:THREE.DoubleSide,depthWrite:false}),
    batMaterial:new THREE.MeshStandardMaterial({color:0x111116,roughness:0.88,side:THREE.DoubleSide}),
    batEyeMaterial:new THREE.MeshBasicMaterial({color:0x8e1d27}),
    flyMaterial:new THREE.MeshStandardMaterial({color:0x09090b,roughness:0.5}),
    flyWingMaterial:new THREE.MeshBasicMaterial({color:0x66615c,transparent:true,opacity:0.64,side:THREE.DoubleSide,depthWrite:false})
  };
  return cryptAtmosphereAssets;
}

function makeCryptSkull(x,z,floorY,random,group){
  const a=getCryptAtmosphereAssets(),skull=new THREE.Group();
  const cranium=new THREE.Mesh(a.skullGeometry,a.skullMaterial);
  cranium.scale.set(0.94,0.83,1.06);cranium.castShadow=true;skull.add(cranium);
  const jaw=new THREE.Mesh(a.jawGeometry,a.skullMaterial);jaw.position.set(0,-0.2,0.13);jaw.scale.set(1,0.7,0.9);skull.add(jaw);
  for(const side of [-1,1]){
    const socket=new THREE.Mesh(a.socketGeometry,a.socketMaterial);socket.position.set(side*0.135,0.035,0.3);socket.scale.set(1,1,0.45);skull.add(socket);
  }
  skull.position.set(x,floorY+0.34,z);skull.rotation.set((random()-0.5)*0.55,random()*Math.PI*2,(random()-0.5)*0.7);
  const scale=0.72+random()*0.46;skull.scale.setScalar(scale);group.add(skull);
}

function makeCryptPuddle(x,z,floorY,random,group){
  const a=getCryptAtmosphereAssets(),puddle=new THREE.Mesh(a.puddleGeometry,random()<0.32?a.stainMaterial:a.slimeMaterial);
  puddle.rotation.x=-Math.PI/2;puddle.rotation.z=random()*Math.PI*2;
  const size=0.62+random()*0.58;puddle.scale.set(size,1,size*(0.55+random()*0.45));
  puddle.position.set(x,floorY+0.055,z);group.add(puddle);
  if(random()<0.58){
    const stain=new THREE.Mesh(a.puddleGeometry,a.stainMaterial);
    stain.rotation.x=-Math.PI/2;stain.rotation.z=random()*Math.PI*2;
    stain.scale.set(size*(0.42+random()*0.2),1,size*(0.3+random()*0.22));
    stain.position.set(x+(random()-0.5)*0.7,floorY+0.061,z+(random()-0.5)*0.7);group.add(stain);
  }
  return {x,z};
}

function makeBatVisual(){
  const a=getCryptAtmosphereAssets(),bat=new THREE.Group();
  const body=new THREE.Mesh(a.batBodyGeometry,a.batMaterial);body.scale.set(0.8,0.8,1.25);body.castShadow=true;bat.add(body);
  const head=new THREE.Mesh(a.batHeadGeometry,a.batMaterial);head.position.z=0.19;bat.add(head);
  for(const side of [-1,1]){
    const ear=new THREE.Mesh(a.batEarGeometry,a.batMaterial);ear.position.set(side*0.065,0.12,0.16);ear.rotation.z=side*-0.22;bat.add(ear);
    const eye=new THREE.Mesh(a.batEyeGeometry,a.batEyeMaterial);eye.position.set(side*0.045,0.015,0.282);bat.add(eye);
  }
  const left=new THREE.Group(),right=new THREE.Group();left.position.x=-0.1;right.position.x=0.1;left.scale.x=-1;
  const leftMembrane=new THREE.Mesh(a.batWingGeometry,a.batMaterial),rightMembrane=new THREE.Mesh(a.batWingGeometry,a.batMaterial);
  leftMembrane.castShadow=rightMembrane.castShadow=true;left.add(leftMembrane);right.add(rightMembrane);bat.add(left,right);
  return {mesh:bat,leftWing:left,rightWing:right};
}

function addBatSwarm(room,x,z,random){
  for(let i=0;i<4;i++){
    const bat=makeBatVisual();bat.mesh.scale.setScalar(0.78+random()*0.22);scene.add(bat.mesh);
    ambientCreatures.push({type:'bat',mesh:bat.mesh,leftWing:bat.leftWing,rightWing:bat.rightWing,
      centerX:x,centerZ:z,floorY:room.floorY,phase:random()*Math.PI*2,speed:0.48+random()*0.24,
      radius:0.65+random()*0.75,altitude:5.6+random()*1.5,offset:i*Math.PI*0.5});
  }
}

function addFlySwarm(x,z,floorY,random){
  const a=getCryptAtmosphereAssets();
  for(let i=0;i<3;i++){
    const fly=new THREE.Group(),body=new THREE.Mesh(a.flyBodyGeometry,a.flyMaterial);body.scale.set(1,0.8,1.1);fly.add(body);
    const wings=[];
    for(const side of [-1,1]){
      const wing=new THREE.Mesh(a.flyWingGeometry,a.flyWingMaterial);wing.position.set(side*0.035,0.035,0);wing.rotation.z=side*0.32;fly.add(wing);wings.push(wing);
    }
    scene.add(fly);ambientCreatures.push({type:'fly',mesh:fly,wings,centerX:x,centerZ:z,floorY,phase:random()*Math.PI*2,radius:0.28+random()*0.5,speed:1.5+random()*1.4});
  }
}

function scatterCryptAtmosphere(floorRooms,locationIndex){
  if(locationIndex!==3){
    if(locationIndex===0||locationIndex===2) floorRooms.flat().forEach(room=>{
      const selected=locationIndex===0?(room.floorIndex===0&&[2,7].includes(room.roomIndex)):(room.floorIndex===0&&[2,7].includes(room.roomIndex))||(room.floorIndex===1&&room.roomIndex===3);
      if(selected){const random=seededRandom((locationIndex+11)*65537+(room.floorIndex+1)*7919+(room.roomIndex+1)*31337);addBatSwarm(room,room.roomX+ROOM_WORLD_SIZE/2,room.roomZ+ROOM_WORLD_SIZE/2,random);}
    });
    return;
  }
  floorRooms.flat().forEach(room=>{
    if(room.floorIndex===0&&room.roomIndex===0) return;
    const random=seededRandom((locationIndex+11)*65537+(room.floorIndex+1)*7919+(room.roomIndex+1)*31337);
    const openCells=[];
    for(let row=1;row<mazeSize-1;row++) for(let col=1;col<mazeSize-1;col++) if(room.grid[row][col]===0) openCells.push({row,col});
    if(!openCells.length) return;
    const group=new THREE.Group();
    const pick=()=>openCells[Math.floor(random()*openCells.length)];
    const positionFor=cell=>({x:room.roomX+(cell.col+0.5)*cellSize,z:room.roomZ+(cell.row+0.5)*cellSize});
    let flyAt=null;
    if(random()<0.72){
      const pos=positionFor(pick());flyAt=makeCryptPuddle(pos.x,pos.z,room.floorY,random,group);
      if(random()<0.56){const skullPos=positionFor(pick());makeCryptSkull(skullPos.x,skullPos.z,room.floorY,random,group);}
    } else if(random()<0.64){
      const pos=positionFor(pick());makeCryptSkull(pos.x,pos.z,room.floorY,random,group);
    }
    if(flyAt&&random()<0.5) addFlySwarm(flyAt.x,flyAt.z,room.floorY,random);
    const hasBats=(room.floorIndex===0&&(room.roomIndex===2||room.roomIndex===7))||
      (room.floorIndex===1&&(room.roomIndex===3||room.roomIndex===8));
    if(hasBats){const pos=positionFor(pick());addBatSwarm(room,pos.x,pos.z,random);}
    if(group.children.length){scene.add(group);envObjects.push({mesh:group});}
  });
}

let _ambientUpdateTime=0;
function updateAmbientCreatures(time){
  if(time-_ambientUpdateTime<0.05) return;
  _ambientUpdateTime=time;
  ambientCreatures.forEach(creature=>{
    if(creature.type==='bat'){
      const orbit=time*creature.speed+creature.phase+creature.offset;
      creature.mesh.position.set(creature.centerX+Math.cos(orbit)*creature.radius,
        creature.floorY+creature.altitude+Math.sin(time*1.7+creature.phase)*0.42,
        creature.centerZ+Math.sin(orbit)*creature.radius);
      creature.mesh.rotation.y=Math.atan2(-Math.sin(orbit),Math.cos(orbit));
      const flap=Math.sin(time*18+creature.phase)*0.72;
      creature.leftWing.rotation.z=-flap;creature.rightWing.rotation.z=flap;
      creature.mesh.rotation.z=Math.sin(time*2.3+creature.phase)*0.08;
    } else {
      const orbit=time*creature.speed+creature.phase;
      creature.mesh.position.set(creature.centerX+Math.cos(orbit)*creature.radius,
        creature.floorY+0.4+Math.sin(time*5+creature.phase)*0.18,
        creature.centerZ+Math.sin(orbit)*creature.radius);
      creature.mesh.rotation.y=-orbit;
      const flap=Math.sin(time*31+creature.phase)*0.62;
      creature.wings[0].rotation.z=0.32+flap;creature.wings[1].rotation.z=-0.32-flap;
    }
  });
}

