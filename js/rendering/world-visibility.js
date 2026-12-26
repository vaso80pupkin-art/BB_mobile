const _cameraSafeOffsetScratch=new THREE.Vector3();
const _cameraCutoutRaycaster=new THREE.Raycaster();
const _cameraCutoutDirection=new THREE.Vector3();
const _cameraCutoutScreen=new THREE.Vector3();
const _cameraCutoutViewport=new THREE.Vector2();
let _cameraCutoutMesh=null,_cameraCutoutOriginalMaterial=null,_cameraCutoutPatchedMaterial=null,_cameraCutoutLastRaycast=0;
const HUNTER_CAMERA_FADE_START=5.2,HUNTER_CAMERA_FADE_HIDDEN=3.2,HUNTER_CAMERA_FADE_SECONDS=0.24;
const _hunterCameraFadeStates=new Map();
let _hunterCameraFadeAmount=0,_hunterCameraFadeTime=0;

function clearCameraWallCutout(){
  if(_cameraCutoutMesh&&_cameraCutoutPatchedMaterial){
    if(_cameraCutoutMesh.material===_cameraCutoutPatchedMaterial)_cameraCutoutMesh.material=_cameraCutoutOriginalMaterial;
    _cameraCutoutPatchedMaterial.dispose();
  }
  _cameraCutoutMesh=null;_cameraCutoutOriginalMaterial=null;_cameraCutoutPatchedMaterial=null;
}

function restoreHunterCameraFade(){
  _hunterCameraFadeStates.forEach(state=>{
    if(state.mesh.material===state.patched)state.mesh.material=state.original;
    state.patchedMaterials.forEach((material,index)=>{if(material&&material!==state.sourceMaterials[index])material.dispose();});
  });
  _hunterCameraFadeStates.clear();_hunterCameraFadeAmount=0;_hunterCameraFadeTime=0;
}

function ensureHunterCameraFadeMaterials(mesh){
  if(_hunterCameraFadeStates.has(mesh))return _hunterCameraFadeStates.get(mesh);
  const original=mesh.material,sourceMaterials=Array.isArray(original)?original:[original];
  if(!sourceMaterials.some(material=>material&&material.clone))return null;
  const patchedMaterials=sourceMaterials.map(material=>{
    if(!material||!material.clone)return material;
    const clone=material.clone();clone.transparent=true;clone.depthWrite=false;
    return clone;
  });
  const patched=Array.isArray(original)?patchedMaterials:patchedMaterials[0];
  const state={mesh,original,sourceMaterials,patched,patchedMaterials,opacities:sourceMaterials.map(material=>material?.opacity??1)};
  _hunterCameraFadeStates.set(mesh,state);mesh.material=patched;
  return state;
}

function updateHunterCameraFade(cameraPosition,target,blocked,now){
  if(!hunterVisualRoot)return;
  const distance=cameraPosition.distanceTo(target);
  const closeness=blocked?Math.max(0,Math.min(1,(HUNTER_CAMERA_FADE_START-distance)/(HUNTER_CAMERA_FADE_START-HUNTER_CAMERA_FADE_HIDDEN))):0;
  const targetAmount=closeness*closeness*(3-2*closeness);
  const dt=_hunterCameraFadeTime?Math.min(0.1,Math.max(0,(now-_hunterCameraFadeTime)/1000)):0;
  _hunterCameraFadeTime=now;
  const blend=1-Math.exp(-dt/HUNTER_CAMERA_FADE_SECONDS);
  _hunterCameraFadeAmount+=(targetAmount-_hunterCameraFadeAmount)*blend;
  if(_hunterCameraFadeAmount>0.005){
    hunterVisualRoot.traverse(object=>{
      if(!object.isMesh)return;
      for(let parent=object;parent;parent=parent.parent)if(parent.visible===false)return;
      const state=ensureHunterCameraFadeMaterials(object);
      if(state)state.patchedMaterials.forEach((material,index)=>{
        if(material&&material!==state.sourceMaterials[index])material.opacity=state.opacities[index]*(1-_hunterCameraFadeAmount);
      });
    });
  }else if(_hunterCameraFadeStates.size){
    restoreHunterCameraFade();
  }
}

function supportsCameraWallCutout(material){
  return !!material&&!Array.isArray(material)&&!material.transparent&&!material.isShaderMaterial&&
    (material.isMeshStandardMaterial||material.isMeshPhongMaterial||material.isMeshLambertMaterial||material.isMeshBasicMaterial);
}

