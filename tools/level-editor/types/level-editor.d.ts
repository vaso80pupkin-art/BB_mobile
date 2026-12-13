export type DoorSide = 'north' | 'east' | 'south' | 'west';
export type RoomKind = 'room' | 'start' | 'lantern' | 'lift' | 'rope' | 'boss' | 'secret' | 'dead' | 'secret-dead' | 'shortcut';
export type LevelObjectType = 'enemy' | 'boss' | 'bat' | 'lantern' | 'chest' | 'item' | 'blood-puddle' | 'bench' | 'barrel' | 'crate' | 'door' | 'lever' | 'lift' | 'rope' | 'stair' | 'decoration';

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface DoorCells {
  north: number[];
  east: number[];
  south: number[];
  west: number[];
}

export interface LevelObject {
  id: string;
  type: LevelObjectType | string;
  name: string;
  x: number;
  y: number;
  z: number;
  rotation: number;
  scale: Vector3;
  variant: string;
  enemyType: string;
  amount: number;
  collidable: boolean;
  enabled: boolean;
  width?: number;
  depth?: number;
  run?: number;
  axis?: 'x' | 'z';
  lowerY?: number;
  upperY?: number;
  locked?: boolean;
  opensFrom?: string;
  fromRoomId?: string;
  toRoomId?: string;
  [property: string]: unknown;
}

export interface RoomGeometry {
  grid: number[][];
  doors: Record<DoorSide, boolean>;
  doorCells?: DoorCells;
  roomSize?: number;
}

export interface LevelRoom extends RoomGeometry {
  id: string;
  name: string;
  c: number;
  r: number;
  kind: RoomKind | string;
  enemies: string;
  items: string;
  objects: LevelObject[];
  cloneOf?: string;
  [property: string]: unknown;
}

export type RoomEdge = [string, string];

export interface LevelFloor {
  id: string;
  title: string;
  stage: number;
  stageName: string;
  cx: number;
  cy: number;
  color: string;
  edge: string;
  description: string;
  rooms: LevelRoom[];
  edges: RoomEdge[];
}

export interface LevelWing extends Omit<LevelFloor, 'stageName'> {
  shape: 'east' | 'west' | string;
  shortcuts: RoomEdge[];
}

export interface EditorButton {
  key: string;
  label: string;
}

export interface EditorState {
  version: number;
  sourceLayout?: string;
  stageButtons: EditorButton[];
  kindButtons: EditorButton[];
  floors: LevelFloor[];
  wings: LevelWing[];
}

export interface CanonicalLayoutWorld {
  origin_x: number;
  origin_z: number;
  cell_size: number;
  room_size: number;
  room_cols?: number;
}

export interface CanonicalLayout {
  schema: 'bb-dungeon-layout/1';
  world: CanonicalLayoutWorld;
  rooms: Array<Array<{ col: number; row: number; grid: number[][] }>>;
  staircases?: Array<Record<string, unknown>>;
  lift?: Record<string, unknown>;
  shortcuts?: Array<Record<string, unknown>>;
  [property: string]: unknown;
}
