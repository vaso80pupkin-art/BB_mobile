/* Явно включаемая инспекция мира. Не пишет в player, SaveSystem или localStorage. */
(()=>{
  'use strict';
  const REFRESH_MS=150;
  const EPSILON=0.025;
  const state={enabled:false,timer:null,gesture:null,generation:null,worldScene:null,location:null,selection:null};
  let panel,positionOutput,contextOutput,hint,selectionOutput,details,reportField,copyStatus,copyAllStatus;
  let raycaster=null;
  let highlight=null;
  const eventOptions={capture:true,passive:false};
  const compatibilityEvents=['mousedown','mouseup','click','dblclick','contextmenu','touchstart','touchmove','touchend','touchcancel'];

  const number=value=>Number.isFinite(value)?value.toFixed(4):'—';
  const vector=value=>`X ${number(value.x)}   Y ${number(value.y)}   Z ${number(value.z)}`;
  const vectorData=value=>({x:value.x,y:value.y,z:value.z});
  const tutorialActive=()=>!!(window.Tutorial&&Tutorial.getState().active);
  const onCanvas=target=>!!(renderer&&renderer.domElement&&target===renderer.domElement);
  const inputReady=()=>state.enabled&&gameMode===GameMode.PLAYING&&!player.isDead&&!stairFallAnimation&&!desktopUiIsOpen()&&!tutorialActive();
  const stop=event=>{if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();};

  function ensureUi(){
    if(panel)return;
    panel=document.createElement('section');
    panel.id='coordinateDebugPanel';
    panel.className='coordinate-debug-panel';
    panel.setAttribute('aria-label','Режим координат и параметры выбранного объекта');
    panel.hidden=true;
    panel.innerHTML=`
      <div class="coordinate-debug-heading-row">
        <div class="coordinate-debug-heading">РЕЖИМ КООРДИНАТ</div>
        <button type="button" class="coordinate-debug-copy-all" title="Скопировать координаты охотника и выбранной цели" aria-label="Скопировать координаты охотника и выбранной цели">⧉</button>
        <span class="coordinate-debug-copy-all-status" role="status"></span>
      </div>
      <output class="coordinate-debug-position"></output>
      <div class="coordinate-debug-context"></div>
      <div class="coordinate-debug-hint"></div>
      <output class="coordinate-debug-selection" hidden></output>
      <details class="coordinate-debug-details">
        <summary>Параметры выбранного объекта</summary>
        <textarea class="coordinate-debug-report" readonly spellcheck="false" aria-label="Точные параметры объекта; можно выделить и скопировать"></textarea>
        <button type="button" class="coordinate-debug-copy">Скопировать параметры</button>
        <span class="coordinate-debug-copy-status" role="status"></span>
      </details>`;
    positionOutput=panel.querySelector('output');
    contextOutput=panel.querySelector('.coordinate-debug-context');
    hint=panel.querySelector('.coordinate-debug-hint');
    selectionOutput=panel.querySelector('.coordinate-debug-selection');
    details=panel.querySelector('details');
    reportField=panel.querySelector('textarea');
    copyStatus=panel.querySelector('.coordinate-debug-copy-status');
    copyAllStatus=panel.querySelector('.coordinate-debug-copy-all-status');
    panel.querySelector('.coordinate-debug-copy').addEventListener('click',copyReport);
    panel.querySelector('.coordinate-debug-copy-all').addEventListener('click',copyAllCoordinates);
    // Свайп/выделение текста в панели не передаются старому обработчику камеры.
    ['pointerdown','pointermove','pointerup','pointercancel','mousedown','mouseup','mousemove','touchstart','touchmove','touchend','click','dblclick'].forEach(type=>{
      panel.addEventListener(type,event=>{
        if(event.target.closest('details,.coordinate-debug-heading-row'))event.stopPropagation();
      });
    });
    document.body.appendChild(panel);
    clearSelection();
  }

  function clearSelection(){
    state.selection=null;
    if(highlight)highlight.clear();
    if(!details)return;
    details.open=false;
    details.hidden=true;
    selectionOutput.hidden=true;
    selectionOutput.textContent='';
    reportField.value='';
    copyStatus.textContent='';
    copyAllStatus.textContent='';
  }

  function syncWorld(){
    if(state.generation===worldLoadGeneration&&state.worldScene===scene&&state.location===currentLocation)return;
    state.generation=worldLoadGeneration;
    state.worldScene=scene;
    state.location=currentLocation;
    state.gesture=null;
    clearSelection();
  }

  function refresh(){
    if(!state.enabled)return;
    syncWorld();
    if(highlight&&!highlight.sync())clearSelection();
    panel.hidden=!(hunter&&scene&&(gameMode===GameMode.PLAYING||gameMode===GameMode.PAUSED)&&!player.isDead);
    if(panel.hidden){state.gesture=null;clearSelection();return;}
    positionOutput.textContent=vector(hunter.position);
    contextOutput.textContent=`Этап ${currentLocation+1} · Этаж ${currentFloorIndex+1} · Мировые координаты`;
    hint.textContent=tutorialActive()
      ?'Выбор ожидает завершения активного шага обучения.'
      :'Клик / короткое касание — выбрать. Перетаскивание — обзор.';
  }

  function visible(node){
    let parent=node;
    while(parent){if(parent.visible===false)return false;parent=parent.parent;}
    return true;
  }

  function pickableMaterial(material){
    return !!material&&material.visible!==false&&(!material.transparent||material.opacity>0.01);
  }

  function collectMeshes(){
    const meshes=new Set(),visited=new Set();
    // Только зарегистрированные объекты мира: без охотника, дождя, частиц и HUD.
    [...wallMeshes,...floorMeshes,...envObjects,...chests,...lanterns].forEach(entry=>{
      const root=entry&&(entry.mesh||entry);
      if(!root||!root.isObject3D||!visible(root))return;
      let parent=root;
      while(parent&&parent!==scene)parent=parent.parent;
      if(parent!==scene)return;
      root.traverse(node=>{
        if(visited.has(node))return;
        visited.add(node);
        if(!node.isMesh||!node.geometry||!node.geometry.attributes.position||!visible(node))return;
        const materials=Array.isArray(node.material)?node.material:[node.material];
        if(materials.some(pickableMaterial))meshes.add(node);
      });
    });
    return [...meshes];
  }

  function intersectWorld(){
    const geometries=new Map(),originalByProxy=new Map();
    try{
      const proxies=collectMeshes().map(source=>{
        let geometry=geometries.get(source.geometry);
        if(!geometry){
          const original=source.geometry;
          geometry=new THREE.BufferGeometry();
          geometries.set(original,geometry);
          // Числовые buffers читаются совместно, но ленивые bounds принадлежат только proxy.
          Object.entries(original.attributes).forEach(([name,attribute])=>geometry.setAttribute(name,attribute));
          if(original.index)geometry.setIndex(original.index);
          geometry.groups=original.groups.map(group=>({...group}));
          geometry.drawRange={...original.drawRange};
          geometry.morphAttributes=original.morphAttributes;
          geometry.morphTargetsRelative=original.morphTargetsRelative;
          geometry.boundingBox=original.boundingBox?original.boundingBox.clone():null;
          geometry.boundingSphere=original.boundingSphere?original.boundingSphere.clone():null;
        }
        const proxy=source.isInstancedMesh
          ?new THREE.InstancedMesh(geometry,source.material,0)
          :new THREE.Mesh(geometry,source.material);
        proxy.matrixAutoUpdate=false;
        proxy.matrixWorld.copy(source.matrixWorld);
        proxy.layers.mask=source.layers.mask;
        if(source.isInstancedMesh){
          proxy.count=source.count;
          proxy.instanceMatrix=source.instanceMatrix;
        }
        if(source.morphTargetInfluences)proxy.morphTargetInfluences=source.morphTargetInfluences.slice();
        if(source.isSkinnedMesh&&typeof source.boneTransform==='function'){
          proxy.isSkinnedMesh=true;
          proxy.boneTransform=(index,target)=>source.boneTransform(index,target);
        }
        originalByProxy.set(proxy,source);
        return proxy;
      });
      return raycaster.intersectObjects(proxies,false).map(hit=>({...hit,object:originalByProxy.get(hit.object)})).find(hit=>{
        const materials=Array.isArray(hit.object.material)?hit.object.material:[hit.object.material];
        return pickableMaterial(materials[hit.face?hit.face.materialIndex:0]||materials[0]);
      });
    }finally{
      // Оболочки никогда не добавлялись в сцену/GPU; исходные ресурсы не dispose.
      geometries.forEach(geometry=>geometry.dispose());
    }
  }

  function pointInBox(point,box){
    return ['X','Y','Z'].every(axis=>{
      const min=box['min'+axis],max=box['max'+axis];
      return Number.isFinite(min)&&Number.isFinite(max)&&min<=max&&point[axis.toLowerCase()]>=min-EPSILON&&point[axis.toLowerCase()]<=max+EPSILON;
    });
  }

  function boxData(box){
    return {
      min:{x:box.minX,y:box.minY,z:box.minZ},
      max:{x:box.maxX,y:box.maxY,z:box.maxZ},
      center:{x:(box.minX+box.maxX)/2,y:(box.minY+box.maxY)/2,z:(box.minZ+box.maxZ)/2},
      size:{x:box.maxX-box.minX,y:box.maxY-box.minY,z:box.maxZ-box.minZ},
      floorY:Number.isFinite(box.floorY)?box.floorY:null,
      stairLandingFence:!!box.stairLandingFence,
      isBridge:!!box.isBridge
    };
  }

  function wallParts(hit){
    const data=hit.object.userData||{};
    if(Array.isArray(data.colliders)){
      // У Stage 2 каждый chunk содержит colliders всей группы: faceIndex / 12 ненадёжен.
      // Ищем по точке попадания и честно показываем несколько кандидатов на стыке.
      return data.colliders.flatMap((box,index)=>pointInBox(hit.point,box)?[{index,...boxData(box)}]:[]);
    }
    return pointInBox(hit.point,data)?[{index:null,...boxData(data)}]:[];
  }

  function floorRegions(hit){
    const data=hit.object.userData||{};
    const regions=Array.isArray(data.surfaceRegions)?data.surfaceRegions:(data.bounds?[data.bounds]:[]);
    return regions.flatMap((bounds,index)=>{
      const {minX,maxX,minZ,maxZ}=bounds;
      if(![minX,maxX,minZ,maxZ].every(Number.isFinite)||minX>maxX||minZ>maxZ)return [];
      if(hit.point.x<minX-EPSILON||hit.point.x>maxX+EPSILON||hit.point.z<minZ-EPSILON||hit.point.z>maxZ+EPSILON)return [];
      return [{index,minX,maxX,minZ,maxZ,surfaceY:Number.isFinite(data.surfaceY)?data.surfaceY:null}];
    });
  }

  function transformData(mesh,instanceId){
    const matrix=mesh.matrixWorld.clone();
    if(instanceId!==null){
      const instance=new THREE.Matrix4();
      mesh.getMatrixAt(instanceId,instance);
      matrix.multiply(instance);
    }
    const position=new THREE.Vector3(),quaternion=new THREE.Quaternion(),scale=new THREE.Vector3();
    matrix.decompose(position,quaternion,scale);
    const rotation=new THREE.Euler().setFromQuaternion(quaternion,'XYZ');
    // Локальный Box3 вычисляется отдельно: не мутируем общий geometry.boundingBox.
    const bounds=new THREE.Box3().setFromBufferAttribute(mesh.geometry.attributes.position).applyMatrix4(matrix);
    return {
      worldPosition:vectorData(position),
      worldRotationDegrees:{x:THREE.MathUtils.radToDeg(rotation.x),y:THREE.MathUtils.radToDeg(rotation.y),z:THREE.MathUtils.radToDeg(rotation.z),order:'XYZ'},
      worldScale:vectorData(scale),
      worldMatrix:matrix.toArray(),
      worldAabb:{min:vectorData(bounds.min),max:vectorData(bounds.max),size:vectorData(bounds.getSize(new THREE.Vector3()))}
    };
  }

  function objectPath(mesh){
    const path=[];
    let node=mesh;
    while(node&&node!==scene){
      path.unshift(node.name||`${node.type} #${node.id}`);
      if(node.userData&&node.userData.generatedAsset)path.unshift(node.userData.generatedAsset);
      node=node.parent;
    }
    return path.join(' / ');
  }

  function inspect(hit){
    const mesh=hit.object,geometry=mesh.geometry;
    const instanceId=Number.isInteger(hit.instanceId)?hit.instanceId:null;
    const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    const faceMaterialIndex=hit.face&&Number.isInteger(hit.face.materialIndex)?hit.face.materialIndex:0;
    const material=materials[faceMaterialIndex]||materials[0];
    const walls=wallParts(hit),regions=floorRegions(hit);
    const scope=instanceId!==null?'Один экземпляр InstancedMesh':walls.length===1?'Участок стены по привязанному коллайдеру':walls.length>1?'Стык: несколько коллайдеров-кандидатов':regions.length?'Участок поверхности и его общий mesh':'Выбранный mesh целиком (не обязательно отдельная стена)';
    return {
      note:'Read-only снимок. JSON хранит полные числа; X/Y/Z в HUD округлены до 4 знаков. ID действителен только в текущей сцене.',
      locationIndex:currentLocation,stage:currentLocation+1,playerFloorIndex:currentFloorIndex,worldGeneration:worldLoadGeneration,
      playerPosition:vectorData(hunter.position),
      hit:{point:vectorData(hit.point),distance:hit.distance,faceIndex:hit.faceIndex,instanceId},
      scope,
      object:{name:mesh.name||null,path:objectPath(mesh),type:mesh.type,id:mesh.id,instanceId,...transformData(mesh,instanceId)},
      geometry:{type:geometry.type,vertices:geometry.attributes.position.count,triangles:(geometry.index?geometry.index.count:geometry.attributes.position.count)/3,parameters:geometry.parameters||null},
      material:material?{name:material.name||null,type:material.type,color:material.color?'#'+material.color.getHexString():null,roughness:material.roughness,metalness:material.metalness,opacity:material.opacity}:null,
      wallColliderCandidates:walls,
      surfaceRegionCandidates:regions,
      boundsNote:mesh.isSkinnedMesh?'AABB исходной геометрии без текущей деформации скелета.':'AABB — мировой axis-aligned bounding box выбранного mesh/instance; не размеры отдельной стены внутри batch.',
      scopeNote:walls.length>1?'Кликните ближе к середине стены, не на стыке. Все кандидаты перечислены, произвольный кандидат не выбран.':mesh.userData.isRoomBatch&&!walls.length?'Для этой точки связанный коллайдер не найден; transform/AABB относятся ко всему batch.':regions.length?'Границы surfaceRegion описывают визуальный участок, а не физический коллайдер.':null
    };
  }

  function pick(clientX,clientY){
    if(!inputReady()||!camera||!renderer)return;
    syncWorld();
    const rect=renderer.domElement.getBoundingClientRect();
    if(!rect.width||!rect.height||clientX<rect.left||clientX>rect.right||clientY<rect.top||clientY>rect.bottom)return;
    if(!raycaster)raycaster=new THREE.Raycaster();
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    raycaster.near=camera.near;
    raycaster.far=camera.far;
    raycaster.setFromCamera(new THREE.Vector2((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1),camera);
    try{
      const hit=intersectWorld();
      if(!hit){
        clearSelection();
        hint.textContent='В этой точке видимый объект мира не найден.';
        return;
      }
      state.selection=inspect(hit);
      const selected=state.selection,wall=selected.wallColliderCandidates.length===1?selected.wallColliderCandidates[0]:null;
      const lines=[`Точка клика: ${vector(selected.hit.point)}`];
      if(wall){
        lines.push(`Стена · центр: ${vector(wall.center)}`,`Размер стены: ${vector(wall.size)}`);
      }else{
        lines.push(selected.scope,`Позиция mesh / instance: ${vector(selected.object.worldPosition)}`);
      }
      selectionOutput.textContent=lines.join('\n');
      selectionOutput.hidden=false;
      reportField.value=JSON.stringify(state.selection,null,2);
      if(!highlight)highlight=CoordinateHighlight.create(THREE);
      highlight.select(hit.object,scene,{instanceId:selected.hit.instanceId,wallBounds:wall?{min:wall.min,max:wall.max}:null});
      copyStatus.textContent='';
      details.hidden=false;
      details.open=false;
      reportField.scrollTop=0;
    }catch(error){
      clearSelection();
      hint.textContent='Не удалось прочитать параметры этого объекта.';
      console.warn('[BB] Инспекция координат:',error);
    }
  }

  async function copyText(text,statusNode){
    try{
      if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      if(state.enabled)statusNode.textContent='Скопировано';
    }catch(error){
      if(!state.enabled)return;
      reportField.value=text;
      reportField.focus();reportField.select();reportField.setSelectionRange(0,text.length);
      statusNode.textContent='Скопируйте выделенный текст вручную.';
    }
  }

  async function copyReport(){
    if(!state.selection)return;
    await copyText(reportField.value,copyStatus);
  }

  async function copyAllCoordinates(){
    if(!hunter||!positionOutput)return;
    const lines=[`Охотник: ${positionOutput.textContent}`];
    if(state.selection){
      lines.push(`Этап ${currentLocation+1} · Этаж ${currentFloorIndex+1} · Мировые координаты`,'','Выбранная цель:',selectionOutput.textContent,'','Подробные параметры выбранной цели:',reportField.value);
    }
    await copyText(lines.join('\n'),copyAllStatus);
  }

  function pointerDown(event){
    if(!inputReady()||!onCanvas(event.target))return;
    stop(event);
    if(panel.contains(document.activeElement))document.activeElement.blur();
    if(event.button!==0||state.gesture)return;
    syncWorld();
    state.gesture={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,dragged:false,time:Date.now(),generation:worldLoadGeneration};
  }

  function pointerMove(event){
    const gesture=state.gesture;
    if(!gesture||gesture.id!==event.pointerId)return;
    stop(event);
    if(!inputReady()||gesture.generation!==worldLoadGeneration){state.gesture=null;return;}
    if(Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>7)gesture.dragged=true;
    if(!gesture.dragged)return;
    const dx=event.clientX-gesture.lastX,dy=event.clientY-gesture.lastY;
    // Те же коэффициенты и настройки, что у штатного незахваченного camera swipe.
    cameraAngle-=dx*0.005*camSensitivity*horizontalCamSensitivity;
    cameraHeight=Math.max(0.75,Math.min(16,cameraHeight+(invertY?dy:-dy)*0.015*camSensitivity*verticalCamSensitivity));
    gesture.lastX=event.clientX;gesture.lastY=event.clientY;
  }

  function pointerEnd(event){
    const gesture=state.gesture;
    if(!gesture||gesture.id!==event.pointerId)return;
    state.gesture=null;
    stop(event);
    if(event.type==='pointercancel'||!inputReady()||gesture.generation!==worldLoadGeneration)return;
    if(!gesture.dragged&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<=7&&Date.now()-gesture.time<650&&onCanvas(event.target))pick(event.clientX,event.clientY);
  }

  function blockCompatibility(event){
    if(inputReady()&&onCanvas(event.target))stop(event);
  }
  function cancelGesture(){state.gesture=null;}
  function visibilityChanged(){if(document.hidden)cancelGesture();}

  function listen(enabled){
    const method=enabled?'addEventListener':'removeEventListener';
    // Window capture выполняется раньше document capture PointerLock/атаки/двойного тапа.
    window[method]('pointerdown',pointerDown,eventOptions);
    window[method]('pointermove',pointerMove,eventOptions);
    window[method]('pointerup',pointerEnd,eventOptions);
    window[method]('pointercancel',pointerEnd,eventOptions);
    compatibilityEvents.forEach(type=>window[method](type,blockCompatibility,eventOptions));
    window[method]('blur',cancelGesture);
    document[method]('visibilitychange',visibilityChanged);
  }

  function setEnabled(enabled){
    const next=!!enabled;
    if(next===state.enabled)return;
    state.enabled=next;
    cancelGesture();
    if(next){
      ensureUi();
      releaseDesktopPointerLock();
      listen(true);
      refresh();
      state.timer=setInterval(refresh,REFRESH_MS);
    }else{
      listen(false);
      clearInterval(state.timer);state.timer=null;
      clearSelection();panel.hidden=true;
      raycaster=null;
      highlight=null;
      state.worldScene=null;state.generation=null;state.location=null;
    }
  }

  window.CoordinateDebug={isEnabled:()=>state.enabled,setEnabled};
})();
