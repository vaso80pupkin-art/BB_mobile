function createDistantHorizon(locationIndex){
  if(!scene) return;
  if(locationIndex===2) return;
  if(!horizonAssets){
    horizonAssets = {
      house:new THREE.MeshStandardMaterial({color:0x19171b,roughness:1,metalness:0}),
      cathedral:new THREE.MeshStandardMaterial({color:0x211b22,roughness:1,metalness:0}),
      castle:new THREE.MeshStandardMaterial({color:0x15131d,roughness:1,metalness:0}),
      block:new THREE.BoxGeometry(1,1,1),
      roof:new THREE.ConeGeometry(0.55,1,4),
      finial:new THREE.ConeGeometry(0.12,1,6),
    };
  }
  const extent = Math.max(STAGE_WORLD_WIDTH,STAGE_WORLD_DEPTH)/2 + 24;
  const centerX=(stageBounds.minX+stageBounds.maxX)/2,centerZ=(stageBounds.minZ+stageBounds.maxZ)/2;

  for(let side=0;side<4;side++){
    for(let i=0;i<6;i++){
      const along = -extent+4+i*((extent-4)*2/5);
      const x = centerX+(side<2 ? along : (side===2 ? -extent : extent));
      const z = centerZ+(side<2 ? (side===0 ? -extent : extent) : along);
      const group = new THREE.Group();
      const width = 5+Math.random()*4;
      const depth = 5+Math.random()*4;
      const height = locationIndex===1 ? 14+Math.random()*14 : (locationIndex===3 ? 12+Math.random()*14 : 9+Math.random()*13);
      const material = locationIndex===1 ? horizonAssets.cathedral : (locationIndex===3 ? horizonAssets.castle : horizonAssets.house);
      const addPart = (geometry,mat,px,py,pz,sx,sy,sz) => {
        const mesh = new THREE.Mesh(geometry,mat);
        mesh.position.set(px,py,pz);
        mesh.scale.set(sx,sy,sz);
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        group.add(mesh);
      };
      addPart(horizonAssets.block,material,0,height/2,0,width,height,depth);
      const roofH = locationIndex===1 ? height*0.46 : (locationIndex===3 ? height*0.5 : height*0.34);
      addPart(horizonAssets.roof,material,0,height+roofH/2,0,width*0.88,roofH,width*0.88);
      if(locationIndex===1 || i%2===0){
        const spireH = locationIndex===1 ? 6+Math.random()*6 : (locationIndex===3 ? 7+Math.random()*8 : 3+Math.random()*4);
        addPart(horizonAssets.finial,material,0,height+roofH+spireH/2,0,width*0.2,spireH,width*0.2);
      }
      group.position.set(x,0,z);
      scene.add(group);
      envObjects.push({mesh:group});
    }
  }
}
