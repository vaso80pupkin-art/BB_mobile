function spawnDmg(pos, value, type='normal'){
  if(!camera) return;
  const v = pos.clone(); v.project(camera);
  const x = (v.x*0.5+0.5)*innerWidth;
  const y = (-v.y*0.5+0.5)*innerHeight;
  const el = document.createElement('div');
  el.className = 'dmg'+(type!=='normal'?' '+type:'');
  el.textContent = (type==='heal'||type==='rally'?'+':'')+Math.round(value);
  el.style.left = x+'px'; el.style.top = y+'px';
  $('dmgContainer').appendChild(el);
  setTimeout(()=>el.remove(),1200);
}
function disposeTransientEffectResources(root){
  if(!root) return;
  const geometries=new Set(),materials=new Set();
  const disposeNode=node=>{
    if(node.geometry&&!geometries.has(node.geometry)){geometries.add(node.geometry);node.geometry.dispose();}
    if(node.material){
      const list=Array.isArray(node.material)?node.material:[node.material];
      list.forEach(material=>{if(material&&!materials.has(material)){materials.add(material);material.dispose();}});
    }
  };
  if(typeof root.traverse==='function') root.traverse(disposeNode);
  else disposeNode(root);
}
function spawnBlood(pos,count=15,color=0x880000){
  if(!scene) return;
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(count*3);
  const v = [];
  for(let i=0;i<count;i++){
    p[i*3]=pos.x; p[i*3+1]=pos.y; p[i*3+2]=pos.z;
    v.push({x:(Math.random()-0.5)*0.4,y:Math.random()*0.5+0.1,z:(Math.random()-0.5)*0.4});
  }
  geo.setAttribute('position',new THREE.BufferAttribute(p,3));
  const mat = new THREE.PointsMaterial({color,size:0.2,transparent:true,opacity:1,depthWrite:false});
  const pts = new THREE.Points(geo,mat);
  scene.add(pts);
  bloodParticles.push({mesh:pts,velocities:v,life:1,maxLife:1});
}
function damageFlash(){
  const f = $('dmgFlash');
  if(!f) return;
  f.classList.add('show');
  setTimeout(()=>f.classList.remove('show'),130);
}
function perfectDodgeFlash(){
  const f = $('perfectDodge');
  if(!f) return;
  f.classList.add('show');
  setTimeout(()=>f.classList.remove('show'),250);
}

