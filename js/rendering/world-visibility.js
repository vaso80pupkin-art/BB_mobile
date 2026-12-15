const _cameraSafeOffsetScratch=new THREE.Vector3();
function segmentAabbEntry(start,end,box,padding=0){
  if(!box||!Number.isFinite(box.minX)||!Number.isFinite(box.maxX)||!Number.isFinite(box.minY)||!Number.isFinite(box.maxY)||!Number.isFinite(box.minZ)||!Number.isFinite(box.maxZ))return null;
  let tMin=0,tMax=1,origin,delta,a,b;
  const minX=box.minX-padding,maxX=box.maxX+padding,minY=box.minY-padding,maxY=box.maxY+padding,minZ=box.minZ-padding,maxZ=box.maxZ+padding;
  origin=start.x;delta=end.x-start.x;
  if(Math.abs(delta)<1e-8){if(origin<minX||origin>maxX)return null;}
  else{a=(minX-origin)/delta;b=(maxX-origin)/delta;tMin=Math.max(tMin,Math.min(a,b));tMax=Math.min(tMax,Math.max(a,b));if(tMin>tMax)return null;}
  origin=start.y;delta=end.y-start.y;
  if(Math.abs(delta)<1e-8){if(origin<minY||origin>maxY)return null;}
  else{a=(minY-origin)/delta;b=(maxY-origin)/delta;tMin=Math.max(tMin,Math.min(a,b));tMax=Math.min(tMax,Math.max(a,b));if(tMin>tMax)return null;}
  origin=start.z;delta=end.z-start.z;
  if(Math.abs(delta)<1e-8){if(origin<minZ||origin>maxZ)return null;}
  else{a=(minZ-origin)/delta;b=(maxZ-origin)/delta;tMin=Math.max(tMin,Math.min(a,b));tMax=Math.min(tMax,Math.max(a,b));if(tMin>tMax)return null;}
  if(tMax<0||tMin>1)return null;
  return Math.max(0,tMin);
}
function getCameraSafePosition(target,desired,out=new THREE.Vector3()){
  const offset=_cameraSafeOffsetScratch.copy(desired).sub(target),distance=offset.length();
  if(distance<1e-6)return out.copy(desired);
  let safeDistance=distance;
  const cameraWallCandidates=wallCollisionCandidates;
  cameraWallCandidates.clear();
  if(wallCollisionGrid.size){
    const minCellX=Math.floor(Math.min(target.x,desired.x)/WALL_GRID_SIZE),maxCellX=Math.floor(Math.max(target.x,desired.x)/WALL_GRID_SIZE);
    const minCellZ=Math.floor(Math.min(target.z,desired.z)/WALL_GRID_SIZE),maxCellZ=Math.floor(Math.max(target.z,desired.z)/WALL_GRID_SIZE);
    for(let cellX=minCellX;cellX<=maxCellX;cellX++)for(let cellZ=minCellZ;cellZ<=maxCellZ;cellZ++){
      const key=wallGridKey(cellX*WALL_GRID_SIZE+WALL_GRID_SIZE/2,cellZ*WALL_GRID_SIZE+WALL_GRID_SIZE/2);
      const bucket=wallCollisionGrid.get(key);
      if(bucket)for(let i=0;i<bucket.length;i++)cameraWallCandidates.add(bucket[i]);
    }
  }else{
    for(let i=0;i<wallColliders.length;i++)cameraWallCandidates.add(wallColliders[i]);
  }
  for(const box of cameraWallCandidates){
    const entry=segmentAabbEntry(target,desired,box,CAMERA_COLLISION_PADDING);
    if(entry!==null&&entry>1e-4)safeDistance=Math.min(safeDistance,Math.max(0.25,entry*distance));
  }
  cameraWallCandidates.clear();
  const dy=desired.y-target.y;
  if(Math.abs(dy)>1e-8){
    for(let i=0;i<floorMeshes.length;i++){
      const ceiling=floorMeshes[i];
      if(!ceiling.userData?.isCeiling)continue;
      const ceilingY=ceiling.userData?.surfaceY??ceiling.position.y;
      const t=(ceilingY-target.y)/dy;
      if(t<=1e-4||t>=1)continue;
      const x=target.x+(desired.x-target.x)*t,z=target.z+(desired.z-target.z)*t;
      const bounds=ceiling.userData?.bounds;
      const regions=ceiling.userData?.surfaceRegions|| (bounds?[bounds]:null);
      if(regions){
        const intersectsSurface=regions.some(region=>x>=region.minX-CAMERA_COLLISION_PADDING&&x<=region.maxX+CAMERA_COLLISION_PADDING&&z>=region.minZ-CAMERA_COLLISION_PADDING&&z<=region.maxZ+CAMERA_COLLISION_PADDING);
        if(!intersectsSurface)continue;
      }else{
        const width=ceiling.geometry?.parameters?.width||0,depth=ceiling.geometry?.parameters?.height||0;
        if(Math.abs(x-ceiling.position.x)>width/2+CAMERA_COLLISION_PADDING||Math.abs(z-ceiling.position.z)>depth/2+CAMERA_COLLISION_PADDING)continue;
      }
      const safeY=ceilingY+(dy>0?-CAMERA_COLLISION_PADDING:CAMERA_COLLISION_PADDING);
      const safeT=(safeY-target.y)/dy;
      if(safeT>0)safeDistance=Math.min(safeDistance,safeT*distance);
    }
  }
  return out.copy(target).addScaledVector(offset.normalize(),Math.max(0.25,safeDistance));
}
