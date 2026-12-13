function addPreviewObjectLabel(room,object,placement){
  if(typeof document==='undefined'||!THREE.SpriteMaterial)return;
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=64;
  const context=canvas.getContext('2d');if(!context)return;
  context.clearRect(0,0,canvas.width,canvas.height);context.fillStyle='rgba(8,10,12,.86)';context.fillRect(2,2,316,60);
  context.strokeStyle='#d6c590';context.lineWidth=2;context.strokeRect(2,2,316,60);
  context.fillStyle='#f4ead0';context.font='bold 22px Arial';context.textAlign='center';context.textBaseline='middle';
  const type=String(object.type||'object').toUpperCase(),id=String(object.id||'без-id');context.fillText(type+' · '+id,160,32);
  const texture=new THREE.CanvasTexture(canvas);texture.needsUpdate=true;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
  sprite.position.set(placement.x,room.position.y+((Number(object.y)||0)+2.4)*placement.factor,placement.z);
  sprite.scale.set(4.4*placement.factor,.88*placement.factor,1);sprite.userData={editorObjectLabel:true,editorObjectId:object.id,editorObjectType:object.type};levelGroup.add(sprite);
}

function addPreviewObjectLink(sourceRoom,sourceObject,targetRoom,targetObject){
  const source=previewObjectPoint(sourceRoom,sourceObject),target=previewObjectPoint(targetRoom,targetObject);
  const geometry=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(source.x,source.y,source.z),new THREE.Vector3(target.x,target.y,target.z)]);
  const material=new THREE.LineBasicMaterial({color:sourceObject.type==='lever'?0x62e58a:0xe0ad59,transparent:true,opacity:.9,depthTest:false});
  const line=new THREE.Line(geometry,material);line.userData={editorObjectLink:true,sourceObjectId:sourceObject.id,targetObjectId:targetObject.id};levelGroup.add(line);
  const endpoint=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0x60a5fa,depthTest:false}));
  endpoint.position.set(target.x,target.y,target.z);endpoint.userData={editorObjectLinkEndpoint:true,targetObjectId:targetObject.id};levelGroup.add(endpoint);
}

function addPreviewObjectVisual(room,object){
  if(object.enabled===false||object.type==='stair'||(object.type==='lift'&&object.variant==='canonical'))return;
  const placement=previewObjectPlacement(room,object),visual=previewObjectVisualTyped(object),factor=placement.factor;
  addPreviewObjectLabel(room,object,placement);
  const amount=Math.max(1,visual.amount),material=new THREE.MeshStandardMaterial({color:visual.color,roughness:.82,metalness:object.type==='lever'?.35:.02});
  for(let index=0;index<amount;index++){
    const spread=amount>1?(index-(amount-1)/2)*.8*factor:0;let geometry;
    if(visual.kind==='sphere')geometry=new THREE.SphereGeometry(Math.max(.12,visual.width*factor/2),10,8);
    else if(visual.kind==='cylinder')geometry=new THREE.CylinderGeometry(Math.max(.08,visual.width*factor/2),Math.max(.08,visual.depth*factor/2),Math.max(.1,visual.height*factor),10);
    else if(visual.kind==='puddle')geometry=new THREE.PlaneGeometry(visual.width*factor,visual.depth*factor);
    else if(visual.kind==='marker')geometry=new THREE.OctahedronGeometry(Math.max(.12,visual.width*factor),0);
    else geometry=new THREE.BoxGeometry(visual.width*factor,Math.max(.1,visual.height*factor),visual.depth*factor);
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(placement.x+spread,room.position.y+((Number(object.y)||0)+visual.yOffset)*factor,placement.z);
    if(visual.kind==='puddle')mesh.rotation.x=-Math.PI/2;else mesh.rotation.y=(Number(object.rotation)||0)*Math.PI/180;
    mesh.userData={editorObjectId:object.id,editorObjectType:object.type};levelGroup.add(mesh);
  }
}

function init3DPreview() {
  const container = $('canvas3d-container');
  const canvas = $('canvas3d');
  
  if (renderer) return; // Уже инициализировано

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a0a);

  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 40, 60);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);

  // Свет
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(20, 50, 20);
  scene.add(dirLight);

  buildLevelFromJSON(generateThreeJSData());
  addPlayerControls3D(canvas);
  
  is3DAnimating = true;
  animate3D();
}

