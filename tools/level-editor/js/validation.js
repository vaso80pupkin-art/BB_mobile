function validateMap() {
  const errors = [];
  const warnings = [];
  const allRooms = [];
  const allEdges = [];

  state.floors.forEach(f => {
    f.rooms.forEach(r => allRooms.push({ ...r, floorName: f.title }));
    f.edges.forEach(e => allEdges.push(e));
  });
  state.wings.forEach(w => {
    w.rooms.forEach(r => allRooms.push({ ...r, floorName: w.title }));
    w.edges.forEach(e => allEdges.push(e));
  });

  // Проверка 1: Изолированные комнаты (кроме стартовой)
  allRooms.forEach(room => {
    if (room.kind === 'start') return;
    const hasConnection = allEdges.some(e => e[0] === room.id || e[1] === room.id);
    if (!hasConnection) {
      errors.push(`❌ Комната "${room.name}" (${room.floorName}) не имеет ни одной связи!`);
    }
  });

  // Проверка 2: "Висячие" связи (ссылаются на несуществующую комнату)
  const roomIds = new Set(allRooms.map(r => r.id));
  allEdges.forEach(e => {
    if (!roomIds.has(e[0])) errors.push(`❌ Связь ссылается на несуществующую комнату: ${e[0]}`);
    if (!roomIds.has(e[1])) errors.push(`❌ Связь ссылается на несуществующую комнату: ${e[1]}`);
  });

  // Проверка 3: Секреты без пути
  allRooms.forEach(room => {
    if (room.kind === 'secret' || room.kind === 'secret-dead') {
      const hasConnection = allEdges.some(e => e[0] === room.id || e[1] === room.id);
      if (!hasConnection) warnings.push(`⚠️ Секретная комната "${room.name}" полностью оторвана от карты.`);
    }
  });

  // Проверка 4: объекты level design не должны иметь нечисловые трансформации.
  allRooms.forEach(room=>{
    if(room.grid!==undefined&&(!Array.isArray(room.grid)||room.grid.length!==9||room.grid.some(row=>!Array.isArray(row)||row.length!==9||row.some(cell=>cell!==0&&cell!==1))))errors.push(`❌ Геометрия комнаты "${room.name}" должна быть сеткой 9×9 из пола и стен.`);
    if(room.doors!==undefined&&(!room.doors||['north','east','south','west'].some(side=>room.doors[side]!==undefined&&typeof room.doors[side]!=='boolean')))errors.push(`❌ У комнаты "${room.name}" неверно описаны дверные проёмы.`);
    if(room.doorCells!==undefined&&(!room.doorCells||['north','east','south','west'].some(side=>room.doorCells[side]!==undefined&&(!Array.isArray(room.doorCells[side])||room.doorCells[side].some(index=>!Number.isInteger(index)||index<0||index>8)))))errors.push(`❌ У комнаты "${room.name}" неверно указаны клетки дверных проёмов.`);
    if(room.doorCells&&Array.isArray(room.grid)){
      const boundary={north:0,south:8,west:0,east:8};
      ['north','east','south','west'].forEach(side=>(room.doorCells[side]||[]).forEach(index=>{
        const x=side==='north'||side==='south'?index:boundary[side],z=side==='west'||side==='east'?index:boundary[side];
        if(room.grid[z]?.[x]!==0)errors.push(`❌ Проём ${side}, клетка ${index} в комнате "${room.name}" не является полом.`);
      }));
    }
    (room.objects||[]).forEach((object,index)=>{
      if(!object||typeof object.type!=='string'||!object.type)errors.push(`❌ Объект №${index+1} в комнате "${room.name}" не имеет типа.`);
      ['x','y','z','rotation'].forEach(key=>{if(object&&object[key]!==undefined&&!Number.isFinite(Number(object[key])))errors.push(`❌ Объект "${object?.name||object?.type||index}" в комнате "${room.name}" имеет неверную координату ${key}.`);});
      ['x','y','z'].forEach(key=>{if(object?.scale?.[key]!==undefined&&(!Number.isFinite(Number(object.scale[key]))||Number(object.scale[key])<=0))errors.push(`❌ Масштаб объекта "${object?.name||object?.type||index}" по оси ${key} должен быть больше нуля.`);});
    });
  });

  // Проверка 5: у соседних комнат с точными проёмами проход должен совпадать с обеих сторон.
  state.floors.forEach(f=>{
    const byId=new Map(f.rooms.map(room=>[room.id,room]));
    f.edges.forEach(edge=>{
      const a=byId.get(edge[0]),b=byId.get(edge[1]);if(!a||!b||!a.doorCells||!b.doorCells)return;
      let sideA=null,sideB=null;
      if(a.c+1===b.c&&a.r===b.r){sideA='east';sideB='west';}
      else if(a.c-1===b.c&&a.r===b.r){sideA='west';sideB='east';}
      else if(a.r+1===b.r&&a.c===b.c){sideA='south';sideB='north';}
      else if(a.r-1===b.r&&a.c===b.c){sideA='north';sideB='south';}
      if(!sideA)return;
      const common=(a.doorCells[sideA]||[]).filter(index=>(b.doorCells[sideB]||[]).includes(index));
      if(!common.length)warnings.push(`⚠️ Связь «${a.name} — ${b.name}» не имеет совпадающей клетки точного прохода с обеих сторон.`);
    });
  });

  // Вывод результата
  const outputDiv = document.createElement('div');
  outputDiv.className = 'editor-validation-dialog';
  
  let html = '<h3 class="validation-heading">Результат проверки</h3>';
  if (errors.length === 0 && warnings.length === 0) {
    html += '<p class="validation-ok">✅ Ошибок не найдено! Карта топологически корректна.</p>';
  } else {
    if (errors.length > 0) {
      html += '<div class="validation-errors"><b>ОШИБКИ:</b><br>' + errors.join('<br>') + '</div>';
    }
    if (warnings.length > 0) {
      html += '<div class="validation-warnings"><b>ПРЕДУПРЕЖДЕНИЯ:</b><br>' + warnings.join('<br>') + '</div>';
    }
  }
  html += '<button class="validation-close" data-validation-close="true">Закрыть</button>';
  outputDiv.innerHTML = html;
  document.body.appendChild(outputDiv);
}

// 3. THREE.JS 3D ПРЕВЬЮ
let scene, camera, renderer, levelGroup, is3DAnimating = false;
