import type {
  DoorCells,
  DoorSide,
  LevelObject,
  LevelRoom,
  Vector3,
} from './level-editor';

export type LevelObjectInput = Omit<Partial<LevelObject>, 'scale'> & {
  scale?: Partial<Vector3>;
};

export type RoomGeometryInput = Omit<Partial<LevelRoom>, 'doors' | 'doorCells' | 'grid' | 'objects'> & {
  grid?: unknown;
  doors?: Partial<Record<DoorSide, unknown>>;
  doorCells?: Partial<Record<DoorSide, unknown>>;
  objects?: unknown;
};

export const DEFAULT_LEVEL_OBJECT: LevelObject = {
  id: 'object-default',
  type: 'decoration',
  name: 'Новый объект',
  x: 0,
  y: 0,
  z: 0,
  rotation: 0,
  scale: { x: 1, y: 1, z: 1 },
  variant: 'default',
  enemyType: '',
  amount: 1,
  collidable: false,
  enabled: true,
};

export function normalizeLevelObject(object: unknown, index = 0): LevelObject {
  const source: LevelObjectInput = object && typeof object === 'object' ? object as LevelObjectInput : {};
  const scale = source.scale ?? {};
  const finiteOr = (value: unknown, fallback: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;

  return {
    ...DEFAULT_LEVEL_OBJECT,
    ...source,
    id: typeof source.id === 'string' && source.id ? source.id : `object-${index}`,
    x: finiteOr(source.x, 0),
    y: finiteOr(source.y, 0),
    z: finiteOr(source.z, 0),
    rotation: finiteOr(source.rotation, 0),
    scale: {
      x: finiteOr(scale.x, 1),
      y: finiteOr(scale.y, 1),
      z: finiteOr(scale.z, 1),
    },
  };
}

export function roomObjects(room: LevelRoom): LevelObject[] {
  if (!Array.isArray(room.objects)) room.objects = [];
  room.objects = room.objects.map(normalizeLevelObject);
  return room.objects;
}

export function defaultRoomGrid(): number[][] {
  return Array.from({ length: 9 }, (_, z) =>
    Array.from({ length: 9 }, (_, x) => (x === 0 || z === 0 || x === 8 || z === 8 ? 1 : 0)),
  );
}

const DOOR_SIDES: DoorSide[] = ['north', 'east', 'south', 'west'];

export function ensureRoomGeometry(room: LevelRoom): LevelRoom {
  if (!Array.isArray(room.grid) || room.grid.length !== 9 || room.grid.some(row => !Array.isArray(row) || row.length !== 9)) {
    room.grid = defaultRoomGrid();
  }
  room.grid = room.grid.map(row => row.map(cell => cell ? 1 : 0));

  room.doors = room.doors ?? { north: false, east: false, south: false, west: false };
  for (const side of DOOR_SIDES) room.doors[side] = Boolean(room.doors[side]);

  if (room.doorCells) {
    const doorCells: DoorCells = { north: [], east: [], south: [], west: [] };
    for (const side of DOOR_SIDES) {
      const values = room.doorCells[side];
      doorCells[side] = Array.isArray(values)
        ? [...new Set(values.filter(index => Number.isInteger(index) && index >= 0 && index < 9))]
        : [];
    }
    room.doorCells = doorCells;
  }
  return room;
}
