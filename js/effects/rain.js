function dtGlobal(){
  const n = performance.now();
  const d = _lastRainTime ? (n - _lastRainTime)/1000 : 0.016;
  _lastRainTime = n;
  return Math.min(d, 0.1);
}
function updateRain(dt){
  if(!window._rainMesh||!window._rainMesh.visible) return;
  const rainGeo = window._rainMesh.geometry;
  const pos = rainGeo.attributes.position;
  const centerX=hunter?hunter.position.x:0,centerZ=hunter?hunter.position.z:0;
  const previousCenter=window._rainCenter;
  const shiftX=centerX-(previousCenter?previousCenter.x:centerX),shiftZ=centerZ-(previousCenter?previousCenter.z:centerZ);
  for(let i=0;i<rainDrops.length;i++){
    const k = i*6;
    pos.array[k]+=shiftX;pos.array[k+2]+=shiftZ;pos.array[k+3]+=shiftX;pos.array[k+5]+=shiftZ;
    const fall = rainDrops[i].velocity * dt * 60;
    pos.array[k+1] += fall;
    pos.array[k+4] += fall;
    if(pos.array[k+4] < -0.5){
      const x = centerX+(Math.random()-0.5) * 100;
      const z = centerZ+(Math.random()-0.5) * 100;
      const y = 50 + Math.random()*4;
      pos.array[k] = x; pos.array[k+1] = y; pos.array[k+2] = z;
      pos.array[k+3] = x+0.08; pos.array[k+4] = y-rainDrops[i].length; pos.array[k+5] = z+0.03;
    }
  }
  if(previousCenter){previousCenter.x=centerX;previousCenter.z=centerZ;}
  else window._rainCenter={x:centerX,z:centerZ};
  rainGeo.attributes.position.needsUpdate = true;
}
