let darkSpiderModelBundle = null;
let darkSpiderModelLoadStarted = false;

function fitVisualModel(source, targetHeight, maxFootprint, cloneSkinned=false, cloneMaterials=false, skinnedBounds=false){
  if(!source) return null;
  const clone = cloneSkinned && THREE.SkeletonUtils && THREE.SkeletonUtils.clone
    ? THREE.SkeletonUtils.clone(source)
    : source.clone(true);
  clone.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  if(skinnedBounds){
    const vertex = new THREE.Vector3();
    clone.traverse(node=>{
      if(!node.isMesh || !node.geometry) return;
      if(node.isSkinnedMesh && typeof node.boneTransform === 'function'){
        const positions = node.geometry.attributes.position;
        for(let i=0;i<positions.count;i++){
          vertex.fromBufferAttribute(positions,i);
          node.boneTransform(i,vertex);
          vertex.applyMatrix4(node.matrixWorld);
          bounds.expandByPoint(vertex);
        }
      }else bounds.expandByObject(node);
    });
  }else bounds.setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bounds.getSize(size);
  bounds.getCenter(center);
  const byHeight = targetHeight / Math.max(size.y, 0.001);
  const byFootprint = maxFootprint > 0
    ? maxFootprint / Math.max(size.x, size.z, 0.001)
    : Infinity;
  const scale = Math.min(byHeight, byFootprint);
  clone.scale.setScalar(scale);
  clone.position.set(-center.x*scale, -bounds.min.y*scale, -center.z*scale);
  if(cloneMaterials) clone.traverse(node=>{
    if(node.isMesh && node.material){
      node.material = Array.isArray(node.material) ? node.material.map(material=>material.clone()) : node.material.clone();
    }
  });
  clone.traverse(node=>{
    if(node.isMesh){ node.castShadow = true; node.receiveShadow = true; }
  });
  clone.userData.visualHeight = size.y*scale;
  clone.updateMatrixWorld(true);
  return clone;
}

