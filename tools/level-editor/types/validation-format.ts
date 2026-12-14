type FormatUnknownRecord = Record<string, unknown>;
type FormatDoorSide = 'north' | 'east' | 'south' | 'west';
const FORMAT_DOOR_SIDES: FormatDoorSide[] = ['north', 'east', 'south', 'west'];

function formatRecord(value: unknown): FormatUnknownRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as FormatUnknownRecord : null;
}
function formatName(room: FormatUnknownRecord): string { return String(room.name || 'Безымянная комната'); }
function formatObjectName(object: FormatUnknownRecord, index: number): string { return String(object.name || object.type || index); }
function formatFinite(value: unknown): boolean { return Number.isFinite(Number(value)); }
function formatGridValid(grid: unknown): grid is unknown[][] {
  return Array.isArray(grid) && grid.length === 9 && grid.every(row =>
    Array.isArray(row) && row.length === 9 && row.every(cell => cell === 0 || cell === 1));
}
function formatDoorsValid(doors: unknown): boolean {
  const record = formatRecord(doors);
  return !!record && FORMAT_DOOR_SIDES.every(side => record[side] === undefined || typeof record[side] === 'boolean');
}
function formatDoorCellsValid(doorCells: unknown): boolean {
  const record = formatRecord(doorCells);
  return !!record && FORMAT_DOOR_SIDES.every(side => {
    const cells = record[side];
    return cells === undefined || (Array.isArray(cells) && cells.every(index => Number.isInteger(index) && index >= 0 && index <= 8));
  });
}

function validationFormatTyped(input: unknown): string[] {
  const room = formatRecord(input);
  if (!room) return ['❌ Комната имеет неверный формат.'];
  const errors: string[] = [];
  const name = formatName(room);
  const grid = room.grid;
  if (grid !== undefined && !formatGridValid(grid)) errors.push(`❌ Геометрия комнаты "${name}" должна быть сеткой 9×9 из пола и стен.`);
  if (room.doors !== undefined && !formatDoorsValid(room.doors)) errors.push(`❌ У комнаты "${name}" неверно описаны дверные проёмы.`);
  if (room.doorCells !== undefined && !formatDoorCellsValid(room.doorCells)) errors.push(`❌ У комнаты "${name}" неверно указаны клетки дверных проёмов.`);
  const cells = formatRecord(room.doorCells);
  if (cells && formatGridValid(grid)) {
    const boundary: Record<FormatDoorSide, number> = { north: 0, south: 8, west: 0, east: 8 };
    FORMAT_DOOR_SIDES.forEach(side => {
      const sideCells = Array.isArray(cells[side]) ? cells[side] as unknown[] : [];
      sideCells.forEach(index => {
        const numericIndex = Number(index);
        const x = side === 'north' || side === 'south' ? numericIndex : boundary[side];
        const z = side === 'west' || side === 'east' ? numericIndex : boundary[side];
        if (grid[z]?.[x] !== 0) errors.push(`❌ Проём ${side}, клетка ${numericIndex} в комнате "${name}" не является полом.`);
      });
    });
  }
  const objects = room.objects;
  if (objects !== undefined && !Array.isArray(objects)) errors.push(`❌ Объекты комнаты "${name}" имеют неверный формат.`);
  if (Array.isArray(objects)) objects.forEach((inputObject, index) => {
    const object = formatRecord(inputObject);
    if (!object || typeof object.type !== 'string' || !object.type) errors.push(`❌ Объект №${index + 1} в комнате "${name}" не имеет типа.`);
    (['x', 'y', 'z', 'rotation'] as const).forEach(key => {
      if (object && object[key] !== undefined && !formatFinite(object[key])) errors.push(`❌ Объект "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверную координату ${key}.`);
    });
    if (object?.targetObjectId !== undefined && typeof object.targetObjectId !== 'string') errors.push(`❌ Связь объекта "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверный targetObjectId.`);
    if (object?.targetObjectIds !== undefined && (!Array.isArray(object.targetObjectIds) || object.targetObjectIds.length > 16 || object.targetObjectIds.some(targetId => typeof targetId !== 'string'))) errors.push(`❌ Связь объекта "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверный список targetObjectIds.`);
    if (object?.requiresObjectIds !== undefined && (!Array.isArray(object.requiresObjectIds) || object.requiresObjectIds.length > 16 || object.requiresObjectIds.some(requiredId => typeof requiredId !== 'string'))) errors.push(`❌ Объект "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверный список requiresObjectIds.`);
    if (object?.requiresAnyObjectIds !== undefined && (!Array.isArray(object.requiresAnyObjectIds) || object.requiresAnyObjectIds.length > 16 || object.requiresAnyObjectIds.some(requiredId => typeof requiredId !== 'string'))) errors.push(`❌ Объект "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверный список requiresAnyObjectIds.`);
    if (object?.requiresAnyCount !== undefined && (!formatFinite(object.requiresAnyCount) || !Number.isInteger(Number(object.requiresAnyCount)) || Number(object.requiresAnyCount) < 1 || Number(object.requiresAnyCount) > 16 || (Array.isArray(object.requiresAnyObjectIds) && Number(object.requiresAnyCount) > object.requiresAnyObjectIds.length))) errors.push(`❌ Объект "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверное requiresAnyCount: нужно целое число от 1 до количества альтернатив.`);
    const scale = object && formatRecord(object.scale);
    (['x', 'y', 'z'] as const).forEach(key => {
      if (scale && scale[key] !== undefined && (!formatFinite(scale[key]) || Number(scale[key]) <= 0)) errors.push(`❌ Масштаб объекта "${object ? formatObjectName(object, index) : index}" в комнате "${name}" по оси ${key} должен быть больше нуля.`);
    });
  });
  return errors;
}
