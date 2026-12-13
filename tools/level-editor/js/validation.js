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
function validationRoomSize(room,canonical){return Number.isFinite(Number(room.roomSize))&&Number(room.roomSize)>0?Number(room.roomSize):(canonical?54:18);}
function validationFootprint(room,object,canonical){
  const scale=object.scale||{x:1,y:1,z:1},sx=Math.max(0.05,Number(scale.x)||1),sz=Math.max(0.05,Number(scale.z)||1);
  const type=String(object.type||'decoration'),amount=Math.max(1,Math.min(24,Number(object.amount)||1));
  let width=2,depth=2,centerX=Number(object.x)||0,centerZ=Number(object.z)||0,angle=(Number(object.rotation)||0)*Math.PI/180;
  if(type==='enemy'){width=1.8;depth=1.8;}
  else if(type==='boss'){width=3;depth=3;}
  else if(type==='bat'){width=1.8;depth=1.1;}
  else if(type==='lantern'){width=1.4;depth=1.4;}
  else if(type==='blood-puddle'){width=3;depth=3;}
  else if(type==='bench'){width=2.8;depth=.7;}
  else if(type==='barrel'){width=1.4;depth=1.4;}
  else if(type==='crate'){width=1.5;depth=1.5;}
  else if(type==='item'){width=1.2;depth=1.2;}
  else if(type==='door'&&object.variant==='locked-shortcut'){width=5.6;depth=.35;}
  else if(type==='stair'){
    const run=Math.max(2,Number(object.run)||28),stairWidth=Math.max(1,Number(object.width)||4.8),axis=object.axis||'z';
    width=axis==='x'?run:stairWidth;depth=axis==='z'?run:stairWidth;
    if(axis==='x')centerX+=run*sx/2;else centerZ+=run*sz/2;
    angle=0;
  }else if(type==='lift'){
    const liftWidth=Math.max(2,Number(object.width)||4.8);width=liftWidth;depth=liftWidth;
  }else{
    width=Math.max(.2,Number(object.width)||2);depth=Math.max(.2,Number(object.depth)||2);
  }
  width*=sx;depth*=sz;
  if(amount>1&&(type==='enemy'||type==='boss')){width+=4;depth+=4;}
  const cos=Math.abs(Math.cos(angle)),sin=Math.abs(Math.sin(angle)),halfX=(width*cos+depth*sin)/2,halfZ=(width*sin+depth*cos)/2;
  const size=validationRoomSize(room,canonical),half=size/2;
  return {minX:centerX-halfX,maxX:centerX+halfX,minZ:centerZ-halfZ,maxZ:centerZ+halfZ,centerX,centerZ,halfX,halfZ,size,cell:size/9,type};
}
function rangesOverlap(aMin,aMax,bMin,bMax){return aMin<bMax-.01&&aMax>bMin+.01;}
function validateRoomObjectIntersections(room,errors,warnings,canonical){
  if(!Array.isArray(room.grid)||room.grid.length!==9)return;
  const boundary={north:0,east:8,south:8,west:0};
  (room.objects||[]).forEach(object=>{
    if(!object||object.enabled===false)return;
    const box=validationFootprint(room,object,canonical),collidable=object.collidable!==false,allowBoundary=box.type==='door'||box.type==='stair'||box.type==='lift';
    const wallHits=[],openingHits=[];
    for(let z=0;z<9;z++)for(let x=0;x<9;x++){
      const minX=-box.size/2+x*box.cell,maxX=minX+box.cell,minZ=-box.size/2+z*box.cell,maxZ=minZ+box.cell;
      if(!rangesOverlap(box.minX,box.maxX,minX,maxX)||!rangesOverlap(box.minZ,box.maxZ,minZ,maxZ))continue;
      if(room.grid[z][x]===1)wallHits.push(x+','+z);
      if((z===0&&room.doorCells?.north?.includes(x))||(x===8&&room.doorCells?.east?.includes(z))||(z===8&&room.doorCells?.south?.includes(x))||(x===0&&room.doorCells?.west?.includes(z)))openingHits.push(x+','+z);
    }
    const label=object.name||object.type||'объект';
    if((box.minX< -box.size/2-.05||box.maxX>box.size/2+.05||box.minZ< -box.size/2-.05||box.maxZ>box.size/2+.05)&&!allowBoundary){
      const message=`${collidable?'❌':'⚠️'} Объект "${label}" в комнате "${room.name}" выходит за пределы комнаты.`;
      (collidable?errors:warnings).push(message);
      markValidationIssue(room,collidable?'error':'warning',[],object);
    }
    if(wallHits.length&&!allowBoundary){
      const message=`${collidable?'❌':'⚠️'} Объект "${label}" в комнате "${room.name}" пересекается со стеной (клетки ${wallHits.slice(0,4).join(', ')}${wallHits.length>4?'…':''}).`;
      (collidable?errors:warnings).push(message);
      markValidationIssue(room,collidable?'error':'warning',wallHits,object);
    }
    if(openingHits.length&&collidable&&!allowBoundary){
      errors.push(`❌ Коллизионный объект "${label}" в комнате "${room.name}" перекрывает дверной проход (клетки ${openingHits.slice(0,4).join(', ')}${openingHits.length>4?'…':''}).`);
      markValidationIssue(room,'error',openingHits,object);
    }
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
