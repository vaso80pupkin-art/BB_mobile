type GameEditorState = import('./level-editor').EditorState;
type GameLevelRoom = import('./level-editor').LevelRoom;
type GameLevelObject = import('./level-editor').LevelObject;
type GameDoorCells = import('./level-editor').DoorCells;
declare function runtimeNormalizeLevelObject(object: unknown, index?: number): GameLevelObject;

type GameConnection = {
  target: string;
  type: 'normal' | 'shortcut' | 'lift' | string;
  isShortcut: boolean;
};

type GameRoom3D = {
  id: string;
  name: string;
  type: string;
  position: { x: number; y: number; z: number };
  size: { w: number; h: number; d: number };
  hasLantern: boolean;
  grid: number[][];
  doors: Record<string, boolean>;
  doorCells?: GameDoorCells;
  objects: GameLevelObject[];
  floorName: string;
  connections: GameConnection[];
};

interface GeneratedGameData {
  version: '1.0';
  exportedAt: string;
  rooms: GameRoom3D[];
}

function generateThreeJSDataTyped(editorState: GameEditorState): GeneratedGameData {
  const rooms3D: GameRoom3D[] = [];
  let floorIndex = 0;

  editorState.floors.forEach(floor => {
    floor.rooms.forEach(room => rooms3D.push(editorRoomToGameRoom(room, floor.title, floorIndex, false)));
    floorIndex += 1;
  });

  editorState.wings.forEach(wing => {
    const baseFloor = editorState.floors.find(floor => floor.stage === wing.stage) || editorState.floors[0];
    const floorIndexForWing = baseFloor ? editorState.floors.indexOf(baseFloor) : -1;
    const y = floorIndexForWing >= 0 ? floorIndexForWing * 12 : 0;
    wing.rooms.forEach(room => rooms3D.push(editorRoomToGameRoom(room, wing.title, floorIndexForWing, true, wing.shape, y)));
  });

  const roomMap = new Map(rooms3D.map(room => [room.id, room]));
  editorState.floors.forEach(floor => {
    floor.edges.forEach(edge => {
      const first = roomMap.get(edge[0]);
      const second = roomMap.get(edge[1]);
      if (!first || !second) return;
      const isShortcut = floor.id.includes('wing') || first.type === 'shortcut' || second.type === 'shortcut';
      addConnection(first, second, 'normal', isShortcut);
    });
  });

  editorState.wings.forEach(wing => {
    wing.edges.forEach(edge => {
      const first = roomMap.get(edge[0]);
      const second = roomMap.get(edge[1]);
      if (!first || !second) return;
      const isShortcut = wing.shortcuts.some(shortcut =>
        (shortcut[0] === edge[0] && shortcut[1] === edge[1]) ||
        (shortcut[1] === edge[0] && shortcut[0] === edge[1]),
      );
      addConnection(first, second, isShortcut ? 'shortcut' : 'normal', isShortcut);
    });
  });

  for (let index = 0; index < editorState.floors.length - 1; index += 1) {
    const currentFloor = editorState.floors[index];
    const nextFloor = editorState.floors[index + 1];
    const currentLift = currentFloor.rooms.find(room => room.kind === 'lift');
    const nextLift = nextFloor.rooms.find(room => room.kind === 'lift');
    if (!currentLift || !nextLift) continue;
    const first = roomMap.get(currentLift.id);
    const second = roomMap.get(nextLift.id);
    if (first && second) addConnection(first, second, 'lift', false);
  }

  return { version: '1.0', exportedAt: new Date().toISOString(), rooms: rooms3D };
}

function editorRoomToGameRoom(
  room: GameLevelRoom,
  floorName: string,
  floorIndex: number,
  isWing: boolean,
  shape?: 'east' | 'west' | string,
  wingY?: number,
): GameRoom3D {
  const x = isWing ? room.c * 15 + (shape === 'east' ? 40 : -40) : room.c * 15;
  const z = room.r * 15;
  return {
    id: room.id,
    name: room.name,
    type: room.kind === 'secret-dead' ? 'secret' : (room.kind || 'room'),
    position: { x, y: isWing ? wingY || 0 : floorIndex * 12, z },
    size: isWing ? { w: 10, h: 8, d: 10 } : { w: 12, h: 8, d: 12 },
    hasLantern: room.kind === 'lantern',
    grid: room.grid,
    doors: room.doors,
    doorCells: room.doorCells,
    objects: (room.objects || []).map((object, index) => runtimeNormalizeLevelObject(object, index)),
    floorName,
    connections: [],
  };
}

function addConnection(first: GameRoom3D, second: GameRoom3D, type: GameConnection['type'], isShortcut: boolean): void {
  first.connections.push({ target: second.id, type, isShortcut });
  second.connections.push({ target: first.id, type, isShortcut });
}
