"use strict";
const RUNTIME_DOOR_SIDES = ['north', 'east', 'south', 'west'];
const RUNTIME_DEFAULT_LEVEL_OBJECT = {
    id: 'object-default', type: 'decoration', name: 'Новый объект',
    x: 0, y: 0, z: 0, rotation: 0, scale: { x: 1, y: 1, z: 1 },
    variant: 'default', enemyType: '', amount: 1, collidable: false, enabled: true, locked: false,
};
function runtimeFiniteOr(value, fallback) {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}
function runtimeNormalizeLevelObject(object, index = 0) {
    const source = object && typeof object === 'object' ? object : {};
    const scale = source.scale ?? {};
    return {
        ...RUNTIME_DEFAULT_LEVEL_OBJECT, ...source,
        id: typeof source.id === 'string' && source.id ? source.id : `object-${index}`,
        x: runtimeFiniteOr(source.x, 0), y: runtimeFiniteOr(source.y, 0), z: runtimeFiniteOr(source.z, 0),
        rotation: runtimeFiniteOr(source.rotation, 0),
        scale: { x: runtimeFiniteOr(scale.x, 1), y: runtimeFiniteOr(scale.y, 1), z: runtimeFiniteOr(scale.z, 1) },
    };
}
function runtimeRoomObjects(room) {
    if (!Array.isArray(room.objects))
        room.objects = [];
    room.objects = room.objects.map(runtimeNormalizeLevelObject);
    return room.objects;
}
function runtimeDefaultRoomGrid() {
    return Array.from({ length: 9 }, (_, z) => Array.from({ length: 9 }, (_, x) => (x === 0 || z === 0 || x === 8 || z === 8 ? 1 : 0)));
}
function runtimeEnsureRoomGeometry(room) {
    if (!Array.isArray(room.grid) || room.grid.length !== 9 || room.grid.some(row => !Array.isArray(row) || row.length !== 9)) {
        room.grid = runtimeDefaultRoomGrid();
    }
    room.grid = room.grid.map(row => row.map(cell => cell ? 1 : 0));
    room.doors = room.doors ?? { north: false, east: false, south: false, west: false };
    for (const side of RUNTIME_DOOR_SIDES)
        room.doors[side] = Boolean(room.doors[side]);
    if (room.doorCells) {
        for (const side of RUNTIME_DOOR_SIDES) {
            const values = room.doorCells[side];
            room.doorCells[side] = Array.isArray(values)
                ? [...new Set(values.filter(index => Number.isInteger(index) && index >= 0 && index < 9))]
                : [];
        }
    }
    return room;
}
const LevelEditorTypedModel = {
    normalizeLevelObject: runtimeNormalizeLevelObject,
    roomObjects: runtimeRoomObjects,
    defaultRoomGrid: runtimeDefaultRoomGrid,
    ensureRoomGeometry: runtimeEnsureRoomGeometry,
};
const DEFAULT_STAGE_BUTTONS = [
    { key: 'all', label: 'Вся карта' }, { key: '1', label: 'Этап 1' },
    { key: '2', label: 'Этап 2' }, { key: '3', label: 'Этап 3' },
    { key: '4', label: 'Этап 4' }, { key: 'final', label: 'Финал' },
];
const DEFAULT_KIND_BUTTONS = [
    { key: 'all', label: 'Все типы' }, { key: 'secret', label: 'Секреты' },
    { key: 'shortcut', label: 'Шорткаты' }, { key: 'boss', label: 'Боссы' },
];
function canonicalMetrics(layout) {
    const world = layout.world;
    return {
        originX: Number.isFinite(world.origin_x) ? world.origin_x : -135,
        originZ: Number.isFinite(world.origin_z) ? world.origin_z : -54,
        roomSize: (Number.isFinite(world.cell_size) ? world.cell_size : 6) *
            (Number.isFinite(world.room_size) ? world.room_size : 9),
    };
}
function canonicalRoomHasOpening(a, b, side) {
    if (side === 'east')
        return a.grid.some((row, z) => row[8] === 0 && b.grid[z]?.[0] === 0);
    if (side === 'south')
        return a.grid[8]?.some((cell, x) => cell === 0 && b.grid[0]?.[x] === 0) ?? false;
    return false;
}
function canonicalRoomAt(rooms, x, z, metrics) {
    const c = Math.floor((x - metrics.originX) / metrics.roomSize);
    const r = Math.floor((z - metrics.originZ) / metrics.roomSize);
    return rooms.find(room => room.col === c && room.row === r) ?? null;
}
function roomCenter(room, metrics) {
    return {
        x: metrics.originX + room.col * metrics.roomSize + metrics.roomSize / 2,
        z: metrics.originZ + room.row * metrics.roomSize + metrics.roomSize / 2,
    };
}
function editorRoomId(floorIndex, index) {
    return `canonical-p${floorIndex + 1}-${index}`;
}
function editorObjectBase(object) {
    return {
        id: object.id || 'canonical-object', type: object.type || 'decoration',
        name: object.name || 'Штатный объект', x: object.x || 0, y: object.y || 0, z: object.z || 0,
        rotation: object.rotation || 0, scale: object.scale || { x: 1, y: 1, z: 1 },
        variant: object.variant || 'default', enemyType: object.enemyType || '', amount: object.amount || 1,
        collidable: object.collidable ?? false, enabled: object.enabled ?? true, ...object,
    };
}
function staircaseToEditorObject(stair, room, metrics, index) {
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
function liftToEditorObject(lift, room, metrics) {
    const center = roomCenter(room, metrics);
    return editorObjectBase({
        id: 'canonical-lift', type: 'lift', name: 'Штатный лифт Паучьего замка',
        x: lift.x - center.x, y: lift.lower_y, z: lift.z - center.z,
        rotation: 0, scale: { x: 1, y: 1, z: 1 }, variant: 'canonical', width: 4.8,
        lowerY: lift.lower_y, upperY: lift.upper_y, collidable: true, enabled: true,
    });
}
function shortcutToEditorObject(shortcut, room, metrics, sourceRooms, floorIndex) {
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
function createEditorRoom(source, floorIndex, index) {
    return {
        id: editorRoomId(floorIndex, index), name: `Канон P${floorIndex + 1} · комната ${index + 1}`,
        c: source.col, r: source.row, kind: index === 0 && floorIndex === 0 ? 'start' : 'room',
        enemies: '—', items: '—', grid: source.grid.map(row => row.map(cell => cell ? 1 : 0)),
        doors: { north: false, east: false, south: false, west: false },
        doorCells: { north: [], east: [], south: [], west: [] }, objects: [],
    };
}
function connectCanonicalRooms(sourceRooms, editorRooms) {
    const byPosition = new Map(editorRooms.map(room => [`${room.c},${room.r}`, room]));
    const sourceByPosition = new Map(sourceRooms.map(room => [`${room.col},${room.row}`, room]));
    const edges = [];
    editorRooms.forEach(room => {
        const source = sourceByPosition.get(`${room.c},${room.r}`);
        const eastSource = sourceByPosition.get(`${room.c + 1},${room.r}`);
        const southSource = sourceByPosition.get(`${room.c},${room.r + 1}`);
        const east = byPosition.get(`${room.c + 1},${room.r}`);
        const south = byPosition.get(`${room.c},${room.r + 1}`);
        if (source && eastSource && east && canonicalRoomHasOpening(source, eastSource, 'east')) {
            room.doors.east = true;
            east.doors.west = true;
            for (let z = 0; z < 9; z++)
                if (source.grid[z]?.[8] === 0 && eastSource.grid[z]?.[0] === 0) {
                    room.doorCells.east.push(z);
                    east.doorCells.west.push(z);
                }
            edges.push([room.id, east.id]);
        }
        if (source && southSource && south && canonicalRoomHasOpening(source, southSource, 'south')) {
            room.doors.south = true;
            south.doors.north = true;
            for (let x = 0; x < 9; x++)
                if (source.grid[8]?.[x] === 0 && southSource.grid[0]?.[x] === 0) {
                    room.doorCells.south.push(x);
                    south.doorCells.north.push(x);
                }
            edges.push([room.id, south.id]);
        }
    });
    return edges;
}
function canonicalLayoutToEditorState(layout, stageButtons = DEFAULT_STAGE_BUTTONS, kindButtons = DEFAULT_KIND_BUTTONS) {
    if (layout.schema !== 'bb-dungeon-layout/1' || !Array.isArray(layout.rooms) || layout.rooms.length < 2) {
        throw new Error('Неверный формат штатного layout.');
    }
    const metrics = canonicalMetrics(layout);
    const sourceLayers = layout.rooms.slice(0, 2);
    const floors = sourceLayers.map((sourceRooms, floorIndex) => {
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
    const addObject = (floorIndex, sourceRoom, object) => {
        const room = floors[floorIndex].rooms.find(candidate => candidate.c === sourceRoom.col && candidate.r === sourceRoom.row);
        if (room)
            room.objects.push(object);
    };
    (layout.staircases || []).forEach((stair, index) => {
        const sourceRoom = canonicalRoomAt(sourceLayers[0], stair.x, stair.z, metrics);
        if (sourceRoom)
            addObject(0, sourceRoom, staircaseToEditorObject(stair, sourceRoom, metrics, index));
    });
    if (layout.lift && Number.isFinite(layout.lift.x) && Number.isFinite(layout.lift.z)) {
        const sourceRoom = canonicalRoomAt(sourceLayers[0], layout.lift.x, layout.lift.z, metrics);
        if (sourceRoom)
            addObject(0, sourceRoom, liftToEditorObject(layout.lift, sourceRoom, metrics));
    }
    (layout.shortcuts || []).forEach((shortcut, index) => {
        const floorIndex = shortcut.floor === 1 ? 1 : 0;
        const sourceRooms = sourceLayers[floorIndex];
        const sourceRoom = sourceRooms && canonicalRoomAt(sourceRooms, shortcut.world_x, shortcut.world_z, metrics);
        if (sourceRoom)
            addObject(floorIndex, sourceRoom, shortcutToEditorObject(shortcut, sourceRoom, metrics, sourceRooms, floorIndex));
    });
    return {
        version: 1, sourceLayout: 'spider-castle-canonical',
        stageButtons: stageButtons.map(button => ({ ...button })), kindButtons: kindButtons.map(button => ({ ...button })),
        floors, wings: [],
    };
}
function generateThreeJSDataTyped(editorState) {
    const rooms3D = [];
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
            if (!first || !second)
                return;
            const isShortcut = floor.id.includes('wing') || first.type === 'shortcut' || second.type === 'shortcut';
            addConnection(first, second, 'normal', isShortcut);
        });
    });
    editorState.wings.forEach(wing => {
        wing.edges.forEach(edge => {
            const first = roomMap.get(edge[0]);
            const second = roomMap.get(edge[1]);
            if (!first || !second)
                return;
            const isShortcut = wing.shortcuts.some(shortcut => (shortcut[0] === edge[0] && shortcut[1] === edge[1]) ||
                (shortcut[1] === edge[0] && shortcut[0] === edge[1]));
            addConnection(first, second, isShortcut ? 'shortcut' : 'normal', isShortcut);
        });
    });
    for (let index = 0; index < editorState.floors.length - 1; index += 1) {
        const currentFloor = editorState.floors[index];
        const nextFloor = editorState.floors[index + 1];
        const currentLift = currentFloor.rooms.find(room => room.kind === 'lift');
        const nextLift = nextFloor.rooms.find(room => room.kind === 'lift');
        if (!currentLift || !nextLift)
            continue;
        const first = roomMap.get(currentLift.id);
        const second = roomMap.get(nextLift.id);
        if (first && second)
            addConnection(first, second, 'lift', false);
    }
    return { version: '1.0', exportedAt: new Date().toISOString(), rooms: rooms3D };
}
function editorRoomToGameRoom(room, floorName, floorIndex, isWing, shape, wingY) {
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
function addConnection(first, second, type, isShortcut) {
    first.connections.push({ target: second.id, type, isShortcut });
    second.connections.push({ target: first.id, type, isShortcut });
}
function validationRoomSizeTyped(room, canonical) {
    return Number.isFinite(Number(room.roomSize)) && Number(room.roomSize) > 0
        ? Number(room.roomSize)
        : (canonical ? 54 : 18);
}
function validationFootprintTyped(room, object, canonical) {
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
    if (type === 'enemy') {
        width = 1.8;
        depth = 1.8;
    }
    else if (type === 'boss') {
        width = 3;
        depth = 3;
    }
    else if (type === 'bat') {
        width = 1.8;
        depth = 1.1;
    }
    else if (type === 'lantern') {
        width = 1.4;
        depth = 1.4;
    }
    else if (type === 'blood-puddle') {
        width = 3;
        depth = 3;
    }
    else if (type === 'bench') {
        width = 2.8;
        depth = 0.7;
    }
    else if (type === 'barrel') {
        width = 1.4;
        depth = 1.4;
    }
    else if (type === 'crate') {
        width = 1.5;
        depth = 1.5;
    }
    else if (type === 'item') {
        width = 1.2;
        depth = 1.2;
    }
    else if (type === 'door' && object.variant === 'locked-shortcut') {
        width = 5.6;
        depth = 0.35;
    }
    else if (type === 'stair') {
        const run = Math.max(2, Number(object.run) || 28);
        const stairWidth = Math.max(1, Number(object.width) || 4.8);
        const axis = object.axis || 'z';
        width = axis === 'x' ? run : stairWidth;
        depth = axis === 'z' ? run : stairWidth;
        if (axis === 'x')
            centerX += run * sx / 2;
        else
            centerZ += run * sz / 2;
        angle = 0;
    }
    else if (type === 'lift') {
        const liftWidth = Math.max(2, Number(object.width) || 4.8);
        width = liftWidth;
        depth = liftWidth;
    }
    else {
        width = Math.max(0.2, Number(object.width) || 2);
        depth = Math.max(0.2, Number(object.depth) || 2);
    }
    width *= sx;
    depth *= sz;
    if (amount > 1 && (type === 'enemy' || type === 'boss')) {
        width += 4;
        depth += 4;
    }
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
function validationRangesOverlapTyped(aMin, aMax, bMin, bMax) {
    return aMin < bMax - 0.01 && aMax > bMin + 0.01;
}
function validationObjectIntersectionsTyped(room, object, canonical) {
    if (!Array.isArray(room.grid) || room.grid.length !== 9 || object.enabled === false)
        return [];
    const box = validationFootprintTyped(room, object, canonical);
    const collidable = object.collidable !== false;
    const allowBoundary = box.type === 'door' || box.type === 'stair' || box.type === 'lift';
    const wallHits = [];
    const openingHits = [];
    for (let z = 0; z < 9; z += 1)
        for (let x = 0; x < 9; x += 1) {
            const minX = -box.size / 2 + x * box.cell;
            const maxX = minX + box.cell;
            const minZ = -box.size / 2 + z * box.cell;
            const maxZ = minZ + box.cell;
            if (!validationRangesOverlapTyped(box.minX, box.maxX, minX, maxX) || !validationRangesOverlapTyped(box.minZ, box.maxZ, minZ, maxZ))
                continue;
            if (room.grid[z][x] === 1)
                wallHits.push(`${x},${z}`);
            if ((z === 0 && room.doorCells?.north?.includes(x)) ||
                (x === 8 && room.doorCells?.east?.includes(z)) ||
                (z === 8 && room.doorCells?.south?.includes(x)) ||
                (x === 0 && room.doorCells?.west?.includes(z)))
                openingHits.push(`${x},${z}`);
        }
    const label = object.name || object.type || 'объект';
    const issues = [];
    if ((box.minX < -box.size / 2 - 0.05 || box.maxX > box.size / 2 + 0.05 || box.minZ < -box.size / 2 - 0.05 || box.maxZ > box.size / 2 + 0.05) && !allowBoundary) {
        issues.push({ kind: 'bounds', cells: [], box, collidable, label });
    }
    if (wallHits.length && !allowBoundary)
        issues.push({ kind: 'wall', cells: wallHits, box, collidable, label });
    if (openingHits.length && collidable && !allowBoundary)
        issues.push({ kind: 'opening', cells: openingHits, box, collidable, label });
    return issues;
}
function validationAdjacentDoorSidesTyped(a, b) {
    if (a.c + 1 === b.c && a.r === b.r)
        return ['east', 'west'];
    if (a.c - 1 === b.c && a.r === b.r)
        return ['west', 'east'];
    if (a.r + 1 === b.r && a.c === b.c)
        return ['south', 'north'];
    if (a.r - 1 === b.r && a.c === b.c)
        return ['north', 'south'];
    return null;
}
function validationDoorCellsForTyped(room, side) {
    return room.doorCells && Array.isArray(room.doorCells[side]) ? room.doorCells[side] : null;
}
function validationSameDoorCellsTyped(a, b) {
    return a.length === b.length && a.every(index => b.includes(index));
}
function validationRoomDoorStateTyped(room) {
    const result = { errors: [], warnings: [] };
    if (!room.doorCells || typeof room.doorCells !== 'object')
        return result;
    ['north', 'east', 'south', 'west'].forEach(side => {
        const cells = validationDoorCellsForTyped(room, side);
        if (!cells)
            return;
        if (new Set(cells).size !== cells.length)
            result.errors.push(`❌ В комнате "${room.name}" клетка точного прохода ${side} указана несколько раз.`);
        if (cells.length && !room.doors?.[side])
            result.errors.push(`❌ В комнате "${room.name}" есть клетки прохода ${side}, но сторона не отмечена как проём.`);
        if (room.doors?.[side] && !cells.length)
            result.warnings.push(`⚠️ В комнате "${room.name}" сторона ${side} отмечена как проём без точных клеток — используется старый формат.`);
    });
    return result;
}
function validationDoorConnectionsTyped(rooms, edges) {
    const result = { errors: [], warnings: [] };
    const byId = new Map(rooms.map(room => [room.id, room]));
    const edgeKeys = new Set(edges.map(edge => `${edge[0]}|${edge[1]}`).concat(edges.map(edge => `${edge[1]}|${edge[0]}`)));
    edges.forEach(edge => {
        const a = byId.get(edge[0]);
        const b = byId.get(edge[1]);
        if (!a || !b)
            return;
        const sides = validationAdjacentDoorSidesTyped(a, b);
        if (!sides)
            return;
        const [sideA, sideB] = sides;
        const cellsA = validationDoorCellsForTyped(a, sideA);
        const cellsB = validationDoorCellsForTyped(b, sideB);
        if (cellsA && cellsB) {
            if (!validationSameDoorCellsTyped(cellsA, cellsB))
                result.errors.push(`❌ Проход между «${a.name}» (${sideA}) и «${b.name}» (${sideB}) несимметричен: клетки должны совпадать.`);
            if (!cellsA.length && !cellsB.length)
                result.errors.push(`❌ Связанные соседние комнаты «${a.name}» и «${b.name}» не имеют ни одной клетки прохода.`);
        }
        else if (cellsA || cellsB) {
            result.warnings.push(`⚠️ Связь «${a.name} — ${b.name}» использует смешанный формат точных проходов: у обеих комнат должны быть doorCells.`);
        }
        if (a.doors && b.doors && a.doors[sideA] !== b.doors[sideB])
            result.errors.push(`❌ Стороны прохода «${a.name}» (${sideA}) и «${b.name}» (${sideB}) имеют разные значения проёма.`);
    });
    rooms.forEach((a, index) => rooms.slice(index + 1).forEach(b => {
        const sides = validationAdjacentDoorSidesTyped(a, b);
        if (!sides)
            return;
        const [sideA, sideB] = sides;
        const cellsA = validationDoorCellsForTyped(a, sideA);
        const cellsB = validationDoorCellsForTyped(b, sideB);
        if (!cellsA || !cellsB || (!cellsA.length && !cellsB.length))
            return;
        if (!validationSameDoorCellsTyped(cellsA, cellsB))
            return;
        if (!edgeKeys.has(`${a.id}|${b.id}`))
            result.warnings.push(`⚠️ У соседних комнат «${a.name}» и «${b.name}» есть совпадающий физический проход, но нет связи в графе.`);
    }));
    return result;
}
function validationTopologyTyped(rooms, edges) {
    const result = { errors: [], warnings: [] };
    const roomIds = new Set(rooms.map(room => room.id));
    rooms.forEach(room => {
        if (room.kind === 'start')
            return;
        const hasConnection = edges.some(edge => edge[0] === room.id || edge[1] === room.id);
        if (!hasConnection)
            result.errors.push(`❌ Комната "${room.name}" (${String(room.floorName || '')}) не имеет ни одной связи!`);
    });
    edges.forEach(edge => {
        if (!roomIds.has(edge[0]))
            result.errors.push(`❌ Связь ссылается на несуществующую комнату: ${edge[0]}`);
        if (!roomIds.has(edge[1]))
            result.errors.push(`❌ Связь ссылается на несуществующую комнату: ${edge[1]}`);
    });
    rooms.forEach(room => {
        if (room.kind !== 'secret' && room.kind !== 'secret-dead')
            return;
        const hasConnection = edges.some(edge => edge[0] === room.id || edge[1] === room.id);
        if (!hasConnection)
            result.warnings.push(`⚠️ Секретная комната "${room.name}" полностью оторвана от карты.`);
    });
    const adjacency = new Map();
    rooms.forEach(room => adjacency.set(room.id, new Set()));
    edges.forEach(edge => {
        if (!adjacency.has(edge[0]) || !adjacency.has(edge[1]))
            return;
        adjacency.get(edge[0])?.add(edge[1]);
        adjacency.get(edge[1])?.add(edge[0]);
    });
    const starts = rooms.filter(room => room.kind === 'start').map(room => room.id);
    if (!starts.length && rooms.length) {
        result.warnings.push('⚠️ На карте не указана стартовая комната, поэтому достижимость маршрута не проверена.');
    }
    else {
        const reachable = new Set();
        const queue = [...starts];
        while (queue.length) {
            const roomId = queue.shift();
            if (reachable.has(roomId))
                continue;
            reachable.add(roomId);
            adjacency.get(roomId)?.forEach(nextId => { if (!reachable.has(nextId))
                queue.push(nextId); });
        }
        rooms.forEach(room => {
            if (reachable.has(room.id) || room.kind === 'secret' || room.kind === 'secret-dead')
                return;
            result.errors.push(`❌ Комната "${room.name}" (${String(room.floorName || '')}) недостижима от стартовой комнаты.`);
        });
    }
    return result;
}
const PLAYABILITY_EVENT_TYPES = new Set(['chest', 'lever', 'item', 'door', 'lift', 'rope', 'stair']);
const PLAYABILITY_ALLOWED_DEAD_END_KINDS = new Set(['dead', 'secret', 'secret-dead', 'boss', 'shortcut']);
function playabilityTargetIds(object) {
    return [...(typeof object.targetObjectId === 'string' ? [object.targetObjectId] : []), ...(Array.isArray(object.targetObjectIds) ? object.targetObjectIds : [])]
        .map(targetId => typeof targetId === 'string' ? targetId.trim() : '')
        .filter((targetId, index, all) => !!targetId && all.indexOf(targetId) === index);
}
function playabilityRequirementIds(object) {
    return (Array.isArray(object.requiresObjectIds) ? object.requiresObjectIds : [])
        .map(requiredId => typeof requiredId === 'string' ? requiredId.trim() : '')
        .filter((requiredId, index, all) => !!requiredId && all.indexOf(requiredId) === index);
}
function playabilityAlternativeRequirementIds(object) {
    return (Array.isArray(object.requiresAnyObjectIds) ? object.requiresAnyObjectIds : [])
        .map(requiredId => typeof requiredId === 'string' ? requiredId.trim() : '')
        .filter((requiredId, index, all) => !!requiredId && all.indexOf(requiredId) === index);
}
function playabilityAlternativeRequirementCount(object, ids) {
    const count = Number.isInteger(Number(object.requiresAnyCount)) ? Number(object.requiresAnyCount) : 1;
    return Math.max(1, Math.min(ids.length || 1, count));
}
function playabilityObjectLabel(object, room) {
    return `"${object.name || object.id}" в комнате "${room.name}"`;
}
function validationPlayabilityTyped(rooms, edges) {
    const result = { errors: [], warnings: [] };
    const adjacency = new Map();
    const objectEntries = new Map();
    rooms.forEach(room => {
        adjacency.set(room.id, new Set());
        (room.objects || []).forEach(object => {
            if (object.id && !objectEntries.has(object.id))
                objectEntries.set(object.id, { room, object });
        });
    });
    edges.forEach(edge => {
        if (!adjacency.has(edge[0]) || !adjacency.has(edge[1]))
            return;
        adjacency.get(edge[0])?.add(edge[1]);
        adjacency.get(edge[1])?.add(edge[0]);
    });
    rooms.forEach(room => {
        if (adjacency.get(room.id)?.size !== 1)
            return;
        const kind = String(room.kind || 'room');
        const suffix = PLAYABILITY_ALLOWED_DEAD_END_KINDS.has(kind)
            ? ` Тип комнаты "${kind}" допускает намеренный тупик.`
            : ' Проверьте, предусмотрен ли из него выход или это намеренный тупик.';
        result.warnings.push(`⚠️ Возможный тупик: комната "${room.name}" имеет только одну связь.${suffix}`);
    });
    const starts = rooms.filter(room => room.kind === 'start').map(room => room.id);
    if (starts.length) {
        const reachable = new Set();
        const queue = [...starts];
        while (queue.length) {
            const roomId = queue.shift();
            if (reachable.has(roomId))
                continue;
            reachable.add(roomId);
            adjacency.get(roomId)?.forEach(nextId => { if (!reachable.has(nextId))
                queue.push(nextId); });
        }
        rooms.forEach(room => {
            if (!reachable.has(room.id) && !['secret', 'secret-dead'].includes(String(room.kind || ''))) {
                result.errors.push(`❌ Маршрут не может достичь комнаты "${room.name}" от стартовой комнаты.`);
            }
        });
    }
    const completed = new Set();
    const unlockedByLever = new Set();
    const possibleControllers = new Map();
    objectEntries.forEach(({ object }) => {
        if (object.type !== 'lever')
            return;
        playabilityTargetIds(object).forEach(targetId => {
            const controllers = possibleControllers.get(targetId) || [];
            controllers.push(object.id);
            possibleControllers.set(targetId, controllers);
        });
    });
    const simulatedReachable = new Set(rooms.filter(room => room.kind === 'start').map(room => room.id));
    const simulatedCompleted = new Set();
    const simulatedUnlocked = new Set();
    const edgeGateIds = (firstId, secondId) => [...objectEntries.entries()]
        .filter(([, entry]) => {
        const object = entry.object;
        if (object.type !== 'door' && object.variant !== 'locked-shortcut')
            return false;
        return (object.fromRoomId === firstId && object.toRoomId === secondId) ||
            (object.fromRoomId === secondId && object.toRoomId === firstId);
    })
        .map(([objectId]) => objectId);
    const simulationCanUseObject = (object) => {
        if (!playabilityRequirementIds(object).every(requiredId => simulatedCompleted.has(requiredId)))
            return false;
        const alternativeIds = playabilityAlternativeRequirementIds(object);
        const alternativeCount = playabilityAlternativeRequirementCount(object, alternativeIds);
        if (alternativeIds.length && alternativeIds.filter(requiredId => simulatedCompleted.has(requiredId)).length < alternativeCount)
            return false;
        const lockedDoorOrTravel = object.locked === true && (object.type === 'door' || object.type === 'lift' || object.variant === 'locked-shortcut');
        return !lockedDoorOrTravel || simulatedUnlocked.has(object.id);
    };
    let simulationChanged = true;
    while (simulationChanged && simulatedReachable.size) {
        simulationChanged = false;
        objectEntries.forEach(({ room, object }) => {
            if (!simulatedReachable.has(room.id) || simulatedCompleted.has(object.id) || !PLAYABILITY_EVENT_TYPES.has(String(object.type || '')))
                return;
            if (!simulationCanUseObject(object))
                return;
            simulatedCompleted.add(object.id);
            if (object.type === 'lever')
                playabilityTargetIds(object).forEach(targetId => simulatedUnlocked.add(targetId));
            simulationChanged = true;
        });
        edges.forEach(edge => {
            const firstReachable = simulatedReachable.has(edge[0]);
            const secondReachable = simulatedReachable.has(edge[1]);
            if (firstReachable === secondReachable)
                return;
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
            if (simulatedReachable.has(room.id) || ['secret', 'secret-dead'].includes(String(room.kind || '')))
                return;
            result.errors.push(`❌ Полное прохождение останавливается: комната "${room.name}" не достигается после выполнения доступных событий.`);
        });
    }
    let changed = true;
    while (changed) {
        changed = false;
        objectEntries.forEach(({ object }) => {
            if (completed.has(object.id))
                return;
            const requirementsMet = playabilityRequirementIds(object).every(requiredId => completed.has(requiredId));
            if (!requirementsMet)
                return;
            const alternativeIds = playabilityAlternativeRequirementIds(object);
            const alternativeCount = playabilityAlternativeRequirementCount(object, alternativeIds);
            if (alternativeIds.length && alternativeIds.filter(requiredId => completed.has(requiredId)).length < alternativeCount)
                return;
            const isLockedDoorOrTravel = object.locked === true && (object.type === 'door' || object.type === 'lift' || object.variant === 'locked-shortcut');
            if (isLockedDoorOrTravel && !unlockedByLever.has(object.id))
                return;
            completed.add(object.id);
            if (object.type === 'lever')
                playabilityTargetIds(object).forEach(targetId => unlockedByLever.add(targetId));
            changed = true;
        });
    }
    const playableCompleted = simulatedReachable.size ? simulatedCompleted : completed;
    const playableUnlocked = simulatedReachable.size ? simulatedUnlocked : unlockedByLever;
    objectEntries.forEach(({ room, object }) => {
        if (!PLAYABILITY_EVENT_TYPES.has(String(object.type || '')) || playableCompleted.has(object.id))
            return;
        const unmet = playabilityRequirementIds(object).filter(requiredId => !playableCompleted.has(requiredId));
        const alternativeIds = playabilityAlternativeRequirementIds(object);
        const alternativeCount = playabilityAlternativeRequirementCount(object, alternativeIds);
        const alternativeMet = !alternativeIds.length || alternativeIds.filter(requiredId => playableCompleted.has(requiredId)).length >= alternativeCount;
        const isLockedDoorOrTravel = object.locked === true && (object.type === 'door' || object.type === 'lift' || object.variant === 'locked-shortcut');
        const controllers = possibleControllers.get(object.id) || [];
        if (isLockedDoorOrTravel && !playableUnlocked.has(object.id) && !controllers.length) {
            result.errors.push(`❌ Объект ${playabilityObjectLabel(object, room)} навсегда заблокирован: нет рычага, который его открывает.`);
        }
        else if ((unmet.length && unmet.every(requiredId => !objectEntries.has(requiredId) || !completed.has(requiredId))) || (alternativeIds.length && !alternativeMet && alternativeIds.filter(requiredId => !objectEntries.has(requiredId) || !completed.has(requiredId)).length >= alternativeIds.length - alternativeCount + 1)) {
            const details = [...unmet, ...(alternativeIds.length && !alternativeMet ? [`нужно ${alternativeCount} из: ${alternativeIds.join(', ')}`] : [])];
            result.errors.push(`❌ Объект ${playabilityObjectLabel(object, room)} невозможно выполнить: prerequisites не могут быть завершены (${details.join(', ')}).`);
        }
        else {
            result.warnings.push(`⚠️ Объект ${playabilityObjectLabel(object, room)} пока заблокирован; проверьте цепочку prerequisites.`);
        }
    });
    return result;
}
const FORMAT_DOOR_SIDES = ['north', 'east', 'south', 'west'];
function formatRecord(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
}
function formatName(room) { return String(room.name || 'Безымянная комната'); }
function formatObjectName(object, index) { return String(object.name || object.type || index); }
function formatFinite(value) { return Number.isFinite(Number(value)); }
function formatGridValid(grid) {
    return Array.isArray(grid) && grid.length === 9 && grid.every(row => Array.isArray(row) && row.length === 9 && row.every(cell => cell === 0 || cell === 1));
}
function formatDoorsValid(doors) {
    const record = formatRecord(doors);
    return !!record && FORMAT_DOOR_SIDES.every(side => record[side] === undefined || typeof record[side] === 'boolean');
}
function formatDoorCellsValid(doorCells) {
    const record = formatRecord(doorCells);
    return !!record && FORMAT_DOOR_SIDES.every(side => {
        const cells = record[side];
        return cells === undefined || (Array.isArray(cells) && cells.every(index => Number.isInteger(index) && index >= 0 && index <= 8));
    });
}
function validationFormatTyped(input) {
    const room = formatRecord(input);
    if (!room)
        return ['❌ Комната имеет неверный формат.'];
    const errors = [];
    const name = formatName(room);
    const grid = room.grid;
    if (grid !== undefined && !formatGridValid(grid))
        errors.push(`❌ Геометрия комнаты "${name}" должна быть сеткой 9×9 из пола и стен.`);
    if (room.doors !== undefined && !formatDoorsValid(room.doors))
        errors.push(`❌ У комнаты "${name}" неверно описаны дверные проёмы.`);
    if (room.doorCells !== undefined && !formatDoorCellsValid(room.doorCells))
        errors.push(`❌ У комнаты "${name}" неверно указаны клетки дверных проёмов.`);
    const cells = formatRecord(room.doorCells);
    if (cells && formatGridValid(grid)) {
        const boundary = { north: 0, south: 8, west: 0, east: 8 };
        FORMAT_DOOR_SIDES.forEach(side => {
            const sideCells = Array.isArray(cells[side]) ? cells[side] : [];
            sideCells.forEach(index => {
                const numericIndex = Number(index);
                const x = side === 'north' || side === 'south' ? numericIndex : boundary[side];
                const z = side === 'west' || side === 'east' ? numericIndex : boundary[side];
                if (grid[z]?.[x] !== 0)
                    errors.push(`❌ Проём ${side}, клетка ${numericIndex} в комнате "${name}" не является полом.`);
            });
        });
    }
    const objects = room.objects;
    if (objects !== undefined && !Array.isArray(objects))
        errors.push(`❌ Объекты комнаты "${name}" имеют неверный формат.`);
    if (Array.isArray(objects))
        objects.forEach((inputObject, index) => {
            const object = formatRecord(inputObject);
            if (!object || typeof object.type !== 'string' || !object.type)
                errors.push(`❌ Объект №${index + 1} в комнате "${name}" не имеет типа.`);
            ['x', 'y', 'z', 'rotation'].forEach(key => {
                if (object && object[key] !== undefined && !formatFinite(object[key]))
                    errors.push(`❌ Объект "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверную координату ${key}.`);
            });
            if (object?.targetObjectId !== undefined && typeof object.targetObjectId !== 'string')
                errors.push(`❌ Связь объекта "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверный targetObjectId.`);
            if (object?.targetObjectIds !== undefined && (!Array.isArray(object.targetObjectIds) || object.targetObjectIds.length > 16 || object.targetObjectIds.some(targetId => typeof targetId !== 'string')))
                errors.push(`❌ Связь объекта "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверный список targetObjectIds.`);
            if (object?.requiresObjectIds !== undefined && (!Array.isArray(object.requiresObjectIds) || object.requiresObjectIds.length > 16 || object.requiresObjectIds.some(requiredId => typeof requiredId !== 'string')))
                errors.push(`❌ Объект "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверный список requiresObjectIds.`);
            if (object?.requiresAnyObjectIds !== undefined && (!Array.isArray(object.requiresAnyObjectIds) || object.requiresAnyObjectIds.length > 16 || object.requiresAnyObjectIds.some(requiredId => typeof requiredId !== 'string')))
                errors.push(`❌ Объект "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверный список requiresAnyObjectIds.`);
            if (object?.requiresAnyCount !== undefined && (!formatFinite(object.requiresAnyCount) || !Number.isInteger(Number(object.requiresAnyCount)) || Number(object.requiresAnyCount) < 1 || Number(object.requiresAnyCount) > 16 || (Array.isArray(object.requiresAnyObjectIds) && Number(object.requiresAnyCount) > object.requiresAnyObjectIds.length)))
                errors.push(`❌ Объект "${object ? formatObjectName(object, index) : index}" в комнате "${name}" имеет неверное requiresAnyCount: нужно целое число от 1 до количества альтернатив.`);
            const scale = object && formatRecord(object.scale);
            ['x', 'y', 'z'].forEach(key => {
                if (scale && scale[key] !== undefined && (!formatFinite(scale[key]) || Number(scale[key]) <= 0))
                    errors.push(`❌ Масштаб объекта "${object ? formatObjectName(object, index) : index}" в комнате "${name}" по оси ${key} должен быть больше нуля.`);
            });
        });
    return errors;
}
function validationObjectLinksTyped(rooms) {
    const result = { errors: [], warnings: [], issues: [] };
    const objects = new Map();
    rooms.forEach(room => (room.objects || []).forEach(object => {
        if (!object.id)
            return;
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
            if (objects.has(requiredId))
                return;
            const message = `❌ Объект "${object.name || object.id}" в комнате "${room.name}" требует отсутствующий объект "${requiredId}".`;
            result.errors.push(message);
            result.issues.push({ roomId: room.id, objectId: object.id, message });
        });
        const alternativeRequiredIds = (Array.isArray(object.requiresAnyObjectIds) ? object.requiresAnyObjectIds : [])
            .map(requiredId => typeof requiredId === 'string' ? requiredId.trim() : '')
            .filter((requiredId, index, all) => !!requiredId && all.indexOf(requiredId) === index);
        alternativeRequiredIds.forEach(requiredId => {
            if (objects.has(requiredId))
                return;
            const message = `❌ Объект "${object.name || object.id}" в комнате "${room.name}" требует отсутствующий альтернативный объект "${requiredId}".`;
            result.errors.push(message);
            result.issues.push({ roomId: room.id, objectId: object.id, message });
        });
    }));
    const requirementGraph = new Map();
    objects.forEach(({ object }, objectId) => {
        const requiredIds = [...(Array.isArray(object.requiresObjectIds) ? object.requiresObjectIds : []), ...(Array.isArray(object.requiresAnyObjectIds) ? object.requiresAnyObjectIds : [])]
            .map(requiredId => typeof requiredId === 'string' ? requiredId.trim() : '')
            .filter((requiredId, index, all) => !!requiredId && objects.has(requiredId) && all.indexOf(requiredId) === index);
        requirementGraph.set(objectId, requiredIds);
    });
    const visited = new Set();
    const activePath = new Map();
    const reportedCycles = new Set();
    const visitRequirements = (objectId, path) => {
        const activeIndex = activePath.get(objectId);
        if (activeIndex !== undefined) {
            const cycle = [...path.slice(activeIndex), objectId];
            const cycleKey = [...cycle.slice(0, -1)].sort().join('|');
            if (reportedCycles.has(cycleKey))
                return;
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
        if (visited.has(objectId))
            return;
        activePath.set(objectId, path.length);
        (requirementGraph.get(objectId) || []).forEach(requiredId => visitRequirements(requiredId, [...path, objectId]));
        activePath.delete(objectId);
        visited.add(objectId);
    };
    objects.forEach((_, objectId) => visitRequirements(objectId, []));
    return result;
}
function previewRoomFactor(room) {
    return room.size.w / 54;
}
function previewObjectPlacement(room, object) {
    const factor = previewRoomFactor(room);
    return {
        factor,
        x: room.position.x + (object.x || 0) * factor,
        z: room.position.z + (object.z || 0) * factor,
        lower: room.position.y + (object.lowerY || 0) * factor,
        upper: room.position.y + (object.upperY || 17) * factor,
    };
}
function previewObjectPoint(room, object) {
    const placement = previewObjectPlacement(room, object);
    return {
        x: placement.x,
        y: room.position.y + ((Number(object.y) || 0) + 1.2) * placement.factor,
        z: placement.z,
    };
}
function previewConnectionPoint(room, target) {
    return {
        x: (room.position.x + target.position.x) / 2,
        y: (room.position.y + target.position.y) / 2 + 2,
        z: (room.position.z + target.position.z) / 2,
    };
}
function previewObjectVisualTyped(object) {
    const type = String(object.type || 'decoration');
    const amount = Math.max(1, Math.min(24, Math.floor(Number(object.amount) || 1)));
    const scaleX = Math.max(0.05, Number(object.scale?.x) || 1);
    const scaleZ = Math.max(0.05, Number(object.scale?.z) || 1);
    const defaults = {
        enemy: { kind: 'sphere', color: 0xd36b62, width: 1.2, depth: 1.2, height: 1.5, yOffset: 0.75, amount },
        boss: { kind: 'sphere', color: 0xf04f4f, width: 2.2, depth: 2.2, height: 2.8, yOffset: 1.4, amount },
        bat: { kind: 'sphere', color: 0x7f7898, width: 1.6, depth: 0.9, height: 0.45, yOffset: 2.2, amount },
        lantern: { kind: 'cylinder', color: 0xffd700, width: 0.55, depth: 0.55, height: 1.2, yOffset: 0.6, amount: 1 },
        chest: { kind: 'box', color: 0xb88b45, width: 1.4, depth: 0.9, height: 0.9, yOffset: 0.45, amount },
        item: { kind: 'marker', color: 0xe8d28a, width: 0.45, depth: 0.45, height: 0.9, yOffset: 0.75, amount },
        'blood-puddle': { kind: 'puddle', color: 0x8f1e2e, width: 2.1, depth: 1.6, height: 0.04, yOffset: 0.03, amount },
        bench: { kind: 'box', color: 0x76543d, width: 2.2, depth: 0.65, height: 0.7, yOffset: 0.35, amount },
        barrel: { kind: 'cylinder', color: 0x70452f, width: 1.1, depth: 1.1, height: 1.3, yOffset: 0.65, amount },
        crate: { kind: 'box', color: 0x86613f, width: 1.15, depth: 1.15, height: 1.15, yOffset: 0.575, amount },
        door: { kind: 'box', color: 0x60a5fa, width: 1.9, depth: 0.28, height: 2.2, yOffset: 1.1, amount: 1 },
        lever: { kind: 'cylinder', color: 0xe0ad59, width: 0.35, depth: 0.35, height: 1.1, yOffset: 0.55, amount: 1 },
        rope: { kind: 'cylinder', color: 0xeacb86, width: 0.28, depth: 0.28, height: 2.4, yOffset: 1.2, amount: 1 },
        decoration: { kind: 'box', color: 0x9aa0a6, width: 1.2, depth: 1.2, height: 1.2, yOffset: 0.6, amount },
    };
    const visual = { ...(defaults[type] || defaults.decoration) };
    visual.width *= scaleX;
    visual.depth *= scaleZ;
    visual.height *= Math.max(0.05, Number(object.scale?.y) || 1);
    return visual;
}
