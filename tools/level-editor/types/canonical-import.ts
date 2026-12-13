import type {
  CanonicalLayout,
  CanonicalLayoutRoom,
  CanonicalLift,
  CanonicalShortcut,
  CanonicalStaircase,
  DoorSide,
} from './level-editor';
import type { LevelObjectInput } from './model-helpers';

export interface CanonicalMetrics {
  originX: number;
  originZ: number;
  roomSize: number;
}

export function canonicalMetrics(layout: CanonicalLayout): CanonicalMetrics {
  const world = layout.world;
  return {
    originX: Number.isFinite(world.origin_x) ? world.origin_x : -135,
    originZ: Number.isFinite(world.origin_z) ? world.origin_z : -54,
    roomSize: (Number.isFinite(world.cell_size) ? world.cell_size : 6) *
      (Number.isFinite(world.room_size) ? world.room_size : 9),
  };
}

export function canonicalRoomHasOpening(
  a: CanonicalLayoutRoom,
  b: CanonicalLayoutRoom,
  side: DoorSide,
): boolean {
  if (side === 'east') return a.grid.some((row, z) => row[8] === 0 && b.grid[z]?.[0] === 0);
  if (side === 'south') return a.grid[8]?.some((cell, x) => cell === 0 && b.grid[0]?.[x] === 0) ?? false;
  return false;
}

export function canonicalRoomAt(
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

export function staircaseToEditorObject(
  stair: CanonicalStaircase,
  room: CanonicalLayoutRoom,
  metrics: CanonicalMetrics,
  index: number,
): LevelObjectInput {
  const center = roomCenter(room, metrics);
  return {
    id: stair.id || `canonical-stair-${index}`,
    type: 'stair',
    name: `Штатная каменная лестница · ${stair.id || index + 1}`,
    x: stair.x - center.x,
    y: stair.lower_y,
    z: stair.z - center.z,
    rotation: stair.axis === 'x' ? 90 : 0,
    scale: { x: 1, y: 1, z: 1 },
    variant: 'stone',
    run: stair.run,
    width: stair.width,
    lowerY: stair.lower_y,
    upperY: stair.upper_y,
    axis: stair.axis,
    collidable: true,
    enabled: true,
  };
}

export function liftToEditorObject(
  lift: CanonicalLift,
  room: CanonicalLayoutRoom,
  metrics: CanonicalMetrics,
): LevelObjectInput {
  const center = roomCenter(room, metrics);
  return {
    id: 'canonical-lift',
    type: 'lift',
    name: 'Штатный лифт Паучьего замка',
    x: lift.x - center.x,
    y: lift.lower_y,
    z: lift.z - center.z,
    rotation: 0,
    scale: { x: 1, y: 1, z: 1 },
    variant: 'canonical',
    width: 4.8,
    lowerY: lift.lower_y,
    upperY: lift.upper_y,
    collidable: true,
    enabled: true,
  };
}

export function shortcutToEditorObject(
  shortcut: CanonicalShortcut,
  room: CanonicalLayoutRoom,
  metrics: CanonicalMetrics,
  sourceRooms: CanonicalLayoutRoom[],
  floorIndex: number,
): LevelObjectInput {
  const center = roomCenter(room, metrics);
  const from = sourceRooms[shortcut.rooms[0]];
  const to = sourceRooms[shortcut.rooms[1]];
  return {
    id: shortcut.id || `canonical-shortcut-${shortcut.floor}`,
    type: 'door',
    name: 'Штатный запертый шорткат',
    x: shortcut.world_x - center.x,
    y: 0,
    z: shortcut.world_z - center.z,
    rotation: 0,
    scale: { x: 1, y: 1, z: 1 },
    variant: 'locked-shortcut',
    locked: shortcut.locked,
    opensFrom: shortcut.opens_from,
    fromRoomId: from ? `canonical-p${floorIndex + 1}-${sourceRooms.indexOf(from)}` : undefined,
    toRoomId: to ? `canonical-p${floorIndex + 1}-${sourceRooms.indexOf(to)}` : undefined,
    collidable: true,
    enabled: true,
  };
}