function makeCameraCutoutMaterial(mesh){
  const source=mesh.material;
  if(!supportsCameraWallCutout(source)||!source.clone)return false;
  const material=source.clone(),previousCompile=material.onBeforeCompile,previousKey=material.customProgramCacheKey;
  const uniforms={center:{value:new THREE.Vector2()},radii:{value:new THREE.Vector2(1,1)}};
  material.transparent=true;material.depthWrite=false;
  material.onBeforeCompile=(shader,renderer)=>{
    if(previousCompile)previousCompile(shader,renderer);
    shader.uniforms.uCameraCutoutCenter=uniforms.center;
    shader.uniforms.uCameraCutoutRadii=uniforms.radii;
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uCameraCutoutCenter;\nuniform vec2 uCameraCutoutRadii;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\nfloat cameraCutoutDistance=length((gl_FragCoord.xy-uCameraCutoutCenter)/max(uCameraCutoutRadii,vec2(1.0)));\ndiffuseColor.a*=smoothstep(0.78,1.0,cameraCutoutDistance);');
  };
  material.customProgramCacheKey=()=>`${previousKey?previousKey.call(source):''}|camera-wall-cutout-v1`;
  material.userData={...material.userData,cameraWallCutoutUniforms:uniforms};
  material.needsUpdate=true;
  _cameraCutoutMesh=mesh;_cameraCutoutOriginalMaterial=source;_cameraCutoutPatchedMaterial=material;
  mesh.material=material;
  return true;
}

function isHunterCameraCutoutTarget(object){
  for(let node=object;node;node=node.parent)if(node===hunter||node===hunterVisual)return true;
  return false;
}

const _cameraCutoutCandidates=[];
function collectCameraCutoutCandidates(){
  _cameraCutoutCandidates.length=0;
  scene.traverse(object=>{
    if(!object.isMesh||isHunterCameraCutoutTarget(object)||object.userData?.cameraCutoutIgnore)return;
    const material=object.material;
    if(object===_cameraCutoutMesh||supportsCameraWallCutout(material)&&material.opacity>=0.98)_cameraCutoutCandidates.push(object);
  });
  return _cameraCutoutCandidates;
}

function updateCameraWallCutout(cameraPosition,target,blocked){
  const now=performance.now();
  updateHunterCameraFade(cameraPosition,target,blocked,now);
  if(!blocked||!renderer||!camera||!scene){clearCameraWallCutout();return;}
  if(now-_cameraCutoutLastRaycast>=90){
    _cameraCutoutLastRaycast=now;
    const direction=_cameraCutoutDirection.copy(target).sub(cameraPosition),distance=direction.length();
    if(distance>0.5){
      _cameraCutoutRaycaster.set(cameraPosition,direction.divideScalar(distance));
      _cameraCutoutRaycaster.near=0.05;_cameraCutoutRaycaster.far=distance-0.3;
      const hits=_cameraCutoutRaycaster.intersectObjects(collectCameraCutoutCandidates(),false);
      const obstruction=hits.find(hit=>{
        const object=hit.object,material=object.material;
        return object.isMesh&&!isHunterCameraCutoutTarget(object)&&!object.userData?.cameraCutoutIgnore&&
          (object===_cameraCutoutMesh||supportsCameraWallCutout(material)&&material.opacity>=0.98);
      });
      if(obstruction&&obstruction.object!==_cameraCutoutMesh){
        clearCameraWallCutout();
        makeCameraCutoutMaterial(obstruction.object);
      }else if(!obstruction)clearCameraWallCutout();
    }
  }
  if(!_cameraCutoutPatchedMaterial)return;
  camera.updateMatrixWorld();
  _cameraCutoutScreen.copy(target).project(camera);
  renderer.getDrawingBufferSize(_cameraCutoutViewport);
  const depth=Math.max(0.5,cameraPosition.distanceTo(target));
  const halfHeight=depth*Math.tan(THREE.MathUtils.degToRad(camera.fov*0.5));
  const radiusY=3*Math.min(_cameraCutoutViewport.y*0.22,Math.max(1.2,hunterVisualHeight*0.34)*_cameraCutoutViewport.y/(2*halfHeight));
  const uniforms=_cameraCutoutPatchedMaterial.userData.cameraWallCutoutUniforms;
  uniforms.center.value.set((_cameraCutoutScreen.x*0.5+0.5)*_cameraCutoutViewport.x,(_cameraCutoutScreen.y*0.5+0.5)*_cameraCutoutViewport.y);
  uniforms.radii.value.set(radiusY*0.62,radiusY);
}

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
