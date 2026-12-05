function addHPBar(g,size){
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(size,size*0.13), new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.75,depthTest:false}));
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(size,size*0.13), new THREE.MeshBasicMaterial({color:0xaa0000,depthTest:false}));
  bg.position.set(0,size*1.3,0); fill.position.set(0,size*1.3,0.001);
  bg.renderOrder = 999; fill.renderOrder = 1000;
  g.add(bg); g.add(fill);
  return {bg,fill,baseSize:size};
}

