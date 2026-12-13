type CanonicalLayout = import('./level-editor').CanonicalLayout;
type CanonicalLayoutRoom = import('./level-editor').CanonicalLayoutRoom;
type CanonicalLift = import('./level-editor').CanonicalLift;
type CanonicalShortcut = import('./level-editor').CanonicalShortcut;
type CanonicalStaircase = import('./level-editor').CanonicalStaircase;
type DoorSide = import('./level-editor').DoorSide;
type EditorButton = import('./level-editor').EditorButton;
type LevelFloor = import('./level-editor').LevelFloor;
type LevelRoom = import('./level-editor').LevelRoom;
type LevelObject = import('./level-editor').LevelObject;
type LevelObjectInput = Omit<Partial<LevelObject>, 'scale'> & { scale?: Partial<import('./level-editor').Vector3> };

interface CanonicalMetrics {
  originX: number;
  originZ: number;
  roomSize: number;
}

interface CanonicalEditorState {
  version: 1;
  sourceLayout: 'spider-castle-canonical';
  stageButtons: EditorButton[];
  kindButtons: EditorButton[];
  floors: LevelFloor[];
  wings: [];
}

const DEFAULT_STAGE_BUTTONS: EditorButton[] = [
  { key: 'all', label: 'Вся карта' }, { key: '1', label: 'Этап 1' },
  { key: '2', label: 'Этап 2' }, { key: '3', label: 'Этап 3' },
  { key: '4', label: 'Этап 4' }, { key: 'final', label: 'Финал' },
];
const DEFAULT_KIND_BUTTONS: EditorButton[] = [
  { key: 'all', label: 'Все типы' }, { key: 'secret', label: 'Секреты' },
  { key: 'shortcut', label: 'Шорткаты' }, { key: 'boss', label: 'Боссы' },
];

function canonicalMetrics(layout: CanonicalLayout): CanonicalMetrics {
  const world = layout.world;
  return {
    originX: Number.isFinite(world.origin_x) ? world.origin_x : -135,
    originZ: Number.isFinite(world.origin_z) ? world.origin_z : -54,
    roomSize: (Number.isFinite(world.cell_size) ? world.cell_size : 6) *
      (Number.isFinite(world.room_size) ? world.room_size : 9),
  };
}

function canonicalRoomHasOpening(
  a: CanonicalLayoutRoom,
  b: CanonicalLayoutRoom,
  side: DoorSide,
): boolean {
  if (side === 'east') return a.grid.some((row, z) => row[8] === 0 && b.grid[z]?.[0] === 0);
  if (side === 'south') return a.grid[8]?.some((cell, x) => cell === 0 && b.grid[0]?.[x] === 0) ?? false;
  return false;
}

function canonicalRoomAt(
  rooms: CanonicalLayoutRoom[],
  x: number,
  z: number,
  metrics: CanonicalMetrics,
): CanonicalLayoutRoom | null {
  const c = Math.floor((x - metrics.originX) / metrics.roomSize);
  const r = Math.floor((z - metrics.originZ) / metrics.roomSize);
  return rooms.find(room => room.col === c && room.row === r) ?? null;
}

function roomCenter(room: CanonicalLayoutRoom, metrics: CanonicalMetrics): { x: number; z: number } {
  return {
    x: metrics.originX + room.col * metrics.roomSize + metrics.roomSize / 2,
    z: metrics.originZ + room.row * metrics.roomSize + metrics.roomSize / 2,
  };
}

function editorRoomId(floorIndex: number, index: number): string {
  return `canonical-p${floorIndex + 1}-${index}`;
}

function editorObjectBase(object: LevelObjectInput): LevelObject {
  return {
    id: object.id || 'canonical-object', type: object.type || 'decoration',
    name: object.name || 'Штатный объект', x: object.x || 0, y: object.y || 0, z: object.z || 0,
    rotation: object.rotation || 0, scale: object.scale || { x: 1, y: 1, z: 1 },
    variant: object.variant || 'default', enemyType: object.enemyType || '', amount: object.amount || 1,
    collidable: object.collidable ?? false, enabled: object.enabled ?? true, ...object,
  } as LevelObject;
}

