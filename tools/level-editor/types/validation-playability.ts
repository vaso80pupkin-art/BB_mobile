type PlayabilityRoom = import('./level-editor').LevelRoom;
type PlayabilityEdge = import('./level-editor').RoomEdge;
type PlayabilityObject = import('./level-editor').LevelObject;

interface PlayabilityValidationResult {
  errors: string[];
  warnings: string[];
}

const PLAYABILITY_EVENT_TYPES = new Set(['chest', 'lever', 'item', 'door', 'lift', 'rope', 'stair']);
const PLAYABILITY_ALLOWED_DEAD_END_KINDS = new Set(['dead', 'secret', 'secret-dead', 'boss', 'shortcut']);

function playabilityTargetIds(object: PlayabilityObject): string[] {
  return [...(typeof object.targetObjectId === 'string' ? [object.targetObjectId] : []), ...(Array.isArray(object.targetObjectIds) ? object.targetObjectIds : [])]
    .map(targetId => typeof targetId === 'string' ? targetId.trim() : '')
    .filter((targetId, index, all) => !!targetId && all.indexOf(targetId) === index);
}

function playabilityRequirementIds(object: PlayabilityObject): string[] {
  return (Array.isArray(object.requiresObjectIds) ? object.requiresObjectIds : [])
    .map(requiredId => typeof requiredId === 'string' ? requiredId.trim() : '')
    .filter((requiredId, index, all) => !!requiredId && all.indexOf(requiredId) === index);
}

function playabilityObjectLabel(object: PlayabilityObject, room: PlayabilityRoom): string {
  return `"${object.name || object.id}" в комнате "${room.name}"`;
}

function validationPlayabilityTyped(rooms: PlayabilityRoom[], edges: PlayabilityEdge[]): PlayabilityValidationResult {
  const result: PlayabilityValidationResult = { errors: [], warnings: [] };
  const adjacency = new Map<string, Set<string>>();
  const objectEntries = new Map<string, { room: PlayabilityRoom; object: PlayabilityObject }>();
  rooms.forEach(room => {
    adjacency.set(room.id, new Set());
    (room.objects || []).forEach(object => {
      if (object.id && !objectEntries.has(object.id)) objectEntries.set(object.id, { room, object });
    });
  });
  edges.forEach(edge => {
    if (!adjacency.has(edge[0]) || !adjacency.has(edge[1])) return;
    adjacency.get(edge[0])?.add(edge[1]);
    adjacency.get(edge[1])?.add(edge[0]);
  });

  rooms.forEach(room => {
    if (adjacency.get(room.id)?.size !== 1) return;
    const kind = String(room.kind || 'room');
    const suffix = PLAYABILITY_ALLOWED_DEAD_END_KINDS.has(kind)
      ? ` Тип комнаты "${kind}" допускает намеренный тупик.`
      : ' Проверьте, предусмотрен ли из него выход или это намеренный тупик.';
    result.warnings.push(`⚠️ Возможный тупик: комната "${room.name}" имеет только одну связь.${suffix}`);
  });

  const starts = rooms.filter(room => room.kind === 'start').map(room => room.id);
  if (starts.length) {
    const reachable = new Set<string>();
    const queue = [...starts];
    while (queue.length) {
      const roomId = queue.shift() as string;
      if (reachable.has(roomId)) continue;
      reachable.add(roomId);
      adjacency.get(roomId)?.forEach(nextId => { if (!reachable.has(nextId)) queue.push(nextId); });
    }
    rooms.forEach(room => {
      if (!reachable.has(room.id) && !['secret', 'secret-dead'].includes(String(room.kind || ''))) {
        result.errors.push(`❌ Маршрут не может достичь комнаты "${room.name}" от стартовой комнаты.`);
      }
    });
  }

  const completed = new Set<string>();
  const unlockedByLever = new Set<string>();
  const possibleControllers = new Map<string, string[]>();
  objectEntries.forEach(({ object }) => {
    if (object.type !== 'lever') return;
    playabilityTargetIds(object).forEach(targetId => {
      const controllers = possibleControllers.get(targetId) || [];
      controllers.push(object.id);
      possibleControllers.set(targetId, controllers);
    });
  });

  let changed = true;
  while (changed) {
    changed = false;
    objectEntries.forEach(({ object }) => {
      if (completed.has(object.id)) return;
      const requirementsMet = playabilityRequirementIds(object).every(requiredId => completed.has(requiredId));
      if (!requirementsMet) return;
      const isLockedDoorOrTravel = object.locked === true && (object.type === 'door' || object.type === 'lift' || object.variant === 'locked-shortcut');
      if (isLockedDoorOrTravel && !unlockedByLever.has(object.id)) return;
      completed.add(object.id);
      if (object.type === 'lever') playabilityTargetIds(object).forEach(targetId => unlockedByLever.add(targetId));
      changed = true;
    });
  }

  objectEntries.forEach(({ room, object }) => {
    if (!PLAYABILITY_EVENT_TYPES.has(String(object.type || '')) || completed.has(object.id)) return;
    const unmet = playabilityRequirementIds(object).filter(requiredId => !completed.has(requiredId));
    const isLockedDoorOrTravel = object.locked === true && (object.type === 'door' || object.type === 'lift' || object.variant === 'locked-shortcut');
    const controllers = possibleControllers.get(object.id) || [];
    if (isLockedDoorOrTravel && !controllers.length) {
      result.errors.push(`❌ Объект ${playabilityObjectLabel(object, room)} навсегда заблокирован: нет рычага, который его открывает.`);
    } else if (unmet.length && unmet.every(requiredId => !objectEntries.has(requiredId) || !completed.has(requiredId))) {
      result.errors.push(`❌ Объект ${playabilityObjectLabel(object, room)} невозможно выполнить: prerequisites не могут быть завершены (${unmet.join(', ')}).`);
    } else {
      result.warnings.push(`⚠️ Объект ${playabilityObjectLabel(object, room)} пока заблокирован; проверьте цепочку prerequisites.`);
    }
  });

  return result;
}
