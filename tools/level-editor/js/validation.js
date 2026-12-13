const DOOR_SIDES=['north','east','south','west'];
let validationIssueRooms=new Map(),validationIssueCells=new Map(),validationIssueObjects=new Set();
function resetValidationHighlights(){validationIssueRooms=new Map();validationIssueCells=new Map();validationIssueObjects=new Set();}
function markValidationIssue(room,level,cells,object){
  if(!room?.id)return;
  const current=validationIssueRooms.get(room.id);
  if(current!=='error')validationIssueRooms.set(room.id,level==='error'?'error':'warning');
  if(object?.id)validationIssueObjects.add(object.id);
  if(cells?.length){const set=validationIssueCells.get(room.id)||new Set();cells.forEach(cell=>set.add(cell));validationIssueCells.set(room.id,set);}
}
function adjacentDoorSides(a,b){
  if(a.c+1===b.c&&a.r===b.r)return ['east','west'];
  if(a.c-1===b.c&&a.r===b.r)return ['west','east'];
  if(a.r+1===b.r&&a.c===b.c)return ['south','north'];
  if(a.r-1===b.r&&a.c===b.c)return ['north','south'];
  return null;
}
function doorCellsFor(room,side){return room.doorCells&&Array.isArray(room.doorCells[side])?room.doorCells[side]:null;}
function sameDoorCells(a,b){return a.length===b.length&&a.every(index=>b.includes(index));}
function validationFootprint(room,object,canonical){return validationFootprintTyped(room,object,canonical);}
function validateRoomObjectIntersections(room,errors,warnings,canonical){
  (room.objects||[]).forEach(object=>{
    const issues=validationObjectIntersectionsTyped(room,object,canonical);
    issues.forEach(issue=>{
      const label=issue.label;
      if(issue.kind==='bounds'){
        const message=`${issue.collidable?'❌':'⚠️'} Объект "${label}" в комнате "${room.name}" выходит за пределы комнаты.`;
        (issue.collidable?errors:warnings).push(message);
        markValidationIssue(room,issue.collidable?'error':'warning',[],object);
      }else if(issue.kind==='wall'){
        const message=`${issue.collidable?'❌':'⚠️'} Объект "${label}" в комнате "${room.name}" пересекается со стеной (клетки ${issue.cells.slice(0,4).join(', ')}${issue.cells.length>4?'…':''}).`;
        (issue.collidable?errors:warnings).push(message);
        markValidationIssue(room,issue.collidable?'error':'warning',issue.cells,object);
      }else{
        errors.push(`❌ Коллизионный объект "${label}" в комнате "${room.name}" перекрывает дверной проход (клетки ${issue.cells.slice(0,4).join(', ')}${issue.cells.length>4?'…':''}).`);
        markValidationIssue(room,'error',issue.cells,object);
      }
    });
  });
}
function validateRoomDoorState(room,errors,warnings){
  if(!room.doorCells||typeof room.doorCells!=='object')return;
  DOOR_SIDES.forEach(side=>{
    const cells=doorCellsFor(room,side);
    if(!cells)return;
    if(new Set(cells).size!==cells.length)errors.push(`❌ В комнате "${room.name}" клетка точного прохода ${side} указана несколько раз.`);
    if(cells.length&&!room.doors?.[side])errors.push(`❌ В комнате "${room.name}" есть клетки прохода ${side}, но сторона не отмечена как проём.`);
    if(room.doors?.[side]&&!cells.length)warnings.push(`⚠️ В комнате "${room.name}" сторона ${side} отмечена как проём без точных клеток — используется старый формат.`);
  });
}
function validateDoorConnections(rooms,edges,errors,warnings){
  const byId=new Map(rooms.map(room=>[room.id,room]));
  const edgeKeys=new Set(edges.map(edge=>edge[0]+'|'+edge[1]).concat(edges.map(edge=>edge[1]+'|'+edge[0])));
  edges.forEach(edge=>{
    const a=byId.get(edge[0]),b=byId.get(edge[1]);if(!a||!b)return;
    const sides=adjacentDoorSides(a,b);if(!sides)return;
    const [sideA,sideB]=sides,cellsA=doorCellsFor(a,sideA),cellsB=doorCellsFor(b,sideB);
    if(cellsA&&cellsB){
      if(!sameDoorCells(cellsA,cellsB))errors.push(`❌ Проход между «${a.name}» (${sideA}) и «${b.name}» (${sideB}) несимметричен: клетки должны совпадать.`);
      if(!cellsA.length&&!cellsB.length)errors.push(`❌ Связанные соседние комнаты «${a.name}» и «${b.name}» не имеют ни одной клетки прохода.`);
    }else if(cellsA||cellsB){
      warnings.push(`⚠️ Связь «${a.name} — ${b.name}» использует смешанный формат точных проходов: у обеих комнат должны быть doorCells.`);
    }
    if(a.doors&&b.doors&&a.doors[sideA]!==b.doors[sideB])errors.push(`❌ Стороны прохода «${a.name}» (${sideA}) и «${b.name}» (${sideB}) имеют разные значения проёма.`);
  });
  rooms.forEach((a,index)=>rooms.slice(index+1).forEach(b=>{
    const sides=adjacentDoorSides(a,b);if(!sides)return;
    const [sideA,sideB]=sides,cellsA=doorCellsFor(a,sideA),cellsB=doorCellsFor(b,sideB);
    if(!cellsA||!cellsB||(!cellsA.length&&!cellsB.length))return;
    if(!sameDoorCells(cellsA,cellsB))return;
    if(!edgeKeys.has(a.id+'|'+b.id))warnings.push(`⚠️ У соседних комнат «${a.name}» и «${b.name}» есть совпадающий физический проход, но нет связи в графе.`);
  }));
}
function validateMap() {
  const errors = [];
  const warnings = [];
  resetValidationHighlights();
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
    if (!hasConnection) errors.push(`❌ Комната "${room.name}" (${room.floorName}) не имеет ни одной связи!`);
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

  // Проверка 4: геометрия, двери и объекты.
  allRooms.forEach(room=>{
    if(room.grid!==undefined&&(!Array.isArray(room.grid)||room.grid.length!==9||room.grid.some(row=>!Array.isArray(row)||row.length!==9||row.some(cell=>cell!==0&&cell!==1))))errors.push(`❌ Геометрия комнаты "${room.name}" должна быть сеткой 9×9 из пола и стен.`);
    if(room.doors!==undefined&&(!room.doors||DOOR_SIDES.some(side=>room.doors[side]!==undefined&&typeof room.doors[side]!=='boolean')))errors.push(`❌ У комнаты "${room.name}" неверно описаны дверные проёмы.`);
    if(room.doorCells!==undefined&&(!room.doorCells||DOOR_SIDES.some(side=>room.doorCells[side]!==undefined&&(!Array.isArray(room.doorCells[side])||room.doorCells[side].some(index=>!Number.isInteger(index)||index<0||index>8)))))errors.push(`❌ У комнаты "${room.name}" неверно указаны клетки дверных проёмов.`);
    if(room.doorCells&&Array.isArray(room.grid)){
      const boundary={north:0,south:8,west:0,east:8};
      DOOR_SIDES.forEach(side=>(room.doorCells[side]||[]).forEach(index=>{
        const x=side==='north'||side==='south'?index:boundary[side],z=side==='west'||side==='east'?index:boundary[side];
        if(room.grid[z]?.[x]!==0)errors.push(`❌ Проём ${side}, клетка ${index} в комнате "${room.name}" не является полом.`);
      }));
    }
    validateRoomDoorState(room,errors,warnings);
    validateRoomObjectIntersections(room,errors,warnings,state.sourceLayout==='spider-castle-canonical');
    (room.objects||[]).forEach((object,index)=>{
      if(!object||typeof object.type!=='string'||!object.type)errors.push(`❌ Объект №${index+1} в комнате "${room.name}" не имеет типа.`);
      ['x','y','z','rotation'].forEach(key=>{if(object&&object[key]!==undefined&&!Number.isFinite(Number(object[key])))errors.push(`❌ Объект "${object?.name||object?.type||index}" в комнате "${room.name}" имеет неверную координату ${key}.`);});
      ['x','y','z'].forEach(key=>{if(object?.scale?.[key]!==undefined&&(!Number.isFinite(Number(object.scale[key]))||Number(object.scale[key])<=0))errors.push(`❌ Масштаб объекта "${object?.name||object?.type||index}" в комнате "${room.name}" по оси ${key} должен быть больше нуля.`);});
    });
  });

  // Проверка 5: соседние комнаты, точные проходы и соответствие графу.
  state.floors.forEach(f=>validateDoorConnections(f.rooms,f.edges,errors,warnings));
  state.wings.forEach(w=>validateDoorConnections(w.rooms,w.edges,errors,warnings));

  // Вывод результата
  const outputDiv = document.createElement('div');
  outputDiv.className = 'editor-validation-dialog';
  let html = '<h3 class="validation-heading">Результат проверки</h3>';
  if (errors.length === 0 && warnings.length === 0) html += '<p class="validation-ok">✅ Ошибок не найдено! Карта топологически корректна.</p>';
  else {
    if (errors.length > 0) html += '<div class="validation-errors"><b>ОШИБКИ:</b><br>' + errors.join('<br>') + '</div>';
    if (warnings.length > 0) html += '<div class="validation-warnings"><b>ПРЕДУПРЕЖДЕНИЯ:</b><br>' + warnings.join('<br>') + '</div>';
  }
  html += '<button class="validation-close" data-validation-close="true">Закрыть</button>';
  outputDiv.innerHTML = html;
  document.body.appendChild(outputDiv);
  refreshValidationHighlights();
}

// 3. THREE.JS 3D ПРЕВЬЮ
let scene, camera, renderer, levelGroup, is3DAnimating = false;
