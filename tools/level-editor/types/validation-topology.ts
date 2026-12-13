type TopologyRoom = import('./level-editor').LevelRoom;
type TopologyEdge = import('./level-editor').RoomEdge;

interface TopologyValidationResult {
  errors: string[];
  warnings: string[];
}

function validationTopologyTyped(rooms: TopologyRoom[], edges: TopologyEdge[]): TopologyValidationResult {
  const result: TopologyValidationResult = { errors: [], warnings: [] };
  const roomIds = new Set(rooms.map(room => room.id));
  rooms.forEach(room => {
    if (room.kind === 'start') return;
    const hasConnection = edges.some(edge => edge[0] === room.id || edge[1] === room.id);
    if (!hasConnection) result.errors.push(`❌ Комната "${room.name}" (${String((room as TopologyRoom & { floorName?: string }).floorName || '')}) не имеет ни одной связи!`);
  });
  edges.forEach(edge => {
    if (!roomIds.has(edge[0])) result.errors.push(`❌ Связь ссылается на несуществующую комнату: ${edge[0]}`);
    if (!roomIds.has(edge[1])) result.errors.push(`❌ Связь ссылается на несуществующую комнату: ${edge[1]}`);
  });
  rooms.forEach(room => {
    if (room.kind !== 'secret' && room.kind !== 'secret-dead') return;
    const hasConnection = edges.some(edge => edge[0] === room.id || edge[1] === room.id);
    if (!hasConnection) result.warnings.push(`⚠️ Секретная комната "${room.name}" полностью оторвана от карты.`);
  });
  const adjacency = new Map<string, Set<string>>();
  rooms.forEach(room => adjacency.set(room.id, new Set()));
  edges.forEach(edge => {
    if (!adjacency.has(edge[0]) || !adjacency.has(edge[1])) return;
    adjacency.get(edge[0])?.add(edge[1]);
    adjacency.get(edge[1])?.add(edge[0]);
  });
  const starts = rooms.filter(room => room.kind === 'start').map(room => room.id);
  if (!starts.length && rooms.length) {
    result.warnings.push('⚠️ На карте не указана стартовая комната, поэтому достижимость маршрута не проверена.');
  } else {
    const reachable = new Set<string>();
    const queue = [...starts];
    while (queue.length) {
      const roomId = queue.shift() as string;
      if (reachable.has(roomId)) continue;
      reachable.add(roomId);
      adjacency.get(roomId)?.forEach(nextId => { if (!reachable.has(nextId)) queue.push(nextId); });
    }
    rooms.forEach(room => {
      if (reachable.has(room.id) || room.kind === 'secret' || room.kind === 'secret-dead') return;
      result.errors.push(`❌ Комната "${room.name}" (${String((room as TopologyRoom & { floorName?: string }).floorName || '')}) недостижима от стартовой комнаты.`);
    });
  }
  return result;
}
