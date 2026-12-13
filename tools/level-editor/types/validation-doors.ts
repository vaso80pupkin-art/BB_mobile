type DoorValidationRoom = import('./level-editor').LevelRoom;
type DoorValidationSide = import('./level-editor').DoorSide;
type DoorValidationEdge = import('./level-editor').RoomEdge;

interface DoorValidationResult {
  errors: string[];
  warnings: string[];
}

function validationAdjacentDoorSidesTyped(a: DoorValidationRoom, b: DoorValidationRoom): [DoorValidationSide, DoorValidationSide] | null {
  if (a.c + 1 === b.c && a.r === b.r) return ['east', 'west'];
  if (a.c - 1 === b.c && a.r === b.r) return ['west', 'east'];
  if (a.r + 1 === b.r && a.c === b.c) return ['south', 'north'];
  if (a.r - 1 === b.r && a.c === b.c) return ['north', 'south'];
  return null;
}

function validationDoorCellsForTyped(room: DoorValidationRoom, side: DoorValidationSide): number[] | null {
  return room.doorCells && Array.isArray(room.doorCells[side]) ? room.doorCells[side] : null;
}

function validationSameDoorCellsTyped(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every(index => b.includes(index));
}

function validationRoomDoorStateTyped(room: DoorValidationRoom): DoorValidationResult {
  const result: DoorValidationResult = { errors: [], warnings: [] };
  if (!room.doorCells || typeof room.doorCells !== 'object') return result;
  (['north', 'east', 'south', 'west'] as DoorValidationSide[]).forEach(side => {
    const cells = validationDoorCellsForTyped(room, side);
    if (!cells) return;
    if (new Set(cells).size !== cells.length) result.errors.push(`❌ В комнате "${room.name}" клетка точного прохода ${side} указана несколько раз.`);
    if (cells.length && !room.doors?.[side]) result.errors.push(`❌ В комнате "${room.name}" есть клетки прохода ${side}, но сторона не отмечена как проём.`);
    if (room.doors?.[side] && !cells.length) result.warnings.push(`⚠️ В комнате "${room.name}" сторона ${side} отмечена как проём без точных клеток — используется старый формат.`);
  });
  return result;
}

function validationDoorConnectionsTyped(rooms: DoorValidationRoom[], edges: DoorValidationEdge[]): DoorValidationResult {
  const result: DoorValidationResult = { errors: [], warnings: [] };
  const byId = new Map(rooms.map(room => [room.id, room]));
  const edgeKeys = new Set(edges.map(edge => `${edge[0]}|${edge[1]}`).concat(edges.map(edge => `${edge[1]}|${edge[0]}`)));
  edges.forEach(edge => {
    const a = byId.get(edge[0]);
    const b = byId.get(edge[1]);
    if (!a || !b) return;
    const sides = validationAdjacentDoorSidesTyped(a, b);
    if (!sides) return;
    const [sideA, sideB] = sides;
    const cellsA = validationDoorCellsForTyped(a, sideA);
    const cellsB = validationDoorCellsForTyped(b, sideB);
    if (cellsA && cellsB) {
      if (!validationSameDoorCellsTyped(cellsA, cellsB)) result.errors.push(`❌ Проход между «${a.name}» (${sideA}) и «${b.name}» (${sideB}) несимметричен: клетки должны совпадать.`);
      if (!cellsA.length && !cellsB.length) result.errors.push(`❌ Связанные соседние комнаты «${a.name}» и «${b.name}» не имеют ни одной клетки прохода.`);
    } else if (cellsA || cellsB) {
      result.warnings.push(`⚠️ Связь «${a.name} — ${b.name}» использует смешанный формат точных проходов: у обеих комнат должны быть doorCells.`);
    }
    if (a.doors && b.doors && a.doors[sideA] !== b.doors[sideB]) result.errors.push(`❌ Стороны прохода «${a.name}» (${sideA}) и «${b.name}» (${sideB}) имеют разные значения проёма.`);
  });
  rooms.forEach((a, index) => rooms.slice(index + 1).forEach(b => {
    const sides = validationAdjacentDoorSidesTyped(a, b);
    if (!sides) return;
    const [sideA, sideB] = sides;
    const cellsA = validationDoorCellsForTyped(a, sideA);
    const cellsB = validationDoorCellsForTyped(b, sideB);
    if (!cellsA || !cellsB || (!cellsA.length && !cellsB.length)) return;
    if (!validationSameDoorCellsTyped(cellsA, cellsB)) return;
    if (!edgeKeys.has(`${a.id}|${b.id}`)) result.warnings.push(`⚠️ У соседних комнат «${a.name}» и «${b.name}» есть совпадающий физический проход, но нет связи в графе.`);
  }));
  return result;
}