function buildLevelFromJSON(levelData) {
  if (levelGroup) scene.remove(levelGroup);
  levelGroup = new THREE.Group();
  
  const roomColors = {
    start: 0x4ade80, room: 0x376376, lantern: 0xe8c77f,
    lift: 0x8ec3d5, rope: 0xeacb86, boss: 0xf87171,
    secret: 0x997348, shortcut: 0x60a5fa, dead: 0x555555
  };
  const objectIndex=new Map();
  levelData.rooms.forEach(room=>(room.objects||[]).forEach(object=>{if(object.id)objectIndex.set(object.id,{room,object});}));

  levelData.rooms.forEach(room => {
    // Для карт с grid показываем настоящую клеточную геометрию.
    if(Array.isArray(room.grid)&&room.grid.length===9){
      const cell=room.size.w/9,wallMat=new THREE.MeshStandardMaterial({color:roomColors[room.type]||0x888888});
      for(let z=0;z<9;z++)for(let x=0;x<9;x++)if(room.grid[z][x]===0){
        const cx=room.position.x-room.size.w/2+(x+.5)*cell,cz=room.position.z-room.size.d/2+(z+.5)*cell;
        const floorCell=new THREE.Mesh(new THREE.PlaneGeometry(cell,cell),new THREE.MeshStandardMaterial({color:0x1a1a1a,side:THREE.DoubleSide}));floorCell.rotation.x=-Math.PI/2;floorCell.position.set(cx,room.position.y,cz);levelGroup.add(floorCell);
        [[-1,0,'west'],[1,0,'east'],[0,-1,'north'],[0,1,'south']].forEach(([dx,dz,side])=>{
          const nx=x+dx,nz=z+dz;if(nx>=0&&nx<9&&nz>=0&&nz<9&&room.grid[nz][nx]===0)return;
          const cells=Array.isArray(room.doorCells?.[side])?room.doorCells[side]:null;
          if(cells?cells.includes((side==='north'||side==='south')?x:z):((side==='north'||side==='south')&&x===4&&room.doors?.[side])||((side==='east'||side==='west')&&z===4&&room.doors?.[side]))return;
          const wall=new THREE.Mesh(new THREE.BoxGeometry(dx?0.16:cell,room.size.h/2,dz?0.16:cell),wallMat);wall.position.set(cx+dx*cell/2,room.position.y+room.size.h/4,cz+dz*cell/2);levelGroup.add(wall);
        });
      }
    }else{
    // Стены комнаты (полупрозрачные)
    const geometry = new THREE.BoxGeometry(room.size.w, room.size.h, room.size.d);
    const material = new THREE.MeshStandardMaterial({
      color: roomColors[room.type] || 0x888888,
      transparent: true, opacity: 0.4, side: THREE.BackSide
    });
    const roomMesh = new THREE.Mesh(geometry, material);
    roomMesh.position.set(room.position.x, room.position.y + room.size.h / 2, room.position.z);
    levelGroup.add(roomMesh);

    // Пол
    const floorGeo = new THREE.PlaneGeometry(room.size.w, room.size.d);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, side: THREE.DoubleSide });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(room.position.x, room.position.y, room.position.z);
    levelGroup.add(floor);
    }

    // Фонарь
    if (room.hasLantern) {
      const light = new THREE.PointLight(0xffd700, 1.5, 25);
      light.position.set(room.position.x, room.position.y + 5, room.position.z);
      levelGroup.add(light);
      const lanternGeo = new THREE.SphereGeometry(0.5, 16, 16);
      const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
      const lantern = new THREE.Mesh(lanternGeo, lanternMat);
      lantern.position.copy(light.position);
      levelGroup.add(lantern);
    }

    // Вертикальные объекты канонической карты. Координаты редактора
    // хранятся в игровых единицах, поэтому для компактного preview
    // масштабируются вместе с комнатой 54 -> 12.
    (room.objects || []).filter(object => object.enabled !== false && (object.type === 'stair' || (object.type === 'lift' && object.variant === 'canonical'))).forEach(object => {
      const placement = previewObjectPlacement(room, object), factor = placement.factor;
      const {x: ox, z: oz, lower, upper} = placement;
      addPreviewObjectLabel(room,object,placement);
      if (object.type === 'stair') {
        const count = Math.ceil((object.run || 28) / 3), material = new THREE.MeshStandardMaterial({ color: 0x77727b });
        for (let i = 0; i < count; i++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry((object.width || 4.8) * factor, 0.18, Math.max(0.25, (object.run || 28) * factor / count - 0.05)), material);
          step.position.set(ox, lower + (i + 1) * (upper - lower) / count, oz + (i + 0.5) * (object.run || 28) * factor / count);
          levelGroup.add(step);
        }
      } else {
        const platformMaterial = new THREE.MeshStandardMaterial({ color: 0x8ec3d5, metalness: 0.5 });
        [lower, upper].forEach(y => { const platform = new THREE.Mesh(new THREE.BoxGeometry((object.width || 4.8) * factor, 0.18, (object.width || 4.8) * factor), platformMaterial); platform.position.set(ox, y + 0.25, oz); levelGroup.add(platform); });
        const liftGuide = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, Math.max(0.2, upper - lower), 8), platformMaterial); liftGuide.position.set(ox, (lower + upper) / 2, oz); levelGroup.add(liftGuide);
      }
    });

    // Все остальные объекты редактора получают простую, но различимую preview-геометрию.
    (room.objects || []).forEach(object => addPreviewObjectVisual(room, object));
    (room.objects || []).forEach(object=>{
      if(object.enabled===false)return;
      const targetIds=[object.targetObjectId,...(Array.isArray(object.targetObjectIds)?object.targetObjectIds:[])].map(targetId=>String(targetId||'').trim()).filter((targetId,index,all)=>!!targetId&&all.indexOf(targetId)===index);
      targetIds.forEach(targetId=>{
        const target=objectIndex.get(targetId);if(!target||target.object.enabled===false)return;
        addPreviewObjectLink(room,object,target.room,target.object);
      });
    });

    // Двери / Связи
    room.connections.forEach(conn => {
      const target = levelData.rooms.find(r => r.id === conn.target);
      if (!target) return;

      const connectionPoint = previewConnectionPoint(room, target);
      const {x: midX, y: midY, z: midZ} = connectionPoint;

      let doorColor = 0x8b4513; // Коричневый
      if (conn.type === 'shortcut') doorColor = 0x60a5fa; // Синий
      if (room.type === 'boss' || target.type === 'boss') doorColor = 0xdc2626; // Красный

      const doorGeo = new THREE.BoxGeometry(3, 5, 0.3);
      const doorMat = new THREE.MeshStandardMaterial({ color: doorColor });
      const door = new THREE.Mesh(doorGeo, doorMat);
      door.position.set(midX, midY, midZ);
      door.lookAt(target.position.x, midY, target.position.z);
      levelGroup.add(door);
    });
  });

  scene.add(levelGroup);
  
  // Центрируем камеру на уровне
  if (levelData.rooms.length > 0) {
    const midRoom = levelData.rooms[Math.floor(levelData.rooms.length / 2)];
    camera.position.set(midRoom.position.x, midRoom.position.y + 30, midRoom.position.z + 40);
    camera.lookAt(midRoom.position.x, midRoom.position.y, midRoom.position.z);
  }
}

