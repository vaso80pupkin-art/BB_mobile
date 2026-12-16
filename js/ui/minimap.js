let minimapLastDrawAt=0,minimapLastState='';
function updateMinimap(){
  if(!minimapCtx || !hunter) return;
  const now=typeof performance!=='undefined'&&performance.now?performance.now():Date.now();
  const stateKey=[currentFloorIndex,currentLocation,Math.round(hunter.position.x*2),Math.round(hunter.position.z*2),Math.round(hunter.rotation.y*20),enemies.length,lanterns.length,bloodStain?.x||''].join('|');
  if(now-minimapLastDrawAt<80&&stateKey===minimapLastState)return;
  minimapLastDrawAt=now;minimapLastState=stateKey;
  if(window.devSandboxActive&&typeof drawDevSandboxMinimap==='function'&&drawDevSandboxMinimap(minimapCtx,minimapCtx.canvas))return;
  const mapWidth=minimapCtx.canvas.width,mapHeight=minimapCtx.canvas.height;
  minimapCtx.fillStyle = 'rgba(0,0,0,0.35)';
  minimapCtx.fillRect(0,0,mapWidth,mapHeight);
  const scale = Math.max(1,mapHeight-30)/STAGE_WORLD_DEPTH;
  const mapCenterX=mapWidth/2,mapCenterY=mapHeight/2;
  const offsetX = mapCenterX - hunter.position.x*scale;
  const offsetY = mapCenterY - hunter.position.z*scale;
  minimapCtx.fillStyle = '#686c75';
  wallColliders.forEach(w => {
    if(Math.abs((w.minY||0)-FLOOR_LEVELS[currentFloorIndex])>0.1) return;
    const x = w.minX * scale + offsetX;
    const y = w.minZ * scale + offsetY;
    minimapCtx.fillRect(x,y,Math.max(1,(w.maxX-w.minX)*scale),Math.max(1,(w.maxZ-w.minZ)*scale));
  });
  enemies.forEach(e => {
    if(Math.abs(e.mesh.position.y-FLOOR_LEVELS[currentFloorIndex])>FLOOR_HEIGHT*0.4) return;
    minimapCtx.fillStyle = e.type === 'boss' ? '#dd3333' : '#dd7733';
    const x = e.mesh.position.x * scale + offsetX;
    const y = e.mesh.position.z * scale + offsetY;
    minimapCtx.beginPath();
    minimapCtx.arc(x, y, e.type === 'boss' ? 4 : 2, 0, Math.PI * 2);
    minimapCtx.fill();
  });
  lanterns.forEach(l => {
    if(Math.abs(l.mesh.position.y-FLOOR_LEVELS[currentFloorIndex])>FLOOR_HEIGHT*0.4) return;
    minimapCtx.fillStyle = '#ddbb55';
    const x = l.mesh.position.x * scale + offsetX;
    const y = l.mesh.position.z * scale + offsetY;
    minimapCtx.beginPath();
    minimapCtx.arc(x, y, 3, 0, Math.PI * 2);
    minimapCtx.fill();
  });
  shortcutGates.forEach(gate => {
    if(gate.opened || gate.opening) return;
    if(gate.locationIndex !== currentLocation || gate.floorIndex !== currentFloorIndex) return;
    const x = gate.group.position.x * scale + offsetX;
    const y = gate.group.position.z * scale + offsetY;
    const halfWidth = Math.max(4, ((gate.collider.maxX-gate.collider.minX)*scale)/2);
    const halfDepth = Math.max(2, ((gate.collider.maxZ-gate.collider.minZ)*scale)/2);
    minimapCtx.fillStyle = '#c93636';
    minimapCtx.fillRect(x-halfWidth,y-halfDepth,halfWidth*2,halfDepth*2);
    minimapCtx.strokeStyle = '#f2a04b';
    minimapCtx.lineWidth = 1;
    minimapCtx.strokeRect(x-halfWidth,y-halfDepth,halfWidth*2,halfDepth*2);
  });
  if(bloodStain && bloodStain.loc === currentLocation && Math.abs((bloodStain.floorY||0)-FLOOR_LEVELS[currentFloorIndex])<=FLOOR_HEIGHT*0.4){
    minimapCtx.fillStyle = '#dd2222';
    const x = bloodStain.x * scale + offsetX;
    const y = bloodStain.z * scale + offsetY;
    minimapCtx.beginPath();
    minimapCtx.arc(x, y, 4, 0, Math.PI * 2);
    minimapCtx.fill();
  }
  minimapCtx.fillStyle = '#33dd33';
  minimapCtx.beginPath();
  minimapCtx.arc(mapCenterX, mapCenterY, 4, 0, Math.PI * 2);
  minimapCtx.fill();
  minimapCtx.strokeStyle = '#33dd33'; minimapCtx.lineWidth = 2;
  minimapCtx.beginPath();
  const dirX = mapCenterX + Math.sin(hunter.rotation.y) * 8;
  const dirY = mapCenterY + Math.cos(hunter.rotation.y) * 8;
  minimapCtx.moveTo(mapCenterX, mapCenterY);
  minimapCtx.lineTo(dirX, dirY);
  minimapCtx.stroke();
  minimapCtx.fillStyle='#c9b983';
  minimapCtx.font='bold 10px Cinzel,serif';
  minimapCtx.textAlign='center';
  minimapCtx.fillText('ЭТАЖ '+(currentFloorIndex+1)+'/2',mapCenterX,mapHeight-5);
}
