type ValidationRoom = import('./level-editor').LevelRoom;
type ValidationObject = import('./level-editor').LevelObject;

type ValidationBox = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  centerX: number;
  centerZ: number;
  halfX: number;
  halfZ: number;
  size: number;
  cell: number;
  type: string;
};

type ValidationObjectIssue = {
  kind: 'bounds' | 'wall' | 'opening';
  cells: string[];
  box: ValidationBox;
  collidable: boolean;
  label: string;
};

function validationRoomSizeTyped(room: ValidationRoom, canonical: boolean): number {
  return Number.isFinite(Number(room.roomSize)) && Number(room.roomSize) > 0
    ? Number(room.roomSize)
    : (canonical ? 54 : 18);
}

function validationFootprintTyped(room: ValidationRoom, object: ValidationObject, canonical: boolean): ValidationBox {
  const scale = object.scale || { x: 1, y: 1, z: 1 };
  const sx = Math.max(0.05, Number(scale.x) || 1);
  const sz = Math.max(0.05, Number(scale.z) || 1);
  const type = String(object.type || 'decoration');
  const amount = Math.max(1, Math.min(24, Number(object.amount) || 1));
  let width = 2;
  let depth = 2;
  let centerX = Number(object.x) || 0;
  let centerZ = Number(object.z) || 0;
  let angle = (Number(object.rotation) || 0) * Math.PI / 180;

  if (type === 'enemy') { width = 1.8; depth = 1.8; }
  else if (type === 'boss') { width = 3; depth = 3; }
  else if (type === 'bat') { width = 1.8; depth = 1.1; }
  else if (type === 'lantern') { width = 1.4; depth = 1.4; }
  else if (type === 'blood-puddle') { width = 3; depth = 3; }
  else if (type === 'bench') { width = 2.8; depth = 0.7; }
  else if (type === 'barrel') { width = 1.4; depth = 1.4; }
  else if (type === 'crate') { width = 1.5; depth = 1.5; }
  else if (type === 'item') { width = 1.2; depth = 1.2; }
  else if (type === 'door' && object.variant === 'locked-shortcut') { width = 5.6; depth = 0.35; }
  else if (type === 'stair') {
    const run = Math.max(2, Number(object.run) || 28);
    const stairWidth = Math.max(1, Number(object.width) || 4.8);
    const axis = object.axis || 'z';
    width = axis === 'x' ? run : stairWidth;
    depth = axis === 'z' ? run : stairWidth;
    if (axis === 'x') centerX += run * sx / 2;
    else centerZ += run * sz / 2;
    angle = 0;
  } else if (type === 'lift') {
    const liftWidth = Math.max(2, Number(object.width) || 4.8);
    width = liftWidth;
    depth = liftWidth;
  } else {
    width = Math.max(0.2, Number(object.width) || 2);
    depth = Math.max(0.2, Number(object.depth) || 2);
  }

  width *= sx;
  depth *= sz;
  if (amount > 1 && (type === 'enemy' || type === 'boss')) { width += 4; depth += 4; }
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  const halfX = (width * cos + depth * sin) / 2;
  const halfZ = (width * sin + depth * cos) / 2;
  const size = validationRoomSizeTyped(room, canonical);
  const half = size / 2;
  return {
    minX: centerX - halfX, maxX: centerX + halfX,
    minZ: centerZ - halfZ, maxZ: centerZ + halfZ,
    centerX, centerZ, halfX, halfZ, size, cell: size / 9, type,
  };
}

function validationRangesOverlapTyped(aMin: number, aMax: number, bMin: number, bMax: number): boolean {
  return aMin < bMax - 0.01 && aMax > bMin + 0.01;
}

function validationObjectIntersectionsTyped(
  room: ValidationRoom,
  object: ValidationObject,
  canonical: boolean,
): ValidationObjectIssue[] {
  if (!Array.isArray(room.grid) || room.grid.length !== 9 || object.enabled === false) return [];
  const box = validationFootprintTyped(room, object, canonical);
  const collidable = object.collidable !== false;
  const allowBoundary = box.type === 'door' || box.type === 'stair' || box.type === 'lift';
  const wallHits: string[] = [];
  const openingHits: string[] = [];
  for (let z = 0; z < 9; z += 1) for (let x = 0; x < 9; x += 1) {
    const minX = -box.size / 2 + x * box.cell;
    const maxX = minX + box.cell;
    const minZ = -box.size / 2 + z * box.cell;
    const maxZ = minZ + box.cell;
    if (!validationRangesOverlapTyped(box.minX, box.maxX, minX, maxX) || !validationRangesOverlapTyped(box.minZ, box.maxZ, minZ, maxZ)) continue;
    if (room.grid[z][x] === 1) wallHits.push(`${x},${z}`);
    if ((z === 0 && room.doorCells?.north?.includes(x)) ||
        (x === 8 && room.doorCells?.east?.includes(z)) ||
        (z === 8 && room.doorCells?.south?.includes(x)) ||
        (x === 0 && room.doorCells?.west?.includes(z))) openingHits.push(`${x},${z}`);
  }
  const label = object.name || object.type || 'объект';
  const issues: ValidationObjectIssue[] = [];
  if ((box.minX < -box.size / 2 - 0.05 || box.maxX > box.size / 2 + 0.05 || box.minZ < -box.size / 2 - 0.05 || box.maxZ > box.size / 2 + 0.05) && !allowBoundary) {
    issues.push({ kind: 'bounds', cells: [], box, collidable, label });
  }
  if (wallHits.length && !allowBoundary) issues.push({ kind: 'wall', cells: wallHits, box, collidable, label });
  if (openingHits.length && collidable && !allowBoundary) issues.push({ kind: 'opening', cells: openingHits, box, collidable, label });
  return issues;
}
