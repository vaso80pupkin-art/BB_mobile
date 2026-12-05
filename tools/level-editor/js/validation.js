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

