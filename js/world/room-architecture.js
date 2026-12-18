function buildGothicRoomArchitecture(floorRooms,locationIndex,stairSpecs,elevatorX,elevatorZ){
  const rooms=floorRooms.flat().filter(room=>{
    if(locationIndex===0&&room.floorIndex===0&&room.roomIndex===0)return false;
    const cx=room.roomX+ROOM_WORLD_SIZE/2,cz=room.roomZ+ROOM_WORLD_SIZE/2;
    const overlaps=(x,z)=>Math.abs(cx-x)<ROOM_WORLD_SIZE*0.48&&Math.abs(cz-z)<ROOM_WORLD_SIZE*0.48;
    return !stairSpecs.some(spec=>overlaps(spec.x,spec.z))&&!overlaps(elevatorX,elevatorZ);
  });
  if(!rooms.length)return;
  const group=new THREE.Group(),palette=getLocationVisualPalette(locationIndex),dummy=new THREE.Object3D();
  const spring=9.2,archHeight=4.4,width=ROOM_WORLD_SIZE-cellSize*1.5;
  const archCurve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(-width/2,0,0),new THREE.Vector3(-width*0.46,archHeight*0.58,0),
    new THREE.Vector3(-width*0.25,archHeight*0.91,0),new THREE.Vector3(0,archHeight,0),
    new THREE.Vector3(width*0.25,archHeight*0.91,0),new THREE.Vector3(width*0.46,archHeight*0.58,0),
    new THREE.Vector3(width/2,0,0)
  ]);
  const archGeometry=new THREE.TubeGeometry(archCurve,32,0.22,7,false);
  const archMaterial=new THREE.MeshStandardMaterial({color:palette.ceiling,roughness:0.96,metalness:0.01});
  const arches=new THREE.InstancedMesh(archGeometry,archMaterial,rooms.length*2);
  let archIndex=0;
  rooms.forEach(room=>{
    for(let axis=0;axis<2;axis++){
      dummy.position.set(room.roomX+ROOM_WORLD_SIZE/2,room.floorY+spring,room.roomZ+ROOM_WORLD_SIZE/2);
      dummy.rotation.set(0,axis*Math.PI/2,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
      arches.setMatrixAt(archIndex++,dummy.matrix);
    }
  });
  arches.instanceMatrix.needsUpdate=true;arches.castShadow=true;arches.receiveShadow=true;arches.frustumCulled=false;group.add(arches);

  const columnHeight=spring-0.12;
  const columnGeometry=new THREE.CylinderGeometry(0.36,0.58,columnHeight,10,1);
  const columnMaterial=new THREE.MeshStandardMaterial({color:palette.wall,roughness:0.95,metalness:0.01});
  const columns=new THREE.InstancedMesh(columnGeometry,columnMaterial,rooms.length*4);
  let columnIndex=0;
  const columnCandleSites=[];
  rooms.forEach(room=>{
    const inset=cellSize*0.52;
    for(const dx of [inset,ROOM_WORLD_SIZE-inset])for(const dz of [inset,ROOM_WORLD_SIZE-inset]){
      dummy.position.set(room.roomX+dx,room.floorY+columnHeight/2,room.roomZ+dz);
      dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
      columns.setMatrixAt(columnIndex++,dummy.matrix);
      columnCandleSites.push({x:room.roomX+dx,z:room.roomZ+dz,floorY:room.floorY,radius:0.82});
    }
  });
  columns.instanceMatrix.needsUpdate=true;columns.castShadow=true;columns.receiveShadow=true;columns.frustumCulled=false;group.add(columns);
  addColumnCandleFlames(group,columnCandleSites,0.35);
  scene.add(group);envObjects.push({mesh:group});
}
