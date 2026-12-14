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

function playabilityAlternativeRequirementIds(object: PlayabilityObject): string[] {
  return (Array.isArray(object.requiresAnyObjectIds) ? object.requiresAnyObjectIds : [])
    .map(requiredId => typeof requiredId === 'string' ? requiredId.trim() : '')
    .filter((requiredId, index, all) => !!requiredId && all.indexOf(requiredId) === index);
}

function playabilityAlternativeRequirementCount(object: PlayabilityObject, ids: string[]): number {
  const count = Number.isInteger(Number(object.requiresAnyCount)) ? Number(object.requiresAnyCount) : 1;
  return Math.max(1, Math.min(ids.length || 1, count));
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

  const simulatedReachable = new Set<string>(rooms.filter(room => room.kind === 'start').map(room => room.id));
  const simulatedCompleted = new Set<string>();
  const simulatedUnlocked = new Set<string>();
  const edgeGateIds = (firstId: string, secondId: string): string[] => [...objectEntries.entries()]
    .filter(([, entry]) => {
      const object = entry.object;
      if (object.type !== 'door' && object.variant !== 'locked-shortcut') return false;
      return (object.fromRoomId === firstId && object.toRoomId === secondId) ||
        (object.fromRoomId === secondId && object.toRoomId === firstId);
    })
    .map(([objectId]) => objectId);
  const simulationCanUseObject = (object: PlayabilityObject): boolean => {
    if (!playabilityRequirementIds(object).every(requiredId => simulatedCompleted.has(requiredId))) return false;
    const alternativeIds = playabilityAlternativeRequirementIds(object);
    const alternativeCount = playabilityAlternativeRequirementCount(object, alternativeIds);
    if (alternativeIds.length && alternativeIds.filter(requiredId => simulatedCompleted.has(requiredId)).length < alternativeCount) return false;
    const lockedDoorOrTravel = object.locked === true && (object.type === 'door' || object.type === 'lift' || object.variant === 'locked-shortcut');
    return !lockedDoorOrTravel || simulatedUnlocked.has(object.id);
  };
  let simulationChanged = true;
  while (simulationChanged && simulatedReachable.size) {
    simulationChanged = false;
    objectEntries.forEach(({ room, object }) => {
      if (!simulatedReachable.has(room.id) || simulatedCompleted.has(object.id) || !PLAYABILITY_EVENT_TYPES.has(String(object.type || ''))) return;
      if (!simulationCanUseObject(object)) return;
      simulatedCompleted.add(object.id);
      if (object.type === 'lever') playabilityTargetIds(object).forEach(targetId => simulatedUnlocked.add(targetId));
      simulationChanged = true;
    });
    edges.forEach(edge => {
      const firstReachable = simulatedReachable.has(edge[0]);
      const secondReachable = simulatedReachable.has(edge[1]);
      if (firstReachable === secondReachable) return;
      const targetId = firstReachable ? edge[1] : edge[0];
      const gates = edgeGateIds(edge[0], edge[1]);
      const gateOpen = gates.every(gateId => {
        const gate = objectEntries.get(gateId)?.object;
        return !gate || gate.locked !== true || simulatedUnlocked.has(gateId);
      });
      if (gateOpen && !simulatedReachable.has(targetId)) {
        simulatedReachable.add(targetId);
        simulationChanged = true;
      }
    });
  }
  if (simulatedReachable.size) {
    rooms.forEach(room => {
      if (simulatedReachable.has(room.id) || ['secret', 'secret-dead'].includes(String(room.kind || ''))) return;
      result.errors.push(`❌ Полное прохождение останавливается: комната "${room.name}" не достигается после выполнения доступных событий.`);
    });
  }

  let changed = true;
  while (changed) {
    changed = false;
    objectEntries.forEach(({ object }) => {
      if (completed.has(object.id)) return;
      const requirementsMet = playabilityRequirementIds(object).every(requiredId => completed.has(requiredId));
      if (!requirementsMet) return;
      const alternativeIds = playabilityAlternativeRequirementIds(object);
      const alternativeCount = playabilityAlternativeRequirementCount(object, alternativeIds);
      if (alternativeIds.length && alternativeIds.filter(requiredId => completed.has(requiredId)).length < alternativeCount) return;
      const isLockedDoorOrTravel = object.locked === true && (object.type === 'door' || object.type === 'lift' || object.variant === 'locked-shortcut');
      if (isLockedDoorOrTravel && !unlockedByLever.has(object.id)) return;
      completed.add(object.id);
      if (object.type === 'lever') playabilityTargetIds(object).forEach(targetId => unlockedByLever.add(targetId));
      changed = true;
    });
  }

  const playableCompleted = simulatedReachable.size ? simulatedCompleted : completed;
  const playableUnlocked = simulatedReachable.size ? simulatedUnlocked : unlockedByLever;
  objectEntries.forEach(({ room, object }) => {
    if (!PLAYABILITY_EVENT_TYPES.has(String(object.type || '')) || playableCompleted.has(object.id)) return;
    const unmet = playabilityRequirementIds(object).filter(requiredId => !playableCompleted.has(requiredId));
    const alternativeIds = playabilityAlternativeRequirementIds(object);
    const alternativeCount = playabilityAlternativeRequirementCount(object, alternativeIds);
    const alternativeMet = !alternativeIds.length || alternativeIds.filter(requiredId => playableCompleted.has(requiredId)).length >= alternativeCount;
    const isLockedDoorOrTravel = object.locked === true && (object.type === 'door' || object.type === 'lift' || object.variant === 'locked-shortcut');
    const controllers = possibleControllers.get(object.id) || [];
    if (isLockedDoorOrTravel && !playableUnlocked.has(object.id) && !controllers.length) {
      result.errors.push(`❌ Объект ${playabilityObjectLabel(object, room)} навсегда заблокирован: нет рычага, который его открывает.`);
    } else if ((unmet.length && unmet.every(requiredId => !objectEntries.has(requiredId) || !completed.has(requiredId))) || (alternativeIds.length && !alternativeMet && alternativeIds.filter(requiredId => !objectEntries.has(requiredId) || !completed.has(requiredId)).length >= alternativeIds.length - alternativeCount + 1)) {
      const details = [...unmet, ...(alternativeIds.length && !alternativeMet ? [`нужно ${alternativeCount} из: ${alternativeIds.join(', ')}`] : [])];
      result.errors.push(`❌ Объект ${playabilityObjectLabel(object, room)} невозможно выполнить: prerequisites не могут быть завершены (${details.join(', ')}).`);
    } else {
      result.warnings.push(`⚠️ Объект ${playabilityObjectLabel(object, room)} пока заблокирован; проверьте цепочку prerequisites.`);
    }
  });

  return result;
}
