let wallCollisionGrid=new Map();
const wallCollisionCandidates=new Set();
const WALL_GRID_SIZE=18;
function wallGridKey(x,z){return Math.floor(x/WALL_GRID_SIZE)+','+Math.floor(z/WALL_GRID_SIZE);}
function updateEnemyAttackTelegraph(enemy){
  const warning=enemy.attackTelegraph;
  if(!warning)return;
  const active=enemy.state==='attack'&&enemy.stunned<=0&&enemy.stateTime<enemy.attackWindup;
  warning.position.y=enemy.floorY-enemy.mesh.position.y+0.045;
  warning.visible=active;
  warning.material.opacity=active?0.2+Math.sin(Math.max(0,enemy.stateTime/enemy.attackWindup)*Math.PI)*0.14:0;
}
function segmentIntersectsWall(start,end,wall){
  let minT=0,maxT=1;
  const axes=[['x','minX','maxX'],['z','minZ','maxZ']];
  for(const [axis,minKey,maxKey] of axes){
    const origin=start[axis],delta=end[axis]-origin,min=wall[minKey],max=wall[maxKey];
    if(Math.abs(delta)<1e-8){if(origin<min||origin>max)return false;continue;}
    let t0=(min-origin)/delta,t1=(max-origin)/delta;
    if(t0>t1){const swap=t0;t0=t1;t1=swap;}
    minT=Math.max(minT,t0);maxT=Math.min(maxT,t1);
    if(minT>maxT)return false;
  }
  return maxT>0.02&&minT<0.98;
}
function hasEnemyAttackLineOfSight(enemy){
  const start={x:enemy.mesh.position.x,y:enemy.floorY+1.1,z:enemy.mesh.position.z};
  const end={x:hunter.position.x,y:hunter.position.y+1.1,z:hunter.position.z};
  const candidates=wallCollisionCandidates;
  candidates.clear();
  if(wallCollisionGrid.size){
    const minX=Math.floor(Math.min(start.x,end.x)/WALL_GRID_SIZE),maxX=Math.floor(Math.max(start.x,end.x)/WALL_GRID_SIZE);
    const minZ=Math.floor(Math.min(start.z,end.z)/WALL_GRID_SIZE),maxZ=Math.floor(Math.max(start.z,end.z)/WALL_GRID_SIZE);
    for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
      const bucket=wallCollisionGrid.get(wallGridKey(x*WALL_GRID_SIZE+WALL_GRID_SIZE/2,z*WALL_GRID_SIZE+WALL_GRID_SIZE/2));
      if(bucket)bucket.forEach(wall=>candidates.add(wall));
    }
  }else wallColliders.forEach(wall=>candidates.add(wall));
  for(const wall of candidates){
    if(wall.minY!==undefined&&(Math.max(start.y,end.y)<wall.minY||Math.min(start.y,end.y)>wall.maxY))continue;
    if(segmentIntersectsWall(start,end,wall)){candidates.clear();return false;}
  }
  candidates.clear();
  return true;
}
function enemyAttackHitsHunter(enemy,dx,dz,vertical){
  if(Math.abs(vertical)>=FLOOR_HEIGHT*0.4)return false;
  const distance=Math.hypot(dx,dz),range=enemy.attackRange+0.5;
  if(distance>range)return false;
  if(distance>1e-6){
    const facingX=Math.sin(enemy.mesh.rotation.y),facingZ=Math.cos(enemy.mesh.rotation.y);
    const facingDot=(dx*facingX+dz*facingZ)/distance;
    if(facingDot<Math.cos(enemy.attackHalfAngle||Math.PI/3))return false;
  }
  return hasEnemyAttackLineOfSight(enemy);
}
function rebuildWallCollisionGrid(){
  const grid=new Map();
  for(const wall of wallColliders){
    const x0=Math.floor(wall.minX/WALL_GRID_SIZE),x1=Math.floor(wall.maxX/WALL_GRID_SIZE);
    const z0=Math.floor(wall.minZ/WALL_GRID_SIZE),z1=Math.floor(wall.maxZ/WALL_GRID_SIZE);
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
      const key=wallGridKey(x*WALL_GRID_SIZE+WALL_GRID_SIZE/2,z*WALL_GRID_SIZE+WALL_GRID_SIZE/2);
      if(!grid.has(key))grid.set(key,[]);grid.get(key).push(wall);
    }
  }
  wallCollisionGrid=grid;
}
function canTraverseStairBody(w,nx,nz,entityY){
  if(!w.stairStepBody)return false;
  if(w.spiralStairBody){
    return mountainWalkableSurfaces.some(surface=>surface.spiralStairSurface&&nx>=surface.minX&&nx<=surface.maxX&&nz>=surface.minZ&&nz<=surface.maxZ&&
      surface.y<=entityY+0.6&&surface.y>=entityY-1.35);
  }
  if(w.stairRun>0){
    const along=w.stairAxis==='x'?nx-w.stairX:nz-w.stairZ;
    const side=w.stairAxis==='x'?Math.abs(nz-w.stairZ):Math.abs(nx-w.stairX);
    if(side>(w.stairWidth||0)/2+0.8)return false;
    if(along< -0.8||along>w.stairRun+0.8)return false;
    const t=Math.max(0,Math.min(1,along/w.stairRun));
    const surface=w.stairLowerY+(w.stairUpperY-w.stairLowerY)*t;
    return surface<=entityY+0.6&&surface>=entityY-1.35;
  }
  // У обычной винтовой лестницы высота хранится на каждом коллайдере ступени.
  // Без этой ветки ступени ошибочно воспринимались как сплошные стены.
  if(Number.isFinite(w.stairStepTopY)){
    if(w.spiralStairBody){
      return mountainWalkableSurfaces.some(surface=>surface.spiralStairSurface&&nx>=surface.minX&&nx<=surface.maxX&&nz>=surface.minZ&&nz<=surface.maxZ&&
        surface.y<=entityY+0.6&&surface.y>=entityY-1.35);
    }
    return w.stairStepTopY<=entityY+0.6&&w.stairStepTopY>=entityY-1.35;
  }
  return false;
}
function circleIntersectsRotatedStairBox(nx,nz,radius,wall){
  const angle=wall.rotationY||0,cos=Math.cos(angle),sin=Math.sin(angle),dx=nx-wall.cx,dz=nz-wall.cz;
  const localX=dx*cos-dz*sin,localZ=dx*sin+dz*cos;
  const closestX=Math.max(-wall.w/2,Math.min(wall.w/2,localX)),closestZ=Math.max(-wall.d/2,Math.min(wall.d/2,localZ));
  const offX=localX-closestX,offZ=localZ-closestZ;
  return offX*offX+offZ*offZ<radius*radius;
}
function checkWall(nx,nz,radius=0.55,entityY=hunter?hunter.position.y:0,bodyHeight=2.2){
  const candidates=wallCollisionCandidates;
  candidates.clear();
  if(wallCollisionGrid.size){
    for(let x=Math.floor((nx-radius)/WALL_GRID_SIZE);x<=Math.floor((nx+radius)/WALL_GRID_SIZE);x++)
      for(let z=Math.floor((nz-radius)/WALL_GRID_SIZE);z<=Math.floor((nz+radius)/WALL_GRID_SIZE);z++){
        const bucket=wallCollisionGrid.get(wallGridKey(x*WALL_GRID_SIZE+WALL_GRID_SIZE/2,z*WALL_GRID_SIZE+WALL_GRID_SIZE/2));
        if(bucket)bucket.forEach(w=>candidates.add(w));
      }
  } else wallColliders.forEach(w=>candidates.add(w));
  const onSpiralRoute=stairs.some(stair=>stair.type==='spiral'&&(()=>{
    const stairY=getSpiralStairHeight(stair,nx,nz,entityY);
    return stairY!==null&&Math.abs(stairY-entityY)<2.4;
  })());
  for(const w of candidates){
    if(onSpiralRoute&&(w.spiralRouteBody||w.spiralStairGuard))continue;
    if(w.spiralStairGuard&&Number.isFinite(w.stairRadius)&&
      Math.hypot(nx-w.stairX,nz-w.stairZ)<=w.stairRadius+w.stairWidth/2+1.8&&
      entityY>=w.stairLowerY-2.0&&entityY<=w.stairUpperY+1.5)continue;
    if(canTraverseStairBody(w,nx,nz,entityY))continue;
    if(entityY+bodyHeight<w.minY || entityY>w.maxY) continue;
    if(w.stairGuard&&w.stairRun>0){
      const along=Math.max(0,Math.min(1,((w.stairAxis==='x'?nx-w.stairX:nz-w.stairZ)/w.stairRun)));
      const stairSurface=w.stairLowerY+(w.stairUpperY-w.stairLowerY)*along;
      if(entityY+bodyHeight<stairSurface-0.35) continue;
    }
    const intersects=w.stairCylinderRadius
      ?Math.hypot(nx-w.cx,nz-w.cz)<radius+w.stairCylinderRadius
      :w.stairStepBody&&w.rotationY
        ?circleIntersectsRotatedStairBox(nx,nz,radius,w)
        :nx+radius>w.minX&&nx-radius<w.maxX&&nz+radius>w.minZ&&nz-radius<w.maxZ;
    if(intersects){candidates.clear();return true;}
  }
  candidates.clear();
  return false;
}
