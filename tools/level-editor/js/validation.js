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
  const result=validationRoomDoorStateTyped(room);
  errors.push(...result.errors);warnings.push(...result.warnings);
}
function validateDoorConnections(rooms,edges,errors,warnings){
  const result=validationDoorConnectionsTyped(rooms,edges);
  errors.push(...result.errors);warnings.push(...result.warnings);
}
function validateObjectLinks(rooms,errors,warnings){
  const result=validationObjectLinksTyped(rooms);
  errors.push(...result.errors);warnings.push(...result.warnings);
  result.issues.forEach(issue=>{
    const room=rooms.find(candidate=>candidate.id===issue.roomId);
    const object=room?.objects?.find(candidate=>candidate.id===issue.objectId);
    if(room&&object)markValidationIssue(room,'error',[],object);
  });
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

  validateObjectLinks(allRooms,errors,warnings);

  // Проверки 1–3: топология карты.
  const topology=validationTopologyTyped(allRooms,allEdges);
  errors.push(...topology.errors);warnings.push(...topology.warnings);

  // Проверка 3.5: автоматическая проходимость, тупики и заблокированные события.
  const playability=validationPlayabilityTyped(allRooms,allEdges);
  errors.push(...playability.errors);warnings.push(...playability.warnings);

  // Проверка 4: геометрия, двери и объекты.
  allRooms.forEach(room=>{
    errors.push(...validationFormatTyped(room));
    validateRoomDoorState(room,errors,warnings);
    validateRoomObjectIntersections(room,errors,warnings,state.sourceLayout==='spider-castle-canonical');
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