function staircaseToEditorObject(
  stair: CanonicalStaircase,
  room: CanonicalLayoutRoom,
  metrics: CanonicalMetrics,
  index: number,
): LevelObject {
  const center = roomCenter(room, metrics);
  return editorObjectBase({
    id: stair.id || `canonical-stair-${index}`, type: 'stair',
    name: `Штатная каменная лестница · ${stair.id || index + 1}`,
    x: stair.x - center.x, y: stair.lower_y, z: stair.z - center.z,
    rotation: stair.axis === 'x' ? 90 : 0, scale: { x: 1, y: 1, z: 1 }, variant: 'stone',
    run: stair.run, width: stair.width, lowerY: stair.lower_y, upperY: stair.upper_y,
    axis: stair.axis, collidable: true, enabled: true,
  });
}

function liftToEditorObject(
  lift: CanonicalLift,
  room: CanonicalLayoutRoom,
  metrics: CanonicalMetrics,
): LevelObject {
  const center = roomCenter(room, metrics);
  return editorObjectBase({
    id: 'canonical-lift', type: 'lift', name: 'Штатный лифт Паучьего замка',
    x: lift.x - center.x, y: lift.lower_y, z: lift.z - center.z,
    rotation: 0, scale: { x: 1, y: 1, z: 1 }, variant: 'canonical', width: 4.8,
    lowerY: lift.lower_y, upperY: lift.upper_y, collidable: true, enabled: true,
  });
}

function shortcutToEditorObject(
  shortcut: CanonicalShortcut,
  room: CanonicalLayoutRoom,
  metrics: CanonicalMetrics,
  sourceRooms: CanonicalLayoutRoom[],
  floorIndex: number,
): LevelObject {
  const center = roomCenter(room, metrics);
  const from = sourceRooms[shortcut.rooms[0]];
  const to = sourceRooms[shortcut.rooms[1]];
  return editorObjectBase({
    id: shortcut.id || `canonical-shortcut-${shortcut.floor}`, type: 'door',
    name: 'Штатный запертый шорткат', x: shortcut.world_x - center.x, y: 0,
    z: shortcut.world_z - center.z, rotation: 0, scale: { x: 1, y: 1, z: 1 },
    variant: 'locked-shortcut', locked: shortcut.locked, opensFrom: shortcut.opens_from,
    fromRoomId: from ? editorRoomId(floorIndex, sourceRooms.indexOf(from)) : undefined,
    toRoomId: to ? editorRoomId(floorIndex, sourceRooms.indexOf(to)) : undefined,
    collidable: true, enabled: true,
  });
}

function createEditorRoom(source: CanonicalLayoutRoom, floorIndex: number, index: number): LevelRoom {
  return {
    id: editorRoomId(floorIndex, index), name: `Канон P${floorIndex + 1} · комната ${index + 1}`,
    c: source.col, r: source.row, kind: index === 0 && floorIndex === 0 ? 'start' : 'room',
    enemies: '—', items: '—', grid: source.grid.map(row => row.map(cell => cell ? 1 : 0)),
    doors: { north: false, east: false, south: false, west: false },
    doorCells: { north: [], east: [], south: [], west: [] }, objects: [],
  };
}