function addPlayerControls3D(canvas) {
  const keys = {};
  document.addEventListener('keydown', (e) => keys[e.key.toLowerCase()] = true);
  document.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);

  let mouseX = 0, mouseY = 0;
  let isMouseDown = false;

  canvas.addEventListener('mousedown', () => isMouseDown = true);
  canvas.addEventListener('mouseup', () => isMouseDown = false);
  canvas.addEventListener('mouseleave', () => isMouseDown = false);
  canvas.addEventListener('mousemove', (e) => {
    if (isMouseDown) {
      mouseX += e.movementX * 0.005;
      mouseY += e.movementY * 0.005;
      mouseY = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, mouseY));
    }
  });

  // Сохраняем функцию обновления в глобальной области для animate3D
  window.updateCamera3D = function() {
    if (!is3DAnimating) return;
    const speed = 0.5;
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    direction.y = 0;
    direction.normalize();

    const right = new THREE.Vector3();
    right.crossVectors(direction, camera.up).normalize();

    if (keys['w'] || keys['arrowup']) camera.position.addScaledVector(direction, speed);
    if (keys['s'] || keys['arrowdown']) camera.position.addScaledVector(direction, -speed);
    if (keys['a'] || keys['arrowleft']) camera.position.addScaledVector(right, -speed);
    if (keys['d'] || keys['arrowright']) camera.position.addScaledVector(right, speed);
    if (keys['q']) camera.position.y -= speed;
    if (keys['e']) camera.position.y += speed;

    camera.rotation.order = 'YXZ';
    camera.rotation.y = -mouseX;
    camera.rotation.x = -mouseY;
  };
}

function animate3D() {
  if (!is3DAnimating) return;
  requestAnimationFrame(animate3D);
  if (window.updateCamera3D) window.updateCamera3D();
  renderer.render(scene, camera);
}

// 4. ПРОМПТ ДЛЯ MANUS
