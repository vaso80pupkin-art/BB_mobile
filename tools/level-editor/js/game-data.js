function generateThreeJSData() {
  const rooms3D = [];
  let floorIndex = 0;
  
  // Собираем все комнаты из основных этажей
  state.floors.forEach(f => {
    f.rooms.forEach(r => {
      // Преобразуем сетку c/r в 3D координаты. 
      // Y растет вверх с каждым этажом.
      const x = r.c * 15;
      const z = r.r * 15;
      const y = floorIndex * 12; 
      
      rooms3D.push({
        id: r.id,
        name: r.name,
        type: r.kind === 'secret-dead' ? 'secret' : (r.kind || 'room'),
        position: { x: x, y: y, z: z },
        size: { w: 12, h: 8, d: 12 },
        hasLantern: r.kind === 'lantern',
        grid: r.grid,
        doors: r.doors,
        doorCells: r.doorCells,
        objects: (r.objects || []).map(normalizeLevelObject),
        floorName: f.title,
        connections: []
      });
    });
    floorIndex++;
  });

  // Собираем комнаты из крыльев (привязываем к соответствующему этажу по stage)
  state.wings.forEach(w => {
    const baseFloor = state.floors.find(f => f.stage === w.stage) || state.floors[0];
    const fIndex = state.floors.indexOf(baseFloor);
    const y = fIndex >= 0 ? fIndex * 12 : 0;

    w.rooms.forEach(r => {
      const x = r.c * 15 + (w.shape === 'east' ? 40 : -40); // Сдвиг крыльев в стороны
      const z = r.r * 15;
      
      rooms3D.push({
        id: r.id,
        name: r.name,
        type: r.kind === 'secret-dead' ? 'secret' : (r.kind || 'room'),
        position: { x: x, y: y, z: z },
        size: { w: 10, h: 8, d: 10 },
        hasLantern: r.kind === 'lantern',
        grid: r.grid,
        doors: r.doors,
        doorCells: r.doorCells,
        objects: (r.objects || []).map(normalizeLevelObject),
        floorName: w.title,
        connections: []
      });
    });
  });

  // Создаем словарь для быстрого поиска
  const roomMap = {};
  rooms3D.forEach(r => roomMap[r.id] = r);

  // Заполняем связи (edges)
  state.floors.forEach(f => {
    f.edges.forEach(edge => {
      const r1 = roomMap[edge[0]];
      const r2 = roomMap[edge[1]];
      if (r1 && r2) {
        const isShortcut = f.id.includes('wing') || (r1.type === 'shortcut' || r2.type === 'shortcut');
        r1.connections.push({ target: r2.id, type: 'normal', isShortcut: isShortcut });
        r2.connections.push({ target: r1.id, type: 'normal', isShortcut: isShortcut });
      }
    });
    // Отдельно проверяем шорткаты в крыльях
    const wing = state.wings.find(w => w.id === f.id); // на случай если wing затесался в floors (нет, но для безопасности)
  });
  
  state.wings.forEach(w => {
    w.edges.forEach(edge => {
      const r1 = roomMap[edge[0]];
      const r2 = roomMap[edge[1]];
      if (r1 && r2) {
        const isShortcut = w.shortcuts.some(s => (s[0]===edge[0] && s[1]===edge[1]) || (s[1]===edge[0] && s[0]===edge[1]));
        r1.connections.push({ target: r2.id, type: isShortcut ? 'shortcut' : 'normal', isShortcut: isShortcut });
        r2.connections.push({ target: r1.id, type: isShortcut ? 'shortcut' : 'normal', isShortcut: isShortcut });
      }
    });
  });

  // Связи между этажами (лифты/веревки - упрощенно соединяем комнаты с одинаковыми c,r на соседних этажах)
  for (let i = 0; i < state.floors.length - 1; i++) {
    const currentFloor = state.floors[i];
    const nextFloor = state.floors[i+1];
    
    // Находим комнаты лифта и веревки (обычно они на позициях c=1, r=2 и c=2, r=2)
    const currentLift = currentFloor.rooms.find(r => r.kind === 'lift');
    const nextLift = nextFloor.rooms.find(r => r.kind === 'lift');
    if (currentLift && nextLift) {
      const r1 = roomMap[currentLift.id];
      const r2 = roomMap[nextLift.id];
      if (r1 && r2) {
        r1.connections.push({ target: r2.id, type: 'lift', isShortcut: false });
        r2.connections.push({ target: r1.id, type: 'lift', isShortcut: false });
      }
    }
  }

  return { version: "1.0", exportedAt: new Date().toISOString(), rooms: rooms3D };
}

// 2. ВАЛИДАТОР КАРТЫ