function connectCanonicalRooms(sourceRooms: CanonicalLayoutRoom[], editorRooms: LevelRoom[]): [string, string][] {
  const byPosition = new Map(editorRooms.map(room => [`${room.c},${room.r}`, room]));
  const sourceByPosition = new Map(sourceRooms.map(room => [`${room.col},${room.row}`, room]));
  const edges: [string, string][] = [];
  editorRooms.forEach(room => {
    const source = sourceByPosition.get(`${room.c},${room.r}`);
    const eastSource = sourceByPosition.get(`${room.c + 1},${room.r}`);
    const southSource = sourceByPosition.get(`${room.c},${room.r + 1}`);
    const east = byPosition.get(`${room.c + 1},${room.r}`);
    const south = byPosition.get(`${room.c},${room.r + 1}`);
    if (source && eastSource && east && canonicalRoomHasOpening(source, eastSource, 'east')) {
      room.doors.east = true; east.doors.west = true;
      for (let z = 0; z < 9; z++) if (source.grid[z]?.[8] === 0 && eastSource.grid[z]?.[0] === 0) {
        room.doorCells!.east.push(z); east.doorCells!.west.push(z);
      }
      edges.push([room.id, east.id]);
    }
    if (source && southSource && south && canonicalRoomHasOpening(source, southSource, 'south')) {
      room.doors.south = true; south.doors.north = true;
      for (let x = 0; x < 9; x++) if (source.grid[8]?.[x] === 0 && southSource.grid[0]?.[x] === 0) {
        room.doorCells!.south.push(x); south.doorCells!.north.push(x);
      }
      edges.push([room.id, south.id]);
    }
  });
  return edges;
}

function canonicalLayoutToEditorState(
  layout: CanonicalLayout,
  stageButtons: EditorButton[] = DEFAULT_STAGE_BUTTONS,
  kindButtons: EditorButton[] = DEFAULT_KIND_BUTTONS,
): CanonicalEditorState {
  if (layout.schema !== 'bb-dungeon-layout/1' || !Array.isArray(layout.rooms) || layout.rooms.length < 2) {
    throw new Error('Неверный формат штатного layout.');
  }
  const metrics = canonicalMetrics(layout);
  const sourceLayers = layout.rooms.slice(0, 2);
  const floors = sourceLayers.map((sourceRooms, floorIndex): LevelFloor => {
    const rooms = sourceRooms.map((source, index) => createEditorRoom(source, floorIndex, index));
    return {
      id: floorIndex ? 'f1' : 'base', title: `ШТАТНЫЙ КАНОН · ЭТАЖ ${floorIndex + 1}`,
      stage: floorIndex + 1, stageName: 'ИГРОВОЙ LAYOUT · РЕДАКТИРУЕМАЯ КОПИЯ',
      cx: 800, cy: 1280 - floorIndex * 240, color: floorIndex ? '#4b754f' : '#376376',
      edge: floorIndex ? '#acd492' : '#8ec3d5',
      description: 'Импортированная копия реальной клеточной геометрии Паучьего замка. Штатные P1/P2 не изменяются.',
      rooms, edges: connectCanonicalRooms(sourceRooms, rooms),
    };
  });
  const addObject = (floorIndex: number, sourceRoom: CanonicalLayoutRoom, object: LevelObject): void => {
    const room = floors[floorIndex].rooms.find(candidate => candidate.c === sourceRoom.col && candidate.r === sourceRoom.row);
    if (room) room.objects.push(object);
  };
  (layout.staircases || []).forEach((stair, index) => {
    const sourceRoom = canonicalRoomAt(sourceLayers[0], stair.x, stair.z, metrics);
    if (sourceRoom) addObject(0, sourceRoom, staircaseToEditorObject(stair, sourceRoom, metrics, index));
  });
  if (layout.lift && Number.isFinite(layout.lift.x) && Number.isFinite(layout.lift.z)) {
    const sourceRoom = canonicalRoomAt(sourceLayers[0], layout.lift.x, layout.lift.z, metrics);
    if (sourceRoom) addObject(0, sourceRoom, liftToEditorObject(layout.lift, sourceRoom, metrics));
  }
  (layout.shortcuts || []).forEach((shortcut, index) => {
    const floorIndex = shortcut.floor === 1 ? 1 : 0;
    const sourceRooms = sourceLayers[floorIndex];
    const sourceRoom = sourceRooms && canonicalRoomAt(sourceRooms, shortcut.world_x, shortcut.world_z, metrics);
    if (sourceRoom) addObject(floorIndex, sourceRoom, shortcutToEditorObject(shortcut, sourceRoom, metrics, sourceRooms, floorIndex));
  });
  return {
    version: 1, sourceLayout: 'spider-castle-canonical',
    stageButtons: stageButtons.map(button => ({ ...button })), kindButtons: kindButtons.map(button => ({ ...button })),
    floors, wings: [],
  };
}
