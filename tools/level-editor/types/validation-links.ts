type LinkValidationRoom = import('./level-editor').LevelRoom;

type LinkValidationObject = import('./level-editor').LevelObject;

interface ObjectLinkIssue {
  roomId: string;
  objectId: string;
  message: string;
}

interface ObjectLinkValidationResult {
  errors: string[];
  warnings: string[];
  issues: ObjectLinkIssue[];
}

function validationObjectLinksTyped(rooms: LinkValidationRoom[]): ObjectLinkValidationResult {
  const result: ObjectLinkValidationResult = { errors: [], warnings: [], issues: [] };
  const objects = new Map<string, { room: LinkValidationRoom; object: LinkValidationObject }>();

  rooms.forEach(room => (room.objects || []).forEach(object => {
    if (!object.id) return;
    if (objects.has(object.id)) {
      const message = `❌ Повторяющийся ID объекта "${object.id}" встречается более одного раза.`;
      result.errors.push(message);
      result.issues.push({ roomId: room.id, objectId: object.id, message });
      return;
    }
    objects.set(object.id, { room, object });
  }));

  rooms.forEach(room => (room.objects || []).forEach(object => {
    const targetIds = [...(typeof object.targetObjectId === 'string' ? [object.targetObjectId] : []), ...(Array.isArray(object.targetObjectIds) ? object.targetObjectIds : [])]
      .map(targetId => typeof targetId === 'string' ? targetId.trim() : '')
      .filter((targetId, index, all) => !!targetId && all.indexOf(targetId) === index);
    targetIds.forEach(targetId => {
      const target = objects.get(targetId);
      if (!target) {
        const message = `❌ Объект "${object.name || object.id}" в комнате "${room.name}" ссылается на отсутствующий объект "${targetId}".`;
        result.errors.push(message);
        result.issues.push({ roomId: room.id, objectId: object.id, message });
        return;
      }
      if (object.type === 'lever' && !['door', 'lift'].includes(target.object.type)) {
        const message = `❌ Рычаг "${object.name || object.id}" может управлять дверью или лифтом, а цель "${target.object.name || target.object.id}" имеет тип "${target.object.type}".`;
        result.errors.push(message);
        result.issues.push({ roomId: room.id, objectId: object.id, message });
      }
      if (object.type === 'door' && target.object.type !== 'door') {
        const message = `⚠️ Связь двери "${object.name || object.id}" с объектом "${target.object.name || target.object.id}" сохранена, но пока не используется runtime.`;
        result.warnings.push(message);
      }
    });
    const requiredIds = (Array.isArray(object.requiresObjectIds) ? object.requiresObjectIds : [])
      .map(requiredId => typeof requiredId === 'string' ? requiredId.trim() : '')
      .filter((requiredId, index, all) => !!requiredId && all.indexOf(requiredId) === index);
    requiredIds.forEach(requiredId => {
      if (objects.has(requiredId)) return;
      const message = `❌ Объект "${object.name || object.id}" в комнате "${room.name}" требует отсутствующий объект "${requiredId}".`;
      result.errors.push(message);
      result.issues.push({ roomId: room.id, objectId: object.id, message });
    });
    const alternativeRequiredIds = (Array.isArray(object.requiresAnyObjectIds) ? object.requiresAnyObjectIds : [])
      .map(requiredId => typeof requiredId === 'string' ? requiredId.trim() : '')
      .filter((requiredId, index, all) => !!requiredId && all.indexOf(requiredId) === index);
    alternativeRequiredIds.forEach(requiredId => {
      if (objects.has(requiredId)) return;
      const message = `❌ Объект "${object.name || object.id}" в комнате "${room.name}" требует отсутствующий альтернативный объект "${requiredId}".`;
      result.errors.push(message);
      result.issues.push({ roomId: room.id, objectId: object.id, message });
    });
  }));

  const requirementGraph = new Map<string, string[]>();
  objects.forEach(({ object }, objectId) => {
    const requiredIds = [...(Array.isArray(object.requiresObjectIds) ? object.requiresObjectIds : []), ...(Array.isArray(object.requiresAnyObjectIds) ? object.requiresAnyObjectIds : [])]
      .map(requiredId => typeof requiredId === 'string' ? requiredId.trim() : '')
      .filter((requiredId, index, all) => !!requiredId && objects.has(requiredId) && all.indexOf(requiredId) === index);
    requirementGraph.set(objectId, requiredIds);
  });
  const visited = new Set<string>();
  const activePath = new Map<string, number>();
  const reportedCycles = new Set<string>();
  const visitRequirements = (objectId: string, path: string[]) => {
    const activeIndex = activePath.get(objectId);
    if (activeIndex !== undefined) {
      const cycle = [...path.slice(activeIndex), objectId];
      const cycleKey = [...cycle.slice(0, -1)].sort().join('|');
      if (reportedCycles.has(cycleKey)) return;
      reportedCycles.add(cycleKey);
      const cycleNames = cycle.map(id => {
        const entry = objects.get(id);
        return entry ? (entry.object.name || id) : id;
      });
      const entry = objects.get(objectId);
      const message = `❌ Циклическая зависимость объектов: ${cycleNames.join(' → ')}. Объект "${entry?.object.name || objectId}" никогда не сможет быть разблокирован.`;
      result.errors.push(message);
      result.issues.push({ roomId: entry?.room.id || '', objectId, message });
      return;
    }
    if (visited.has(objectId)) return;
    activePath.set(objectId, path.length);
    (requirementGraph.get(objectId) || []).forEach(requiredId => visitRequirements(requiredId, [...path, objectId]));
    activePath.delete(objectId);
    visited.add(objectId);
  };
  objects.forEach((_, objectId) => visitRequirements(objectId, []));

  return result;
}
