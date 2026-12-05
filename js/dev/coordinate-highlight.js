/* Временная визуальная инспекция: исходные материалы/геометрия не изменяются. */
(()=>{
  'use strict';
  const MAX_EDGE_VERTICES=12000;
  const MAX_EDGE_TRIANGLES=12000;

  function create(three){
    let active=null;
    const emptyRaycast=()=>{};

    function clear(){
      if(!active)return;
      const old=active;
      active=null;
      if(old.overlay.parent)old.overlay.parent.remove(old.overlay);
      old.overlay.onBeforeRender=()=>{};
      old.overlay.geometry.dispose();
      old.overlay.material.dispose();
    }

    function attached(mesh,world){
      let node=mesh;
      while(node&&node!==world)node=node.parent;
      return node===world;
    }

    function visible(mesh){
      let node=mesh;
      while(node){if(node.visible===false)return false;node=node.parent;}
      return true;
    }

    function validInstance(mesh,id){
      return !mesh.isInstancedMesh||(Number.isInteger(id)&&id>=0&&id<mesh.count);
    }

    function boxEdges(bounds){
      const size=bounds.getSize(new three.Vector3()),center=bounds.getCenter(new three.Vector3());
      const box=new three.BoxGeometry(size.x,size.y,size.z);
      try{
        box.translate(center.x,center.y,center.z);
        return new three.EdgesGeometry(box);
      }finally{box.dispose();}
    }

    function updateTransform(selection){
      const {mesh,world,overlay,instanceId,worldBounds,transform,instanceMatrix}=selection;
      world.updateWorldMatrix(true,false);
      if(worldBounds)transform.identity();
      else{
        mesh.updateWorldMatrix(true,false);
        transform.copy(mesh.matrixWorld);
        if(mesh.isInstancedMesh){
          mesh.getMatrixAt(instanceId,instanceMatrix);
          transform.multiply(instanceMatrix);
        }
      }
      // Overlay — дочерний узел Scene, поэтому исключаем повторное применение её матрицы.
      overlay.matrix.copy(world.matrixWorld).invert().multiply(transform);
      overlay.matrixWorldNeedsUpdate=true;
      overlay.updateMatrixWorld(true);
    }

    function sync(){
      if(!active)return true;
      if(!attached(active.mesh,active.world)||!validInstance(active.mesh,active.instanceId)){
        clear();
        return false;
      }
      active.overlay.visible=visible(active.mesh);
      if(active.overlay.visible)updateTransform(active);
      return true;
    }

    function select(mesh,world,options={}){
      clear();
      const instanceId=options.instanceId??null;
      if(!mesh||!mesh.isMesh||!world||!attached(mesh,world)||!validInstance(mesh,instanceId))return false;
      const original=mesh.geometry,position=original&&original.attributes&&original.attributes.position;
      if(!position||!position.count)return false;
      let geometry=null,material=null,overlay=null;
      try{
        let mode='edges',worldBounds=false;
        const wall=options.wallBounds;
        if(wall&&wall.min&&wall.max&&['x','y','z'].every(axis=>Number.isFinite(wall.min[axis])&&Number.isFinite(wall.max[axis])&&wall.min[axis]<=wall.max[axis])){
          const bounds=new three.Box3(new three.Vector3(wall.min.x,wall.min.y,wall.min.z),new three.Vector3(wall.max.x,wall.max.y,wall.max.z));
          geometry=boxEdges(bounds);
          mode='wall';worldBounds=true;
        }else{
          const triangles=(original.index?original.index.count:position.count)/3;
          const hasMorph=!!(original.morphAttributes&&original.morphAttributes.position&&original.morphAttributes.position.length);
          if(position.count>MAX_EDGE_VERTICES||triangles>MAX_EDGE_TRIANGLES||mesh.isSkinnedMesh||hasMorph){
            geometry=boxEdges(new three.Box3().setFromBufferAttribute(position));
            mode='bounds';
          }else{
            // EdgesGeometry получает приватную оболочку, а исходные buffers только читает.
            const shell=new three.BufferGeometry();
            try{
              shell.setAttribute('position',position);
              if(original.index)shell.setIndex(original.index);
              geometry=new three.EdgesGeometry(shell,15);
            }finally{shell.dispose();}
          }
        }
        material=new three.LineBasicMaterial({color:0xffd66b,transparent:true,opacity:0.9,depthTest:false,depthWrite:false,toneMapped:false});
        overlay=new three.LineSegments(geometry,material);
        overlay.name='coordinate-selection-highlight';
        overlay.userData={coordinateHighlight:true,mode};
        overlay.matrixAutoUpdate=false;
        overlay.frustumCulled=false;
        overlay.renderOrder=1000;
        overlay.layers.mask=mesh.layers.mask;
        overlay.raycast=emptyRaycast;
        active={mesh,world,overlay,instanceId,worldBounds,transform:new three.Matrix4(),instanceMatrix:new three.Matrix4()};
        world.add(overlay);
        sync();
        // Дверь/колонна могут двигаться: обновляем только матрицу, не перестраиваем edges.
        overlay.onBeforeRender=()=>{
          if(active&&active.overlay===overlay&&attached(mesh,world)&&validInstance(mesh,instanceId))updateTransform(active);
        };
        return true;
      }catch(error){
        if(active&&active.overlay===overlay)clear();
        else{
          if(overlay&&overlay.parent)overlay.parent.remove(overlay);
          if(geometry)geometry.dispose();
          if(material)material.dispose();
        }
        throw error;
      }
    }

    return {select,clear,sync};
  }

  const api={create};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window!=='undefined')window.CoordinateHighlight=api;
})();
