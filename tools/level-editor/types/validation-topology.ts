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
  return result;
}
