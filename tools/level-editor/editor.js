/* Сгенерировано tools/build.py. Правьте исходные модули, не этот файл. */
const ASSET_VERSION="chapel-wall-moon-20261217-1";

/* --- tools/level-editor/js/model-helpers-runtime.js --- */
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

;

/* --- tools/level-editor/js/data-model.js --- */
const NS='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id);
const svg=$('map');
const H='class="editor-highlight"';

/* ================= ДАННЫЕ ПО УМОЛЧАНИЮ ================= */
const SAFE=['Нет — безопасная зона','—'];

/* Объекты level design. Координаты x/z задаются относительно центра комнаты,
   y — относительно пола. Масштаб общий, но может быть разным по осям. */
const LEVEL_OBJECT_TYPES=[
  ['enemy','Враг'],['boss','Босс'],['bat','Летучие мыши'],['lantern','Фонарь'],
  ['chest','Сундук'],['item','Предмет'],['key','Ключ'],['trap','Ловушка'],['blood-puddle','Лужа крови'],
  ['bench','Скамейка'],['barrel','Бочка'],['crate','Ящик'],['door','Дверь/ворота'],
  ['lever','Рычаг'],['lift','Лифт'],['rope','Верёвочная лестница'],
  ['stair','Лестница'],['decoration','Декорация']
];
const DEFAULT_LEVEL_OBJECT={type:'decoration',name:'Новый объект',x:0,y:0,z:0,rotation:0,scale:{x:1,y:1,z:1},variant:'default',enemyType:'',amount:1,collidable:false,enabled:true};
function normalizeLevelObject(object,index=0){return LevelEditorTypedModel.normalizeLevelObject(object,index);}
function roomObjects(room){return LevelEditorTypedModel.roomObjects(room);}
function defaultRoomGrid(){return LevelEditorTypedModel.defaultRoomGrid();}
function ensureRoomGeometry(room){return LevelEditorTypedModel.ensureRoomGeometry(room);}

const RAW={
 floors:[
  {id:'base',title:'ЦОКОЛЬ',stage:1,stageName:'СТАРТ · ЭТАП 1',cx:800,cy:1280,color:'#376376',edge:'#8ec3d5',
   description:'Стартовая зона и первый фонарь. Центральная петля связывает вход, зал и переходы; короткий боковой коридор заканчивается тупиком.',
   rooms:[
    ['Вход',0,0,'start','2 заражённых горожанина (слабые, учат бою)','Ампула крови ×1'],
    ['Склеп',1,0,'room','3–4 крысы-падальщика из стен','Эхо крови ×2'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Руна/камень улучшения (редкий)'],
    ['Колодец',0,1,'room','2 горожанина с вилами у воды','Ртутные пули ×5'],
    ['Центр',1,1,'room','Гончая + 1–2 горожанина (первый «арена-бой»)','Ампула крови ×2'],
    ['Арсенал',2,1,'room','1 вооружённый горожанин-страж','Оружие 2-го типа или патроны ×10'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Лифт',1,2,'lift','Нет — механизм лифта','—'],
    ['Верёвочная',2,2,'rope','1 горожанина-часовой у лестницы','Эхо крови ×1']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]},

  {id:'f1',title:'1-Й ЭТАЖ',stage:1,stageName:'ЭТАП 1 · БОСС-ЗАТВОР',cx:800,cy:1040,color:'#4b754f',edge:'#acd492',
   description:'Первый этаж открывается из цоколя. Галерея и архив образуют обходную петлю; боссовая дверь закрывает только подъём к этапу 2.',
   rooms:[
    ['Подъём',0,0,'room','2 горожанина с факелами','Ампула крови ×1'],
    ['Галерея',1,0,'room','Волна: 3 горожанина с двух сторон','Ртутные пули ×5'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Редкая руна или ключ-артефакт'],
    ['Лифт',0,1,'lift','1 страж у рычага','—'],
    ['Двор',1,1,'room','Гончая ×2 + горожанин (развилка боя)','Эхо крови ×3'],
    ['Архив',2,1,'room','2 прокажённых из шкафов (засада)','Свиток/подсказка, ампула ×1'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Верёвочная',1,2,'rope','1 часовой','Ампула крови ×1'],
    ['Босс',2,2,'boss','Босс этажа + 0–2 приспешника','Награда: открывает подъём на 2-й этаж, много эха']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]},

  {id:'f2',title:'2-Й ЭТАЖ',stage:2,stageName:'ЭТАП 2 · ВОСТОЧНОЕ РАСШИРЕНИЕ',cx:800,cy:800,color:'#997348',edge:'#efc47b',
   description:'Внешняя зона уходит за восточную грань блока. Маршрут делает два поворота, обходит обрыв и возвращается зелёным шорткатом в основную петлю.',
   rooms:[
    ['Подъём',0,0,'room','2 горожанина-охотника','Ампула крови ×1'],
    ['Зал',1,0,'room','3 заражённых + 1 крепкий «элита»','Ртутные пули ×6'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Редкая руна'],
    ['Лифт',0,1,'lift','1 страж лифта','—'],
    ['Перекрёсток',1,1,'room','Гончие ×2 + звероподобный (развилка)','Эхо крови ×3'],
    ['Галерея',2,1,'room','2 вороны-падальщика + 1 горожанин','Ампула крови ×2'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Верёвочная',1,2,'rope','1 часовой','Эхо крови ×1'],
    ['Босс',2,2,'boss','Босс этажа + приспешники','Награда: подъём на 3-й этаж']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]},

  {id:'f3',title:'3-Й ЭТАЖ',stage:3,stageName:'ЭТАП 3 · ЗАПАДНОЕ ЗЕРКАЛО',cx:800,cy:560,color:'#66578b',edge:'#c1b1ee',
   description:'Внешняя зона зеркально перенесена на запад. Комнаты переходят в уступы и мост над разрывом; короткий проход возвращает к другому крылу основной петли.',
   rooms:[
    ['Подъём',0,0,'room','2 церковных стража','Ампула крови ×2'],
    ['Крыло',1,0,'room','3 стража + 1 жрец-заклинатель','Ртутные пули ×6'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Редкая руна/материал'],
    ['Лифт',0,1,'lift','1 страж лифта','—'],
    ['Круглый зал',1,1,'room','Круглый бой: 4 врага волнами','Эхо крови ×4'],
    ['Галерея',2,1,'room','2 жреца на балконах (дальний огонь)','Ампула крови ×2'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Верёвочная',1,2,'rope','1 часовой','Ампула крови ×1'],
    ['Босс',2,2,'boss','Босс этажа + 1–2 приспешника','Награда: подъём на 4-й этаж']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]},

  {id:'f4',title:'4-Й ЭТАЖ',stage:4,stageName:'ЭТАП 4 · ДВОЙНОЕ ЗЕРКАЛО',cx:800,cy:320,color:'#8c505c',edge:'#eeabb3',
   description:'На верхнем уровне добавлены две внешние ветви на противоположных сторонах основного блока. После босса 4-го этажа открывается отдельная арена финального босса.',
   rooms:[
    ['Подъём',0,0,'room','2 охотника-отступника','Ампула крови ×2'],
    ['Неф',1,0,'room','Длинный зал: 4 врага поочерёдно','Ртутные пули ×8'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Редкая руна высшего уровня'],
    ['Лифт',0,1,'lift','1 элитный страж','—'],
    ['Перекрёсток',1,1,'room','2 охотника + 1 кровавое чудовище','Эхо крови ×5'],
    ['Галерея',2,1,'room','3 элитных врага (самая плотная комната)','Ампула крови ×3'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Верёвочная',1,2,'rope','1 элитный часовой','Ампула крови ×1'],
    ['Босс 4',2,2,'boss','Босс 4-го этажа','Награда: открывает финальную арену']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]}
 ],

 wings:[
  {id:'wing2',stage:2,title:'ЭТАП 2 · ВОСТОК',cx:1300,cy:820,color:'#756293',edge:'#c3b4e6',shape:'east',
   rooms:[['Выход',0,0,'room','2 вороны + 1 горожанин','Ампула ×1'],
          ['Поворот',1,0,'room','Засада: 3 врага на повороте','Эхо крови ×2'],
          ['Мост',2,1,'room','1 страж моста (риск падения)','Ртутные пули ×4'],
          ['Уступ',1,2,'room','2 падальщика у обрыва','Редкая руна'],
          ['Шорткат',0,2,'shortcut','Нет — безопасный выход','Открытый шорткат, ампула ×1']],
   edges:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,3]],shortcuts:[[3,4]]},

  {id:'wing3',stage:3,title:'ЭТАП 3 · ЗАПАД',cx:305,cy:580,color:'#756293',edge:'#c3b4e6',shape:'west',
   rooms:[['Выход',2,0,'room','2 церковных стража','Ампула ×1'],
          ['Поворот',1,0,'room','Засада: 3 врага + жрец','Эхо крови ×3'],
          ['Мост',0,1,'room','Страж моста','Ртутные пули ×5'],
          ['Уступ',1,2,'room','2 жреца на уступе','Редкая руна'],
          ['Шорткат',2,2,'shortcut','Нет — безопасный выход','Открытый шорткат, ампула ×1']],
   edges:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,3]],shortcuts:[[3,4]]},

  {id:'wing4a',stage:4,title:'4 · СЕВЕРНОЕ КРЫЛО',cx:1265,cy:290,color:'#80648a',edge:'#d0b2dc',shape:'east',
   rooms:[['Склон',0,0,'room','2 охотника','Ампула ×2'],
          ['Поворот',1,0,'room','Засада: 3 элитных врага','Эхо крови ×4'],
          ['Мост',2,1,'room','Элитный страж моста','Ртутные пули ×6'],
          ['Шорткат',1,2,'shortcut','Нет — безопасный выход','Открытый шорткат, ампула ×1']],
   edges:[[0,1],[1,2],[1,3]],shortcuts:[[1,3]]},

  {id:'wing4b',stage:4,title:'4 · ЮЖНОЕ КРЫЛО',cx:305,cy:390,color:'#80648a',edge:'#d0b2dc',shape:'west',
   rooms:[['Порог',2,0,'room','2 охотника-отступника','Ампула ×2'],
          ['Развилка',1,0,'room','Развилка: 3 врага с разных сторон','Эхо крови ×4'],
          ['Уступ',0,1,'room','2 элитных на уступе','Редкая руна'],
          ['Шорткат',1,2,'shortcut','Нет — безопасный выход','Открытый шорткат, ампула ×1']],
   edges:[[0,1],[1,2],[1,3]],shortcuts:[[1,3]]}
 ]
};

/* ================= МОДЕЛЬ ================= */
let uidCounter=0;
function newRoomId(){
  const used=new Set();
  state.floors.forEach(f=>f.rooms.forEach(r=>used.add(r.id)));
  state.wings.forEach(w=>w.rooms.forEach(r=>used.add(r.id)));
  let id;do{id='r'+(++uidCounter);}while(used.has(id));
  return id;
}

function expand(raw){
  const st={
    version:1,
    stageButtons:[{key:'all',label:'Вся карта'},{key:'1',label:'Этап 1'},{key:'2',label:'Этап 2'},{key:'3',label:'Этап 3'},{key:'4',label:'Этап 4'},{key:'final',label:'Финал'}],
    kindButtons:[{key:'all',label:'Все типы'},{key:'secret',label:'Секреты'},{key:'shortcut',label:'Шорткаты'},{key:'boss',label:'Боссы'}],
    floors:[],wings:[]
  };
  raw.floors.forEach(f=>{
    const rooms=f.rooms.map((a,i)=>ensureRoomGeometry({id:f.id+'-'+i,name:a[0],c:a[1],r:a[2],kind:a[3]||'room',enemies:a[4]||'—',items:a[5]||'—',objects:[]}));
    st.floors.push({id:f.id,title:f.title,stage:f.stage,stageName:f.stageName,cx:f.cx,cy:f.cy,color:f.color,edge:f.edge,
      description:f.description,rooms:rooms,edges:f.edges.map(p=>[rooms[p[0]].id,rooms[p[1]].id])});
  });
  raw.wings.forEach(w=>{
    const rooms=w.rooms.map((a,i)=>ensureRoomGeometry({id:w.id+'-'+i,name:a[0],c:a[1],r:a[2],kind:a[3]||'room',enemies:a[4]||'—',items:a[5]||'—',objects:[]}));
    st.wings.push({id:w.id,stage:w.stage,title:w.title,cx:w.cx,cy:w.cy,color:w.color,edge:w.edge,shape:w.shape,rooms:rooms,
      edges:w.edges.map(p=>[rooms[p[0]].id,rooms[p[1]].id]),
      shortcuts:(w.shortcuts||[]).map(p=>[rooms[p[0]].id,rooms[p[1]].id])});
  });
  return st;
}
const defaultState=()=>expand(RAW);

const KIND_STYLE={
  'room':{fill:'#1d292e'},
  'start':{fill:'#2b3a33',stroke:'#9fd8b8'},
  'lantern':{fill:'#42391f',stroke:'#ffd17b'},
  'lift':{fill:'#1d292e',stroke:'#e7ece3'},
  'rope':{fill:'#2b2a1f',stroke:'#eacb86'},
  'boss':{fill:'#572f2b',stroke:'#f2a06c'},
  'secret':{fill:'#3a2844',stroke:'#d4a9e8'},
  'secret-dead':{fill:'#3a2844',stroke:'#d4a9e8'},
  'dead':{fill:'#3a2b28',stroke:'#e0a08a'},
  'shortcut':{fill:'#293c2d',stroke:'#a9d38f'}
};
const KINDS=[['room','Обычная комната'],['start','Старт'],['lantern','Фонарь возрождения'],['lift','Лифт'],
  ['rope','Верёвочная лестница'],['boss','Босс'],['secret','Секрет'],['dead','Тупик'],
  ['secret-dead','Секрет · тупик'],['shortcut','Шорткат']];
const kindNames={room:'обычная комната',lantern:'фонарь возрождения',lift:'лифт',rope:'верёвочная лестница',boss:'босс',
  start:'старт',secret:'секрет','secret-dead':'секрет · тупик',dead:'тупик',shortcut:'шорткат'};

;

/* --- tools/level-editor/js/state.js --- */
/* ================= СОСТОЯНИЕ ================= */
let state=defaultState();
let activeStage='all',activeKind='all';
let selection=null;
let multiSelection=[];
let editMode=false;
let justDragged=false;
const embeddedMode=new URLSearchParams(window.location.search).get('embedded')==='1'&&window.parent!==window;
const EDITOR_SLOT_PREFIX='bb-map-editor-slot-v1-P';
let embeddedSlot=1;
let STORAGE_KEY=embeddedMode?EDITOR_SLOT_PREFIX+'1':'bb-map-editor-v1';
let BACKUP_KEY=STORAGE_KEY+'-backup';
let VERSIONS_KEY=STORAGE_KEY+'-versions';
let lastSavedStateJSON='';
const HISTORY_LIMIT=80;
let undoHistory=[],redoHistory=[];
let historyApplying=false,historyInputBaseline=null;

function cloneEditorState(value){return JSON.parse(JSON.stringify(value));}
function historyStateJSON(){return JSON.stringify(state);}
function updateHistoryControls(){
  const undo=$('undo-btn'),redo=$('redo-btn');
  if(undo){undo.disabled=undoHistory.length===0;undo.title=undo.disabled?'Нет изменений для отмены':'Отменить последнее изменение (Ctrl+Z)';}
  if(redo){redo.disabled=redoHistory.length===0;redo.title=redo.disabled?'Нет отменённых изменений':'Повторить отменённое изменение (Ctrl+Y)';}
}
function resetHistory(){undoHistory=[];redoHistory=[];historyInputBaseline=null;updateHistoryControls();}
function captureHistory(){
  if(historyApplying)return;
  const snapshot=historyStateJSON();
  if(undoHistory[undoHistory.length-1]===snapshot)return;
  undoHistory.push(snapshot);
  if(undoHistory.length>HISTORY_LIMIT)undoHistory.shift();
  redoHistory=[];updateHistoryControls();
}
function discardLastHistorySnapshot(snapshot){
  if(snapshot&&undoHistory[undoHistory.length-1]===snapshot)undoHistory.pop();
  updateHistoryControls();
}
function restoreHistorySnapshot(snapshot,source){
  historyApplying=true;
  try{
    state=cloneEditorState(JSON.parse(snapshot));
    renderEditorState();
    const save=$('save-state');if(save)save.textContent='Есть несохранённые изменения · '+source;
  }finally{historyApplying=false;updateHistoryControls();}
}
function undoEditor(){
  if(!undoHistory.length)return;
  const current=historyStateJSON(),previous=undoHistory.pop();
  redoHistory.push(current);restoreHistorySnapshot(previous,'отмена');toast('Изменение отменено');
}
function redoEditor(){
  if(!redoHistory.length)return;
  const current=historyStateJSON(),next=redoHistory.pop();
  undoHistory.push(current);restoreHistorySnapshot(next,'повтор');toast('Изменение повторено');
}
function beginInputHistory(target){
  if(historyApplying||historyInputBaseline||!target.closest?.('#ed-object'))return;
  historyInputBaseline=historyStateJSON();captureHistory();
}
function finishInputHistory(){
  if(!historyInputBaseline)return;
  if(historyStateJSON()===historyInputBaseline)discardLastHistorySnapshot(historyInputBaseline);
  historyInputBaseline=null;
}
function importCanonicalLayout(layout){
  return canonicalLayoutToEditorState(layout,cloneEditorState(defaultState().stageButtons),cloneEditorState(defaultState().kindButtons));
}
async function importCanonicalLayoutFromGame(){
  if(!confirm('Загрузить копию штатной карты Паучьего замка? Текущая карта редактора будет заменена, штатный runtime не изменится.'))return;
  try{
    const response=await fetch('../../assets/levels/spider-castle/generated/dungeon-layout.json',{cache:'no-cache'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const imported=importCanonicalLayout(await response.json());
    captureHistory();state=imported;renderEditorState();saveState();toast('Штатный layout импортирован в редакторскую копию.');
  }catch(error){console.error(error);toast('Не удалось импортировать штатный layout: '+error.message);}
}
function postToGame(type,extra={}){
  if(!embeddedMode)return;
  window.parent.postMessage(Object.assign({channel:'bb-map-editor',type,slot:embeddedSlot},extra),window.location.origin);
}
function updateEmbeddedSlotButtons(){
  document.querySelectorAll('[data-editor-slot]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.editorSlot)===embeddedSlot)));
  const status=$('embedded-slot-status');if(status)status.textContent='Редакторский слот P'+embeddedSlot+' · отдельная тестовая карта; сохранение не меняет штатный layout игры.';
}
function renderEditorState(){
  selection=null;multiSelection=[];activeStage='all';activeKind='all';
  state.floors.forEach(f=>f.rooms.forEach(room=>{ensureRoomGeometry(room);roomObjects(room);}));
  state.wings.forEach(w=>w.rooms.forEach(room=>{ensureRoomGeometry(room);roomObjects(room);}));
  if(!state.stageButtons)state.stageButtons=[{key:'all',label:'Вся карта'},{key:'1',label:'Этап 1'},{key:'2',label:'Этап 2'},{key:'3',label:'Этап 3'},{key:'4',label:'Этап 4'},{key:'final',label:'Финал'}];
  if(!state.kindButtons)state.kindButtons=[{key:'all',label:'Все типы'},{key:'secret',label:'Секреты'},{key:'shortcut',label:'Шорткаты'},{key:'boss',label:'Боссы'}];
  renderStageButtons();renderKindButtons();renderEditorLists();render();selectFloor(state.floors[0].id);renderObjectEditor();
}
function initializeEmbeddedEditor(){
  if(!embeddedMode)return;
  document.body.classList.add('embedded-mode');
  const details=$('legacy-map-editor');if(details)details.open=true;
  window.addEventListener('message',event=>{
    if(event.source!==window.parent||event.origin!==window.location.origin)return;
    const message=event.data;if(!message||message.channel!=='bb-map-editor')return;
    if(message.type==='BB_MAP_EDITOR_INIT'){
      const slot=Number(message.slot);if(!Number.isInteger(slot)||slot<1||slot>5)return;
      embeddedSlot=slot;STORAGE_KEY=EDITOR_SLOT_PREFIX+slot;
      BACKUP_KEY=STORAGE_KEY+'-backup';
      VERSIONS_KEY=STORAGE_KEY+'-versions';
      if(message.map&&Array.isArray(message.map.floors)&&Array.isArray(message.map.wings))state=cloneEditorState(message.map);
      else if(!loadState())state=defaultState();
      resetHistory();
      renderEditorState();renderMapVersions();lastSavedStateJSON=JSON.stringify(state);updateEmbeddedSlotButtons();
      const save=$('save-state');if(save)save.textContent='Редакторский слот P'+slot+' · изменения сохраняются отдельно';
      return;
    }
    if(message.type==='BB_MAP_EDITOR_REQUEST_SLOT'){
      const slot=Number(message.slot);if(!Number.isInteger(slot)||slot<1||slot>5)return;
      if(lastSavedStateJSON&&JSON.stringify(state)!==lastSavedStateJSON&&!window.confirm('В текущем слоте есть несохранённые изменения. Переключиться без сохранения?'))return;
      postToGame('BB_MAP_EDITOR_SELECT_SLOT',{slot});return;
    }
  });
  document.querySelectorAll('[data-editor-slot]').forEach(button=>button.addEventListener('click',()=>{
    const slot=Number(button.dataset.editorSlot);if(slot!==embeddedSlot)postToGame('BB_MAP_EDITOR_REQUEST_SLOT',{slot});
  }));
  $('apply-editor-map')?.addEventListener('click',()=>postToGame('BB_MAP_EDITOR_APPLY',{map:cloneEditorState(state)}));
  postToGame('BB_MAP_EDITOR_READY');
}

/* ================= SVG ХЕЛПЕРЫ ================= */
function el(tag,attrs,parent){const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(parent)parent.appendChild(n);return n}
function text(parent,x,y,value,attrs={}){const n=el('text',Object.assign({x:x,y:y,'font-family':'Inter,system-ui,sans-serif'},attrs),parent);n.textContent=value;return n}
function xy(cx,cy,c,r){return{x:cx+(c-r)*60,y:cy+15+(c+r)*25}}
function wingXY(w,c,r){return{x:w.cx+(c-r)*46,y:w.cy+12+(c+r)*21}}
function roomShape(x,y,w,h){w=w||82;h=h||40;return x+','+(y-h/2)+' '+(x+w/2)+','+y+' '+x+','+(y+h/2)+' '+(x-w/2)+','+y}
function roomTypes(kind){if(kind==='secret-dead')return 'secret deadend';if(['secret','shortcut','boss'].indexOf(kind)>=0)return kind;return ''}
function lantern(parent,x,y){el('circle',{cx:x,cy:y,r:10,fill:'#2b2519',stroke:'#ffd17b','stroke-width':2},parent);text(parent,x,y+3,'✦',{'text-anchor':'middle',fill:'#ffe4a6','font-size':10,'font-weight':900})}
function deadmark(parent,x,y){el('path',{d:'M'+(x+27)+' '+(y-2)+' l9 -7 l8 7 l-8 7Z',fill:'#d56e69',stroke:'#f1b4a9','stroke-width':1},parent);text(parent,x+36,y+2,'×',{'text-anchor':'middle',fill:'#fff0dc','font-size':9,'font-weight':900})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}

/* ================= ОТРИСОВКА ================= */

;

/* --- tools/level-editor/js/render.js --- */
function render(){
  ['shafts','voids','deck-shells','corridors','wings','rooms','icons','labels'].forEach(id=>{const n=$(id);if(n)n.innerHTML=''});
  drawLegend();
  drawShafts();
  drawFloors();
  drawWings();
  drawFinal();
  applyFilters();
  restoreSelection();
  if(typeof refreshValidationHighlights==='function')refreshValidationHighlights();
}

function refreshValidationHighlights(){
  document.querySelectorAll('[data-id].room,[data-id].wing-room').forEach(node=>{
    const level=validationIssueRooms?.get(node.dataset.id);
    node.classList.toggle('validation-room-error',level==='error');
    node.classList.toggle('validation-room-warning',level==='warning');
  });
  document.querySelectorAll('[data-validation-object-id]').forEach(node=>node.classList.toggle('validation-object-error',validationIssueObjects?.has(node.dataset.validationObjectId)));
  document.querySelectorAll('[data-grid-x][data-grid-z]').forEach(node=>{
    const roomId=node.closest('[data-validation-room-id]')?.dataset.validationRoomId;
    const key=node.dataset.gridX+','+node.dataset.gridZ;
    node.classList.toggle('validation-cell-error',!!roomId&&validationIssueCells?.get(roomId)?.has(key));
  });
}

function drawLegend(){
  const legend=$('legend');if(!legend)return;legend.innerHTML='';
  state.floors.forEach((f,i)=>{
    const y=60+i*23;
    el('rect',{x:20,y:y-12,width:15,height:15,rx:2,fill:f.color,stroke:f.edge,'stroke-width':1.3},legend);
    text(legend,48,y,f.title,{'font-size':11.5,fill:'#cbd3cf'});
  });
}

function isCloneConnection(a,b){
  return !!a&&!!b&&(a.cloneOf===b.id||b.cloneOf===a.id);
}

function drawShafts(){
  const F=state.floors;
  for(let i=0;i<F.length-1;i++){
    const a=F[i],b=F[i+1];
    el('path',{d:'M'+(a.cx-205)+' '+(a.cy+58)+' L'+(b.cx-205)+' '+(b.cy+58),fill:'none',stroke:'#e7ece3','stroke-width':4,'marker-start':'url(#bothLift)','marker-end':'url(#bothLift)',opacity:.78},$('shafts'));
    el('path',{d:'M'+(a.cx+205)+' '+(a.cy+58)+' L'+(b.cx+205)+' '+(b.cy+58),fill:'none',stroke:'#eacb86','stroke-width':3.5,'stroke-dasharray':'7 5','marker-start':'url(#bothRope)','marker-end':'url(#bothRope)',opacity:.88},$('shafts'));
  }
  if(F.length>1){
    const lower=F[0],first=F[1];
    el('path',{d:'M'+(lower.cx-226)+' '+(lower.cy+65)+' L'+(first.cx-226)+' '+(first.cy+65),fill:'none',stroke:'#f3e1b4','stroke-width':5,'marker-end':'url(#short)'},$('shafts'));
    text($('labels'),lower.cx-234,(lower.cy+first.cy)/2+62,'СТАРТОВЫЙ ПОДЪЁМ',{'text-anchor':'end',fill:'#f6e8c8','font-size':9,'font-weight':800});
  }
  for(let i=1;i<F.length-1;i++){
    const a=F[i],b=F[i+1],x=800+242,y=(a.cy+b.cy)/2+55;
    el('path',{d:'M'+x+' '+(y+18)+' L'+x+' '+(y-18),fill:'none',stroke:'#f1a45f','stroke-width':4,'marker-end':'url(#unlock)'},$('shafts'));
    el('circle',{cx:x+24,cy:y,r:13,fill:'#3a231f',stroke:'#f1a45f','stroke-width':1.8},$('shafts'));
    text($('shafts'),x+24,y+4,'B',{'text-anchor':'middle',fill:'#ffe0c3','font-size':10,'font-weight':900});
    text($('shafts'),x+44,y+3,'БОСС → ЭТАЖ '+(i+1),{fill:'#f2bd83','font-size':8.5,'font-weight':800});
  }
}

function drawRoomShape(g,room,pos,w,h,edge,fs,cls){
  const kind=room.kind||'room';
  const st=KIND_STYLE[kind]||{};
  const fill=st.fill||'#1d292e';
  const stroke=st.stroke||edge;
  el('polygon',{points:roomShape(pos.x,pos.y,w,h),fill:fill,stroke:stroke,'stroke-width':(kind==='boss')?2.3:1.8,opacity:.98},g);
  text(g,pos.x,pos.y+3,room.name,{'text-anchor':'middle',class:cls||'',fill:kind==='boss'?'#ffe0c5':'#f0eee5','font-size':fs});
  if(kind==='lantern')lantern(g,pos.x-27,pos.y-12);
  if(kind==='dead'||kind==='secret-dead')deadmark(g,pos.x,pos.y);
  if(kind==='secret'||kind==='secret-dead'){el('circle',{cx:pos.x-31,cy:pos.y-11,r:7,fill:'#2d1f35',stroke:'#e3c1f5','stroke-width':1.2},g);text(g,pos.x-31,pos.y-8,'✦',{'text-anchor':'middle',fill:'#f0d8ff','font-size':8,'font-weight':900})}
  if(kind==='shortcut'){el('circle',{cx:pos.x+31,cy:pos.y-11,r:8,fill:'#1e3021',stroke:'#a9d38f','stroke-width':1.3},g);text(g,pos.x+31,pos.y-8,'↩',{'text-anchor':'middle',fill:'#d7efc7','font-size':8,'font-weight':900})}
  if(kind==='boss'){el('circle',{cx:pos.x+31,cy:pos.y-11,r:8,fill:'#281b19',stroke:'#f3a164','stroke-width':1.3},g);text(g,pos.x+31,pos.y-8,'B',{'text-anchor':'middle',fill:'#ffd4ad','font-size':8,'font-weight':900})}
}

function drawFloors(){
  for(const f of state.floors){
    const g=el('g',{class:'floor','data-floor':f.id,'data-stage':f.stage,tabindex:0,role:'button','aria-label':f.title+': выбрать уровень'},$('deck-shells'));
    el('path',{d:'M'+(f.cx-220)+' '+(f.cy+52)+' L'+f.cx+' '+(f.cy+135)+' L'+f.cx+' '+(f.cy+153)+' L'+(f.cx-220)+' '+(f.cy+70)+'Z',fill:'#202b31',stroke:'#182126'},g);
    el('path',{d:'M'+(f.cx+220)+' '+(f.cy+52)+' L'+f.cx+' '+(f.cy+135)+' L'+f.cx+' '+(f.cy+153)+' L'+(f.cx+220)+' '+(f.cy+70)+'Z',fill:'#263239',stroke:'#182126'},g);
    el('path',{d:'M'+f.cx+' '+(f.cy-35)+' L'+(f.cx+220)+' '+(f.cy+52)+' L'+f.cx+' '+(f.cy+135)+' L'+(f.cx-220)+' '+(f.cy+52)+'Z',class:'shell-top',fill:f.color,stroke:f.edge,'stroke-width':2.3,opacity:.42},g);
    text(g,f.cx,f.cy-17,f.title,{'text-anchor':'middle',fill:'#fff0d8','font-size':13,'font-weight':850,'letter-spacing':'.8'});
    text(g,f.cx+220,f.cy+88,f.stageName,{'text-anchor':'end',fill:f.edge,'font-size':8.5,'font-weight':750,'letter-spacing':'.4'});

    const pos={},pts=f.rooms.map(r=>xy(f.cx,f.cy,r.c,r.r));
    f.rooms.forEach((r,i)=>{pos[r.id]=pts[i]});
    for(const e of f.edges){
      const a=pos[e[0]],b=pos[e[1]];if(!a||!b)continue;
      const ar=f.rooms.find(room=>room.id===e[0]),br=f.rooms.find(room=>room.id===e[1]),clone=isCloneConnection(ar,br);
      el('path',{d:'M'+a.x+' '+a.y+' L'+b.x+' '+b.y,fill:'none',stroke:clone?'#e7a9f5':'#f2ebdb','stroke-width':clone?7:5,'stroke-linecap':'round','stroke-dasharray':clone?'5 5':'none',opacity:clone?.98:.82,'data-clone-edge':clone?'true':'false'},$('corridors'));
      if(clone)el('circle',{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,r:6,fill:'#261b2d',stroke:'#e7a9f5','stroke-width':2,'data-clone-marker':'true'},$('corridors'));
    }
    const rg=el('g',{class:'floor-rooms','data-parent':f.id},$('rooms'));
    f.rooms.forEach(r=>{
      const p=pos[r.id];
      const node=el('g',{class:'room','data-id':r.id,'data-floor':f.id,'data-stage':f.stage,'data-types':roomTypes(r.kind)},rg);
      drawRoomShape(node,r,p,82,40,f.edge,9.5,'roomtext');
      attachRoomEvents(node,r,{type:'floor',floor:f});
    });

    const transport=el('g',{class:'transport-icons','data-floor':f.id},$('icons'));
    el('rect',{x:f.cx-216,y:f.cy+48,width:22,height:22,rx:3,fill:'#152025',stroke:'#ecede2','stroke-width':2},transport);
    text(transport,f.cx-205,f.cy+63,'L',{'text-anchor':'middle',fill:'#f2f0e6','font-size':12,'font-weight':900});
    el('circle',{cx:f.cx+205,cy:f.cy+59,r:12,fill:'#152025',stroke:'#eacb86','stroke-width':2},transport);
    text(transport,f.cx+205,f.cy+63,'↕',{'text-anchor':'middle',fill:'#f4d99c','font-size':13,'font-weight':900});
    lantern(transport,f.cx-158,f.cy-9);
    text(transport,f.cx-143,f.cy-6,'ВОЗРОЖДЕНИЕ',{'text-anchor':'start',fill:'#ffe0a0','font-size':8.5,'font-weight':850,'letter-spacing':'.2'});
    if(f.stage===1&&f.id===state.floors[0].id)text(transport,f.cx-158,f.cy+9,'ТОЧКА СТАРТА',{'text-anchor':'start',fill:'#d9c799','font-size':8});
  }
}

function drawWings(){
  for(const w of state.wings){
    const cx=w.cx,cy=w.cy;
    const vg=el('g',{'data-stage':w.stage,'data-wing':w.id},$('voids'));
    el('path',{d:'M'+(cx-132)+' '+(cy-34)+' L'+(cx-34)+' '+(cy-82)+' L'+(cx+126)+' '+(cy-26)+' L'+(cx+103)+' '+(cy+66)+' L'+(cx-28)+' '+(cy+89)+' L'+(cx-136)+' '+(cy+34)+'Z',fill:'#0a1116',stroke:w.edge,'stroke-width':1.5,'stroke-dasharray':'6 5',opacity:.88},vg);

    const g=el('g',{class:'wing','data-stage':w.stage,'data-wing':w.id,tabindex:0,role:'button','aria-label':w.title},$('wings'));
    text(g,cx,cy-94,w.title,{'text-anchor':'middle',fill:w.edge,'font-size':9.5,'font-weight':850,'letter-spacing':'.5'});

    const pos={},ps=w.rooms.map(r=>wingXY(w,r.c,r.r));
    w.rooms.forEach((r,i)=>{pos[r.id]=ps[i]});

    for(const e of w.edges){
      const a=pos[e[0]],b=pos[e[1]];if(!a||!b)continue;
      const sc=w.shortcuts.some(s=>(s[0]===e[0]&&s[1]===e[1])||(s[0]===e[1]&&s[1]===e[0]));
      const ar=w.rooms.find(room=>room.id===e[0]),br=w.rooms.find(room=>room.id===e[1]),clone=isCloneConnection(ar,br);
      el('path',{d:'M'+a.x+' '+a.y+' L'+b.x+' '+b.y,fill:'none',stroke:clone?'#e7a9f5':(sc?'#a9d38f':'#d8c8ed'),'stroke-width':clone?7:(sc?5:4),'stroke-linecap':'round','stroke-dasharray':clone?'5 5':'none','marker-end':clone?'none':(sc?'url(#short)':'none'),opacity:clone?.98:.9,'data-clone-edge':clone?'true':'false'},$('corridors'));
      if(clone)el('circle',{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,r:6,fill:'#261b2d',stroke:'#e7a9f5','stroke-width':2,'data-clone-marker':'true'},$('corridors'));
    }

    const main=state.floors.filter(f=>f.stage===w.stage)[0]||state.floors[0];
    const first=w.rooms[0],last=w.rooms[w.rooms.length-1];
    if(main&&first&&last){
      const start=pos[first.id],finish=pos[last.id];
      let entry,back;
      if(w.shape==='east'){entry={x:main.cx+187,y:main.cy+30};back={x:main.cx+170,y:main.cy+98}}
      else{entry={x:main.cx-187,y:main.cy+30};back={x:main.cx-170,y:main.cy+98}}
      el('path',{d:'M'+entry.x+' '+entry.y+' L'+start.x+' '+start.y,fill:'none',stroke:'#d8c8ed','stroke-width':4},$('corridors'));
      el('path',{d:'M'+finish.x+' '+finish.y+' L'+back.x+' '+back.y,fill:'none',stroke:'#a9d38f','stroke-width':5,'marker-end':'url(#short)'},$('corridors'));
    }

    w.rooms.forEach(r=>{
      const p=pos[r.id];
      const node=el('g',{class:'wing-room','data-id':r.id,'data-wing':w.id,'data-stage':w.stage,'data-types':roomTypes(r.kind)},$('rooms'));
      drawRoomShape(node,r,p,68,34,w.edge,8.5,'');
      attachRoomEvents(node,r,{type:'wing',wing:w});
    });

    for(let i=0;i<3;i++){const tx=cx-18+i*17,ty=cy-4+(i%2)*20;el('path',{d:'M'+tx+' '+(ty+13)+' l8 -15 l9 15Z',fill:'#414853',stroke:'#737b88','stroke-width':.8},g)}
    text(g,cx+4,cy+62,'ОБРЫВ / МОСТ',{'text-anchor':'middle',fill:'#dfd1f3','font-size':8,'font-weight':800});
  }
}

function drawFinal(){
  const finalG=el('g',{class:'final-zone','data-stage':'final'},$('wings'));
  el('path',{d:'M1005 397 C1140 367 1250 363 1382 350',fill:'none',stroke:'#f1a45f','stroke-width':5,'marker-end':'url(#unlock)'},finalG);
  text(finalG,1200,345,'ПОСЛЕ БОССА 4-ГО ЭТАЖА',{'text-anchor':'middle',fill:'#ffc08a','font-size':10,'font-weight':850});
  el('path',{d:'M1400 286 L1600 286 L1655 335 L1600 385 L1400 385 L1360 335Z',fill:'#241b22',stroke:'#e5a276','stroke-width':2.2},finalG);
  text(finalG,1505,316,'ФИНАЛЬНАЯ',{'text-anchor':'middle',fill:'#f2d7bf','font-size':11,'font-weight':800});
  text(finalG,1505,340,'АРЕНА · БОСС',{'text-anchor':'middle',fill:'#ffe3c7','font-size':13,'font-weight':900});
  text(finalG,1505,365,'ВНЕ ЭТАЖА 4',{'text-anchor':'middle',fill:'#bf9c87','font-size':9,'font-weight':800});
  el('path',{d:'M1655 335 H1701',fill:'none',stroke:'#e8c77f','stroke-width':4,'marker-end':'url(#unlock)'},finalG);
  el('rect',{x:1705,y:302,width:145,height:66,rx:5,fill:'#253126',stroke:'#a9d38f','stroke-width':1.8},finalG);
  text(finalG,1777,329,'ПОБЕДА',{'text-anchor':'middle',fill:'#d8edc9','font-size':11,'font-weight':850});
  text(finalG,1777,350,'→ NEW GAME',{'text-anchor':'middle',fill:'#eff8e8','font-size':13,'font-weight':900});
}

/* ================= ВЫДЕЛЕНИЕ / ПАНЕЛЬ ================= */

;

/* --- tools/level-editor/js/selection.js --- */
function restoreSelection(){
  document.querySelectorAll('.selected').forEach(n=>n.classList.remove('selected'));
  const selected=multiSelection.length?multiSelection:(selection?[selection]:[]);
  if(!selected.length)return;
  selected.forEach(item=>{
    let node=null;
    if(item.type==='room')node=document.querySelector('.room[data-floor="'+item.floorId+'"][data-id="'+item.roomId+'"]');
    else if(item.type==='wing-room')node=document.querySelector('.wing-room[data-wing="'+item.wingId+'"][data-id="'+item.roomId+'"]');
    if(node)node.classList.add('selected');
  });
  if(multiSelection.length>1){const status=$('selection-status');if(status)status.textContent='Выбрано комнат: '+multiSelection.length+' · Shift-клик добавляет или убирает комнату';return;}
  let n=null;
  if(selection.type==='floor')n=document.querySelector('.floor[data-floor="'+selection.floorId+'"]');
  else if(selection.type==='room')n=document.querySelector('.room[data-floor="'+selection.floorId+'"][data-id="'+selection.roomId+'"]');
  else if(selection.type==='wing-room')n=document.querySelector('.wing-room[data-wing="'+selection.wingId+'"][data-id="'+selection.roomId+'"]');
  if(n)n.classList.add('selected');
  const status=$('selection-status');if(status)status.textContent='Shift-клик: выбрать несколько комнат для группового перемещения';
}

function toggleRoomSelection(item){
  const key=JSON.stringify(item),index=multiSelection.findIndex(candidate=>JSON.stringify(candidate)===key);
  if(index>=0)multiSelection.splice(index,1);else multiSelection.push(item);
  selection=multiSelection[multiSelection.length-1]||null;
  render();
  if(selection?.type==='room')selectRoom(selection.floorId,selection.roomId,false,true);
  else if(selection?.type==='wing-room')selectWingRoom(selection.wingId,selection.roomId,false,true);
}

function updateDetail(f){
  $('detail-title').textContent=f.title;
  $('detail-stage').textContent=f.stageName;
  const list=f.rooms.map(r=>{
    const tag=r.kind==='secret-dead'?' [СЕКРЕТ · ТУПИК]':r.kind==='boss'?' [БОСС]':r.kind==='lantern'?' [ФОНАРЬ]':r.kind==='shortcut'?' [ШОРТКАТ]':'';
    return '<div class="editor-detail-room" data-detail-floor="'+esc(f.id)+'" data-detail-room="'+esc(r.id)+'"><b '+H+'>'+esc(r.name)+esc(tag)+'</b><br>⚔ '+esc(r.enemies)+'<br>◆ '+esc(r.items)+'</div>';
  }).join('');
  $('detail-copy').innerHTML='<b '+H+'>Маршрут:</b><br>'+esc(f.description)+'<br><br><b '+H+'>Комнаты (нажмите для подробностей):</b><br>'+list+'<br><b '+H+'>Связи:</b><br>Лифт и верёвочная лестница стоят в противоположных углах, двусторонние между открытыми уровнями.';
  $('detail-copy').scrollTop=0;
}

function roomCard(title,sub,kindText,enemies,items,back){
  $('detail-title').textContent=title;
  $('detail-stage').textContent=sub;
  $('detail-copy').innerHTML='<b '+H+'>Тип:</b> '+esc(kindText)+'<br><br><b '+H+'>⚔ Враги (спавн):</b><br>'+esc(enemies)+'<br><br><b '+H+'>◆ Предметы:</b><br>'+esc(items)+'<br><br>'+back;
  $('detail-copy').scrollTop=0;
}

function selectFloor(id){
  const f=state.floors.filter(x=>x.id===id)[0];if(!f)return;
  multiSelection=[];
  selection={type:'floor',floorId:id};
  render();
  updateDetail(f);
  if(editMode){openDrawer();buildFloorEditor(f);}
}

function selectRoom(floorId,roomId,addToGroup=false,keepGroup=false){
  const f=state.floors.filter(x=>x.id===floorId)[0];if(!f)return;
  const room=f.rooms.filter(x=>x.id===roomId)[0];if(!room)return;
  const item={type:'room',floorId:floorId,roomId:roomId};
  if(addToGroup)toggleRoomSelection(item);else if(!keepGroup){multiSelection=[item];selection=item;}else selection=item;
  render();
  roomCard(room.name,f.title+' · '+f.stageName,kindNames[room.kind]||'обычная комната',room.enemies,room.items,
    '<a href="#" class="editor-floor-link" data-detail-floor="'+esc(f.id)+'">← ко всему этажу</a>');
  if(editMode){openDrawer();if(multiSelection.length>1)buildGroupEditor();else buildRoomEditor(room,{type:'floor',floor:f});}
}

function selectWingRoom(wingId,roomId,addToGroup=false,keepGroup=false){
  const w=state.wings.filter(x=>x.id===wingId)[0];if(!w)return;
  const room=w.rooms.filter(x=>x.id===roomId)[0];if(!room)return;
  const item={type:'wing-room',wingId:wingId,roomId:roomId};
  if(addToGroup)toggleRoomSelection(item);else if(!keepGroup){multiSelection=[item];selection=item;}else selection=item;
  render();
  const f=state.floors.filter(x=>x.stage===w.stage)[0]||state.floors[0];
  roomCard(room.name,w.title,kindNames[room.kind]||'внешняя комната',room.enemies,room.items,
    '<a href="#" class="editor-floor-link" data-detail-floor="'+esc(f.id)+'">← к этажу</a>');
  if(editMode){openDrawer();if(multiSelection.length>1)buildGroupEditor();else buildRoomEditor(room,{type:'wing',wing:w});}
}

;

/* --- tools/level-editor/js/filters.js --- */
/* ================= ФИЛЬТРЫ ================= */
function stageAllows(stage){
  if(activeStage==='all')return true;
  if(activeStage==='final')return stage==='final'||Number(stage)<=4;
  return Number(stage)<=Number(activeStage);
}
function applyFilters(){
  document.querySelectorAll('.floor,.wing,.final-zone,#voids > g').forEach(node=>{
    node.classList.toggle('dim',!stageAllows(node.dataset.stage));
  });
  document.querySelectorAll('.room,.wing-room').forEach(node=>{
    const types=(node.dataset.types||'').split(/\s+/).filter(Boolean);
    const kindAllows=activeKind==='all'||types.indexOf(activeKind)>=0;
    node.classList.toggle('kind-dim',!stageAllows(node.dataset.stage)||!kindAllows);
  });
  let count;
  if(activeKind==='all'){count=document.querySelectorAll('.room:not(.kind-dim),.wing-room:not(.kind-dim)').length}
  else{count=document.querySelectorAll('.room[data-types~="'+activeKind+'"]:not(.kind-dim),.wing-room[data-types~="'+activeKind+'"]:not(.kind-dim)').length}
  const kb=state.kindButtons.filter(b=>b.key===activeKind)[0];
  $('kind-summary').textContent=activeKind==='all'?('Показаны все комнаты · '+count):((kb?kb.label:activeKind)+' · '+count+' комнат');
}

/* ================= КНОПКИ ТУЛБАРА ================= */
function renderStageButtons(){
  const host=$('stage-buttons');host.innerHTML='';
  state.stageButtons.forEach(b=>{
    const btn=document.createElement('button');
    btn.dataset.stage=b.key;btn.textContent=b.label;
    btn.setAttribute('aria-pressed',String(activeStage===b.key));
    btn.addEventListener('click',()=>onStageClick(b.key));
    host.appendChild(btn);
  });
}
function renderKindButtons(){
  const host=$('kind-buttons');host.innerHTML='';
  state.kindButtons.forEach(b=>{
    const btn=document.createElement('button');
    btn.dataset.kind=b.key;btn.textContent=b.label;
    btn.setAttribute('aria-pressed',String(activeKind===b.key));
    btn.addEventListener('click',()=>{activeKind=b.key;renderKindButtons();applyFilters();});
    host.appendChild(btn);
  });
}
function onStageClick(key){
  activeStage=key;
  renderStageButtons();
  applyFilters();
  if(key==='final'){selectFloor(state.floors[state.floors.length-1].id);}
  else if(key==='all'){selectFloor(state.floors[0].id);}
  else{
    const st=Number(key);
    const cand=state.floors.filter(f=>f.stage<=st);
    const last=cand[cand.length-1]||state.floors[0];
    selectFloor(last.id);
  }
}

/* ================= ПЕРЕТАСКИВАНИЕ ================= */

;

/* --- tools/level-editor/js/drag.js --- */
function toUser(e){
  const ctm=svg.getScreenCTM();
  if(!ctm)return{x:e.clientX,y:e.clientY};
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse());
  return{x:p.x,y:p.y};
}
function attachRoomEvents(g,room,ctx){
  g.addEventListener('click',e=>{
    if(justDragged){justDragged=false;return;}
    e.stopPropagation();
    if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id,e.shiftKey);
    else selectWingRoom(ctx.wing.id,room.id,e.shiftKey);
  });
  if(!editMode)return;
  let dragging=false,startPt=null,startC=0,startR=0,moved=false,historySnapshot=null,groupStart=[];
  g.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(e.shiftKey)return;
    e.stopPropagation();e.preventDefault();
    const p=toUser(e);
    startPt=p;startC=room.c;startR=room.r;dragging=true;moved=false;
    const current={type:ctx.type==='floor'?'room':'wing-room',...(ctx.type==='floor'?{floorId:ctx.floor.id}:{wingId:ctx.wing.id}),roomId:room.id};
    if(!multiSelection.some(item=>JSON.stringify(item)===JSON.stringify(current)))multiSelection=[current];
    groupStart=multiSelection.map(item=>{const owner=item.type==='room'?state.floors.find(f=>f.id===item.floorId):state.wings.find(w=>w.id===item.wingId);const target=owner?.rooms.find(candidate=>candidate.id===item.roomId);return {item,room:target,c:target?.c,r:target?.r};}).filter(entry=>entry.room);
    historySnapshot=historyStateJSON();captureHistory();
    try{g.setPointerCapture(e.pointerId)}catch(err){}
  });
  g.addEventListener('pointermove',e=>{
    if(!dragging)return;
    const p=toUser(e);
    const dx=p.x-startPt.x,dy=p.y-startPt.y;
    if(Math.abs(dx)>3||Math.abs(dy)>3)moved=true;
    groupStart.forEach(entry=>{const selector=entry.item.type==='room'?'.room[data-floor="'+entry.item.floorId+'"][data-id="'+entry.item.roomId+'"]':'.wing-room[data-wing="'+entry.item.wingId+'"][data-id="'+entry.item.roomId+'"]';document.querySelector(selector)?.setAttribute('transform','translate('+dx+' '+dy+')');});
  });
  const finish=e=>{
    if(!dragging)return;
    dragging=false;
    try{g.releasePointerCapture(e.pointerId)}catch(err){}
    if(!moved){g.removeAttribute('transform');discardLastHistorySnapshot(historySnapshot);historySnapshot=null;return;}
    justDragged=true;
    setTimeout(()=>{justDragged=false;},350);
    const p=toUser(e);
    const dx=p.x-startPt.x,dy=p.y-startPt.y;
    const sx=ctx.type==='floor'?60:46, sy=ctx.type==='floor'?25:21;
    const dc=(dx/sx+dy/sy)/2, dr=(dy/sy-dx/sx)/2;
    groupStart.forEach(entry=>{entry.room.c=Math.round((entry.c+dc)*4)/4;entry.room.r=Math.round((entry.r+dr)*4)/4;});
    if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id,false,true);
    else selectWingRoom(ctx.wing.id,room.id,false,true);
    groupStart=[];
    historySnapshot=null;
  };
  g.addEventListener('pointerup',finish);
  g.addEventListener('pointercancel',()=>{dragging=false;g.removeAttribute('transform');discardLastHistorySnapshot(historySnapshot);historySnapshot=null});
}

/* ================= ПАНЕЛЬ РЕДАКТОРА ================= */

;

/* --- tools/level-editor/js/drawer.js --- */
function openDrawer(){$('editor').classList.add('open');$('editor').setAttribute('aria-hidden','false');}
function closeDrawer(){$('editor').classList.remove('open');$('editor').setAttribute('aria-hidden','true');}

function field(labelText,node){
  const w=document.createElement('label');w.className='ed-f';
  const s=document.createElement('span');s.textContent=labelText;
  w.appendChild(s);w.appendChild(node);return w;
}
function inputText(value,onInput){
  const i=document.createElement('input');i.type='text';i.value=value==null?'':value;
  i.addEventListener('input',()=>onInput(i.value));return i;
}
function inputArea(value,onInput){
  const t=document.createElement('textarea');t.value=value==null?'':value;
  t.addEventListener('input',()=>onInput(t.value));return t;
}
function inputNumber(value,onInput){
  const i=document.createElement('input');i.type='number';i.step='0.5';i.value=value;
  i.addEventListener('change',()=>{const v=parseFloat(i.value);if(!isNaN(v))onInput(v);});
  return i;
}
function btn(label,cls,onClick){
  const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;
  b.addEventListener('click',onClick);return b;
}

function objectId(room){
  const used=new Set(roomObjects(room).map(o=>o.id));let i=1,id;
  do{id='obj-'+i++;}while(used.has(id));return id;
}
function cloneLevelObject(room,object){
  const copy=normalizeLevelObject(cloneEditorState(object));
  copy.id=objectId(room);
  copy.name=(object.name||'Объект')+' (копия)';
  copy.x=Number(object.x||0)+1;
  copy.z=Number(object.z||0)+1;
  return copy;
}
function cloneRoomForEditor(room,roomSet,c,r){
  const occupied=new Set(roomSet.map(candidate=>candidate.c+','+candidate.r));
  let copyC=c==null?room.c+1:c,copyR=r==null?room.r:r;
  if(c==null&&occupied.has(copyC+','+copyR)){copyC=room.c;copyR=room.r+1;}
  while(occupied.has(copyC+','+copyR)){copyC++;if(copyC>20){copyC=-20;copyR++;}}
  const copy={...cloneEditorState(room),id:newRoomId(),name:room.name+' (копия)',c:copyC,r:copyR};
  copy.cloneOf=room.id;
  copy.objects=roomObjects(room).map((object,index)=>normalizeLevelObject({...cloneEditorState(object),id:copy.id+'-object-'+index}));
  if(copy.grid)copy.grid=copy.grid.map(row=>row.slice());
  if(copy.doors)copy.doors=cloneEditorState(copy.doors);
  if(copy.doorCells)copy.doorCells=cloneEditorState(copy.doorCells);
  copy.objects.forEach(object=>{
    if(object.fromRoomId===room.id)object.fromRoomId=copy.id;
    if(object.toRoomId===room.id)object.toRoomId=copy.id;
  });
  return copy;
}

function allEditorObjectEntries(excludedObject){
  const entries=[];const seen=new Set();
  const addRoom=(room,groupName)=>roomObjects(room).forEach(object=>{
    if(!object.id||object===excludedObject||seen.has(object.id))return;
    seen.add(object.id);entries.push({id:object.id,name:object.name||object.type||object.id,roomName:room.name||room.id,groupName});
  });
  state.floors.forEach(f=>f.rooms.forEach(room=>addRoom(room,f.title||f.id)));
  state.wings.forEach(w=>w.rooms.forEach(room=>addRoom(room,w.title||w.id)));
  return entries.sort((a,b)=>(a.groupName+'/'+a.roomName+'/'+a.name).localeCompare(b.groupName+'/'+b.roomName+'/'+b.name,'ru'));
}
function buildRequirementsEditor(room,object){
  const section=document.createElement('div');section.className='ed-requirements';
  const values=()=>Array.isArray(object.requiresObjectIds)?object.requiresObjectIds:[];
  const input=inputText(values().join(', '),value=>{object.requiresObjectIds=value.split(',').map(id=>id.trim()).filter(Boolean);});
  section.appendChild(field('Требуемые объекты (ID через запятую)',input));
  const anyValues=()=>Array.isArray(object.requiresAnyObjectIds)?object.requiresAnyObjectIds:[];
  const anyInput=inputText(anyValues().join(', '),value=>{object.requiresAnyObjectIds=value.split(',').map(id=>id.trim()).filter(Boolean);});
  section.appendChild(field('Любой из объектов (ID через запятую)',anyInput));
  section.appendChild(field('Сколько альтернатив нужно выполнить',inputNumber(object.requiresAnyCount||1,value=>{object.requiresAnyCount=Math.max(1,Math.floor(value));})));
  const chips=document.createElement('div');chips.className='chips';
  const renderChips=()=>{
    chips.innerHTML='';const current=values();
    if(!current.length){const hint=document.createElement('span');hint.className='ed-hint';hint.textContent='Предыдущих событий нет — объект доступен сразу.';chips.appendChild(hint);return;}
    current.forEach(id=>{const chip=document.createElement('span');chip.className='chip';chip.title=id;const label=document.createElement('b');const entry=allEditorObjectEntries(object).find(item=>item.id===id);label.textContent=entry?entry.name:id;chip.appendChild(label);const remove=document.createElement('i');remove.textContent='×';remove.title='Удалить prerequisite';remove.addEventListener('click',()=>{object.requiresObjectIds=values().filter(value=>value!==id);input.value=object.requiresObjectIds.join(', ');renderChips();renderSelect();});chip.appendChild(remove);chips.appendChild(chip);});
  };
  section.appendChild(chips);
  const select=document.createElement('select');
  const renderSelect=()=>{
    select.innerHTML='';const empty=document.createElement('option');empty.value='';empty.textContent='＋ добавить предыдущее событие…';select.appendChild(empty);
    const current=new Set(values());
    allEditorObjectEntries(object).forEach(entry=>{if(current.has(entry.id))return;const option=document.createElement('option');option.value=entry.id;option.textContent=`${entry.name} · ${entry.roomName} · ${entry.id}`;select.appendChild(option);});
  };
  select.addEventListener('change',()=>{if(!select.value)return;object.requiresObjectIds=[...new Set([...values(),select.value])];input.value=object.requiresObjectIds.join(', ');renderChips();renderSelect();select.value='';});
  section.appendChild(field('Выбрать объект из карты',select));
  const hint=document.createElement('p');hint.className='ed-hint';hint.textContent='Первое поле требует выполнения всех указанных событий. Второе — любого одного из указанных событий. Можно вводить ID вручную для старых или специальных объектов.';section.appendChild(hint);
  renderChips();renderSelect();return section;
}

function buildLevelObjectEditor(room,object){
  const host=document.createElement('div');host.className='ed-object-card';host.dataset.validationObjectId=object.id||'';
  const title=document.createElement('strong');title.textContent=object.name||'Объект';host.appendChild(title);
  const type=document.createElement('select');
  LEVEL_OBJECT_TYPES.forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;type.appendChild(option);});
  type.value=object.type;type.addEventListener('change',()=>{object.type=type.value;});host.appendChild(field('Тип',type));
  host.appendChild(field('Название',inputText(object.name,v=>{object.name=v;title.textContent=v||'Объект';})));
  const pos=document.createElement('div');pos.className='ed-three';
  [['X', 'x'],['Y','y'],['Z','z']].forEach(([label,key])=>pos.appendChild(field(label,inputNumber(object[key],v=>object[key]=v))));
  host.appendChild(field('Положение относительно комнаты',pos));
  host.appendChild(field('Поворот (градусы)',inputNumber(object.rotation,v=>object.rotation=v)));
  const scale=document.createElement('div');scale.className='ed-three';
  [['X','x'],['Y','y'],['Z','z']].forEach(([label,key])=>scale.appendChild(field(label,inputNumber(object.scale[key],v=>object.scale[key]=Math.max(0.05,v)))));
  host.appendChild(field('Масштаб по осям',scale));
  host.appendChild(field('Вариант/модель',inputText(object.variant,v=>object.variant=v)));
  host.appendChild(field('Тип врага (для enemy/boss)',inputText(object.enemyType,v=>object.enemyType=v)));
  host.appendChild(field('Количество',inputNumber(object.amount,v=>object.amount=Math.max(1,Math.floor(v)))));
  if(object.type==='lever'||object.type==='door'){
    host.appendChild(field('ID целевой двери/объекта',inputText(object.targetObjectId||'',v=>object.targetObjectId=v.trim())));
    if(object.type==='lever')host.appendChild(field('Несколько целей (ID через запятую)',inputText((object.targetObjectIds||[]).join(', '),v=>{object.targetObjectIds=v.split(',').map(id=>id.trim()).filter(Boolean);})));
    const linkHint=document.createElement('p');linkHint.className='ed-hint';linkHint.textContent='Необязательно. Рычаг может управлять одной или несколькими обычными дверями, лифтами и locked-shortcut по ID объекта. Для canonical-карты доступны ID canonical-lift, shortcut_f0 и shortcut_f1. Старые карты без этого поля продолжают работать.';host.appendChild(linkHint);
  }
  host.appendChild(buildRequirementsEditor(room,object));
  const locked=document.createElement('label');locked.className='ed-check';const lockedCheckbox=document.createElement('input');lockedCheckbox.type='checkbox';lockedCheckbox.checked=object.locked===true;lockedCheckbox.addEventListener('change',()=>object.locked=lockedCheckbox.checked);locked.append(lockedCheckbox,document.createTextNode(' заперто'));host.appendChild(locked);
  const coll=document.createElement('label');coll.className='ed-check';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=!!object.collidable;checkbox.addEventListener('change',()=>object.collidable=checkbox.checked);coll.append(checkbox,document.createTextNode(' участвует в коллизии'));host.appendChild(coll);
  const clone=btn('⧉ Клонировать объект','',()=>{roomObjects(room).push(cloneLevelObject(room,object));renderObjectEditor();});
  host.appendChild(clone);
  const remove=btn('Удалить объект','danger',()=>{const list=roomObjects(room),index=list.indexOf(object);if(index>=0)list.splice(index,1);renderObjectEditor();});
  host.appendChild(remove);return host;
}

function buildLevelObjectsEditor(room){
  const section=document.createElement('section');section.className='ed-objects';
  const heading=document.createElement('div');heading.className='ed-subtitle';heading.textContent='ОБЪЕКТЫ LEVEL DESIGN';section.appendChild(heading);
  const hint=document.createElement('p');hint.className='ed-hint';hint.textContent='Координаты X/Z — от центра комнаты, Y — от пола. Масштаб можно менять отдельно по трём осям.';section.appendChild(hint);
  const list=document.createElement('div');roomObjects(room).forEach(object=>list.appendChild(buildLevelObjectEditor(room,object)));section.appendChild(list);
  section.appendChild(btn('＋ Клонировать/добавить объект','good',()=>{const objects=roomObjects(room);const object=objects.length?cloneLevelObject(room,objects[objects.length-1]):normalizeLevelObject({id:objectId(room)});objects.push(object);renderObjectEditor();}));
  return section;
}

function buildRoomGeometryEditor(room){
  ensureRoomGeometry(room);
  const sides=[['north','Север'],['east','Восток'],['south','Юг'],['west','Запад']];
  const section=document.createElement('section');section.className='ed-geometry';
  const heading=document.createElement('div');heading.className='ed-subtitle';heading.textContent='ВНУТРЕННЯЯ ГЕОМЕТРИЯ 9×9';section.appendChild(heading);
  const hint=document.createElement('p');hint.className='ed-hint';hint.textContent='Клик по клетке переключает пол/стену. Тёмные клетки — стены, светлые — пол. Зелёная клетка — точный дверной проём. Для канонической карты: 1 клетка = 6 мировых единиц.';section.appendChild(hint);
  const grid=document.createElement('div');grid.className='room-grid';grid.dataset.validationRoomId=room.id;
  room.grid.forEach((row,z)=>row.forEach((cell,x)=>{const button=document.createElement('button');button.type='button';button.dataset.gridX=x;button.dataset.gridZ=z;const door=(room.doorCells&&((z===0&&room.doorCells.north.includes(x))||(z===8&&room.doorCells.south.includes(x))||(x===0&&room.doorCells.west.includes(z))||(x===8&&room.doorCells.east.includes(z))));button.className=(cell?'wall':'floor')+(door?' door-cell':'');button.title=door?`Клетка ${x},${z} · дверной проём`:`Клетка ${x},${z}`;button.addEventListener('click',()=>{room.grid[z][x]=room.grid[z][x]?0:1;if(room.grid[z][x]&&room.doorCells)sides.forEach(([side])=>{const index=(side==='north'||side==='south')?x:z;room.doorCells[side]=room.doorCells[side].filter(value=>value!==index);});renderObjectEditor();});grid.appendChild(button);}));
  section.appendChild(grid);
  const doors=document.createElement('div');doors.className='door-tools';
  sides.forEach(([side,label])=>{const button=document.createElement('button');button.type='button';button.className=room.doors[side]?'door-open':'';button.textContent=(room.doors[side]?'Проём ':'Стена ')+label;button.addEventListener('click',()=>{room.doors[side]=!room.doors[side];if(room.doorCells)room.doorCells[side]=room.doors[side]?[4]:[];renderObjectEditor();});doors.appendChild(button);});
  section.appendChild(doors);
  const exact=document.createElement('div');exact.className='exact-doors';const exactTitle=document.createElement('div');exactTitle.className='ed-hint';exactTitle.textContent='Точные клетки проёма по стороне (0–8):';exact.appendChild(exactTitle);
  sides.forEach(([side,label])=>{const row=document.createElement('div');row.className='exact-door-row';const name=document.createElement('span');name.textContent=label;row.appendChild(name);for(let index=0;index<9;index++){const cell=document.createElement('button');cell.type='button';const has=!!room.doorCells?.[side]?.includes(index);cell.className=has?'door-open':'';cell.textContent=index;cell.title=`${label}, клетка ${index}`;cell.addEventListener('click',()=>{if(!room.doorCells)room.doorCells={north:room.doors.north?[4]:[],east:room.doors.east?[4]:[],south:room.doors.south?[4]:[],west:room.doors.west?[4]:[]};const pos=room.doorCells[side].indexOf(index),x=(side==='north'||side==='south')?index:(side==='west'?0:8),z=(side==='west'||side==='east')?index:(side==='north'?0:8);if(pos>=0){room.doorCells[side].splice(pos,1);room.grid[z][x]=1;}else{room.doorCells[side].push(index);room.grid[z][x]=0;}room.doors[side]=room.doorCells[side].length>0;renderObjectEditor();});row.appendChild(cell);}exact.appendChild(row);});
  section.appendChild(exact);
  section.appendChild(btn('⟲ Сбросить сетку','',()=>{room.grid=defaultRoomGrid();room.doors={north:false,east:false,south:false,west:false};if(room.doorCells)room.doorCells={north:[],east:[],south:[],west:[]};renderObjectEditor();}));
  return section;
}

function renderEditorLists(){
  [['ed-stage-list',state.stageButtons],['ed-kind-list',state.kindButtons]].forEach(pair=>{
    const host=$(pair[0]);host.innerHTML='';
    const arr=pair[1];
    arr.forEach((b,i)=>{
      const row=document.createElement('div');row.className='ed-row';
      const inp=document.createElement('input');inp.type='text';inp.value=b.label;
      inp.addEventListener('input',()=>{
        b.label=inp.value;
        if(arr===state.stageButtons)renderStageButtons();else renderKindButtons();
      });
      const up=btn('▲','',()=>{if(i>0){const t=arr[i-1];arr[i-1]=arr[i];arr[i]=t;renderEditorLists();if(arr===state.stageButtons)renderStageButtons();else renderKindButtons();}});
      const dn=btn('▼','',()=>{if(i<arr.length-1){const t=arr[i+1];arr[i+1]=arr[i];arr[i]=t;renderEditorLists();if(arr===state.stageButtons)renderStageButtons();else renderKindButtons();}});
      up.title='Переместить выше';dn.title='Переместить ниже';
      row.appendChild(inp);row.appendChild(up);row.appendChild(dn);
      host.appendChild(row);
    });
  });
}

function buildFloorEditor(f){
  const host=$('ed-object');host.innerHTML='';
  const t=document.createElement('div');t.className='ed-title';t.textContent=f.title;host.appendChild(t);

  host.appendChild(field('Название этажа',inputText(f.title,v=>{
    f.title=v;t.textContent=v;render();
  })));
  host.appendChild(field('Подпись этапа',inputText(f.stageName,v=>{f.stageName=v;render();})));
  host.appendChild(field('Описание маршрута',inputArea(f.description,v=>{f.description=v;})));

  const stageSel=document.createElement('select');
  [1,2,3,4].forEach(n=>{const o=document.createElement('option');o.value=n;o.textContent='Этап '+n;stageSel.appendChild(o)});
  stageSel.value=f.stage;
  stageSel.addEventListener('change',()=>{f.stage=Number(stageSel.value);render();});
  host.appendChild(field('Этап',stageSel));

  const bts=document.createElement('div');bts.className='ed-btns';
  bts.appendChild(btn('⧉ Клонировать комнату','good',()=>addRoom(f)));
  host.appendChild(bts);

  const info=document.createElement('p');info.className='ed-hint';
  info.textContent='Комнат: '+f.rooms.length+' · связей: '+f.edges.length+'. Кликните по комнате, чтобы изменить её свойства, или перетащите её мышью.';
  host.appendChild(info);
}

function selectedRoomEntries(){
  return multiSelection.map(item=>{
    if(item.type==='room'){
      const floor=state.floors.find(candidate=>candidate.id===item.floorId),room=floor?.rooms.find(candidate=>candidate.id===item.roomId);
      return room?{room,ctx:{type:'floor',floor}}:null;
    }
    const wing=state.wings.find(candidate=>candidate.id===item.wingId),room=wing?.rooms.find(candidate=>candidate.id===item.roomId);
    return room?{room,ctx:{type:'wing',wing}}:null;
  }).filter(Boolean);
}
function buildGroupEditor(){
  const entries=selectedRoomEntries(),host=$('ed-object');host.innerHTML='';
  const title=document.createElement('div');title.className='ed-title';title.textContent='ГРУППА · '+entries.length+' КОМНАТ';host.appendChild(title);
  const hint=document.createElement('p');hint.className='ed-hint';hint.textContent='Изменения ниже применяются ко всем выбранным комнатам. Связи, координаты и объекты сохраняются.';host.appendChild(hint);
  const kindSel=document.createElement('select');const mixed=entries.some(entry=>entry.room.kind!==entries[0]?.room.kind);
  const empty=document.createElement('option');empty.value='';empty.textContent=mixed?'— оставить текущие типы —':'Выбрать тип комнаты…';kindSel.appendChild(empty);
  KINDS.forEach(k=>{const option=document.createElement('option');option.value=k[0];option.textContent=k[1];kindSel.appendChild(option);});
  kindSel.addEventListener('change',()=>{if(!kindSel.value)return;entries.forEach(entry=>entry.room.kind=kindSel.value);render();buildGroupEditor();});
  host.appendChild(field('Общий тип комнат',kindSel));
  const sides=[['north','Север'],['east','Восток'],['south','Юг'],['west','Запад']];
  const doors=document.createElement('div');doors.className='ed-btns';
  sides.forEach(([side,label])=>{doors.appendChild(btn('Открыть '+label,'',()=>{entries.forEach(entry=>{ensureRoomGeometry(entry.room);entry.room.doors[side]=true;entry.room.doorCells[side]=[4];});render();toast('Проём применён к группе');}));doors.appendChild(btn('Закрыть '+label,'',()=>{entries.forEach(entry=>{ensureRoomGeometry(entry.room);entry.room.doors[side]=false;entry.room.doorCells[side]=[];});render();toast('Стена применена к группе');}));});
  host.appendChild(field('Массовая настройка проёмов',doors));
  const objects=entries.flatMap(entry=>roomObjects(entry.room));
  const objectActions=document.createElement('div');objectActions.className='ed-btns';
  const applyObjects=(change,message)=>{objects.forEach(change);render();buildGroupEditor();toast(message+' · объектов: '+objects.length);};
  objectActions.appendChild(btn('Включить все объекты','',()=>applyObjects(object=>{object.enabled=true;},'Объекты включены')));
  objectActions.appendChild(btn('Выключить все объекты','',()=>applyObjects(object=>{object.enabled=false;},'Объекты выключены')));
  objectActions.appendChild(btn('Включить коллизию','',()=>applyObjects(object=>{object.collidable=true;},'Коллизия включена')));
  objectActions.appendChild(btn('Выключить коллизию','',()=>applyObjects(object=>{object.collidable=false;},'Коллизия выключена')));
  host.appendChild(field('Массовые операции над объектами ('+objects.length+')',objectActions));
  let scaleFactor=1;
  const scaleActions=document.createElement('div');scaleActions.className='ed-two';
  scaleActions.appendChild(field('Множитель масштаба',inputNumber(1,value=>{scaleFactor=Math.max(0.05,value);})));
  scaleActions.appendChild(btn('Применить масштаб','good',()=>applyObjects(object=>{object.scale=object.scale||{x:1,y:1,z:1};object.scale.x=Math.max(0.05,object.scale.x*scaleFactor);object.scale.y=Math.max(0.05,object.scale.y*scaleFactor);object.scale.z=Math.max(0.05,object.scale.z*scaleFactor);},'Масштаб применён')));
  host.appendChild(scaleActions);
  const info=document.createElement('p');info.className='ed-hint';info.textContent='Для выбора: удерживайте Shift и нажимайте комнаты. Перетаскивание любой выбранной комнаты перемещает всю группу.';host.appendChild(info);
}

function buildRoomEditor(room,ctx){
  const host=$('ed-object');host.innerHTML='';
  const t=document.createElement('div');t.className='ed-title';t.textContent=room.name||'Комната';host.appendChild(t);

  host.appendChild(field('Название',inputText(room.name,v=>{room.name=v;t.textContent=v||'Комната';render();})));
  host.appendChild(field('⚔ Враги',inputArea(room.enemies,v=>{room.enemies=v;})));
  host.appendChild(field('◆ Предметы',inputArea(room.items,v=>{room.items=v;})));

  const kindSel=document.createElement('select');
  KINDS.forEach(k=>{const o=document.createElement('option');o.value=k[0];o.textContent=k[1];kindSel.appendChild(o)});
  kindSel.value=room.kind||'room';
  kindSel.addEventListener('change',()=>{room.kind=kindSel.value;if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);});
  host.appendChild(field('Тип комнаты',kindSel));

  host.appendChild(buildRoomGeometryEditor(room));
  host.appendChild(buildLevelObjectsEditor(room));

  const posWrap=document.createElement('div');posWrap.className='ed-two';
  posWrap.appendChild(field('Колонка (c)',inputNumber(room.c,v=>{room.c=v;if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);})));
  posWrap.appendChild(field('Ряд (r)',inputNumber(room.r,v=>{room.r=v;if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);})));
  host.appendChild(posWrap);

  if(ctx.type==='floor'){
    const fs=document.createElement('select');
    state.floors.forEach(f=>{const o=document.createElement('option');o.value=f.id;o.textContent=f.title;fs.appendChild(o)});
    fs.value=ctx.floor.id;
    fs.addEventListener('change',()=>{
      const from=ctx.floor;
      const to=state.floors.filter(x=>x.id===fs.value)[0];
      if(!to||to===from)return;
      from.rooms=from.rooms.filter(x=>x!==room);
      from.edges=from.edges.filter(e=>e[0]!==room.id&&e[1]!==room.id);
      to.rooms.push(room);
      selectRoom(to.id,room.id);
      toast('Комната перенесена на «'+to.title+'»');
    });
    host.appendChild(field('Этаж размещения',fs));
  }

  /* связи */
  const list=ctx.type==='floor'?ctx.floor.edges:ctx.wing.edges;
  const roomSet=ctx.type==='floor'?ctx.floor.rooms:ctx.wing.rooms;
  const h=document.createElement('div');h.className='ed-f';const sp=document.createElement('span');sp.textContent='Связи';h.appendChild(sp);
  const chips=document.createElement('div');chips.className='chips';
  const mine=list.filter(e=>e[0]===room.id||e[1]===room.id);
  if(!mine.length){const e=document.createElement('span');e.className='ed-hint';e.textContent='Связей нет';chips.appendChild(e);}
  mine.forEach(e=>{
    const otherId=e[0]===room.id?e[1]:e[0];
    const other=roomSet.filter(x=>x.id===otherId)[0];
    const chip=document.createElement('span');chip.className='chip';
    const b=document.createElement('b');b.textContent=other?other.name:'?';chip.appendChild(b);
    const x=document.createElement('i');x.textContent='×';x.title='Удалить связь';
    x.addEventListener('click',()=>{
      const idx=list.indexOf(e);if(idx>=0)list.splice(idx,1);
      if(ctx.type==='wing'){const si=ctx.wing.shortcuts.indexOf(e);if(si>=0)ctx.wing.shortcuts.splice(si,1);}
      if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);
    });
    chip.appendChild(x);chips.appendChild(chip);
  });
  h.appendChild(chips);
  host.appendChild(h);

  const addSel=document.createElement('select');
  const empty=document.createElement('option');empty.value='';empty.textContent='＋ добавить связь…';addSel.appendChild(empty);
  roomSet.forEach(o=>{
    if(o.id===room.id)return;
    const connected=list.some(e=>(e[0]===room.id&&e[1]===o.id)||(e[1]===room.id&&e[0]===o.id));
    if(connected)return;
    const op=document.createElement('option');op.value=o.id;op.textContent=o.name;addSel.appendChild(op);
  });
  addSel.addEventListener('change',()=>{
    if(!addSel.value)return;
    list.push([room.id,addSel.value]);
    if(ctx.type==='floor')selectRoom(ctx.floor.id,room.id);else selectWingRoom(ctx.wing.id,room.id);
  });
  host.appendChild(addSel);

  const bts=document.createElement('div');bts.className='ed-btns';
  bts.appendChild(btn('⧉ Клонировать комнату целиком','',()=>{
    const copy=cloneRoomForEditor(room,roomSet);
    roomSet.push(copy);
    list.push([room.id,copy.id]);
    if(ctx.type==='floor')selectRoom(ctx.floor.id,copy.id);else selectWingRoom(ctx.wing.id,copy.id);
  }));
  bts.appendChild(btn('🗑 Удалить комнату','danger',()=>{
    if(!confirm('Удалить комнату «'+room.name+'»?'))return;
    const i=roomSet.indexOf(room);if(i>=0)roomSet.splice(i,1);
    for(let k=list.length-1;k>=0;k--){if(list[k][0]===room.id||list[k][1]===room.id)list.splice(k,1);}
    if(ctx.type==='wing'){for(let k=ctx.wing.shortcuts.length-1;k>=0;k--){const s=ctx.wing.shortcuts[k];if(s[0]===room.id||s[1]===room.id)ctx.wing.shortcuts.splice(k,1);}}
    if(ctx.type==='floor')selectFloor(ctx.floor.id);else selectFloor((state.floors.filter(f=>f.stage===ctx.wing.stage)[0]||state.floors[0]).id);
    toast('Комната удалена');
  }));
  host.appendChild(bts);
}

function renderObjectEditor(){
  if(!selection){$('ed-object').innerHTML='<p class="ed-hint">Кликните по комнате или этажу на схеме.</p>';return;}
  if(multiSelection.length>1){buildGroupEditor();return;}
  if(selection.type==='floor'){
    const f=state.floors.filter(x=>x.id===selection.floorId)[0];if(f)buildFloorEditor(f);
  }else if(selection.type==='room'){
    const f=state.floors.filter(x=>x.id===selection.floorId)[0];if(!f)return;
    const r=f.rooms.filter(x=>x.id===selection.roomId)[0];if(r)buildRoomEditor(r,{type:'floor',floor:f});
  }else if(selection.type==='wing-room'){
    const w=state.wings.filter(x=>x.id===selection.wingId)[0];if(!w)return;
    const r=w.rooms.filter(x=>x.id===selection.roomId)[0];if(r)buildRoomEditor(r,{type:'wing',wing:w});
  }
}

function addRoom(f){
  const used={};f.rooms.forEach(r=>{used[r.c+','+r.r]=true});
  let c=0,r=3;
  outer:for(let rr=0;rr<6;rr++){for(let cc=0;cc<6;cc++){if(!used[cc+','+rr]){c=cc;r=rr;break outer;}}}
  const source=f.rooms[0];
  const room=source?cloneRoomForEditor(source,f.rooms,c,r):{id:newRoomId(),name:'Новая комната',c:c,r:r,kind:'room',enemies:'—',items:'—'};
  f.rooms.push(room);
  if(source)f.edges.push([source.id,room.id]);
  selectRoom(f.id,room.id);
  toast(source?'Комната клонирована на «'+f.title+'»':'Создана новая пустая комната на «'+f.title+'»');
}

/* ================= СОХРАНЕНИЕ ================= */

;

/* --- tools/level-editor/js/storage.js --- */
function toast(msg){
  const t=$('toast');t.textContent=msg;t.classList.add('show');
  clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),1900);
}
function saveState(){
  try{
    const nextJSON=JSON.stringify(state),previousJSON=localStorage.getItem(STORAGE_KEY);
    if(previousJSON&&previousJSON!==nextJSON)localStorage.setItem(BACKUP_KEY,previousJSON);
    localStorage.setItem(STORAGE_KEY,nextJSON);
    lastSavedStateJSON=nextJSON;
    $('save-state').textContent='Сохранено в браузере · '+new Date().toLocaleTimeString();
    postToGame('BB_MAP_EDITOR_SAVE',{map:cloneEditorState(state)});
    toast('Сохранено');
  }catch(e){
    $('save-state').textContent='Хранилище недоступно — используйте экспорт JSON';
    toast('Не удалось сохранить в браузере');
  }
}
function readMapVersions(){
  try{const parsed=JSON.parse(localStorage.getItem(VERSIONS_KEY)||'[]');return Array.isArray(parsed)?parsed:[];}catch(e){return []}
}
function renderMapVersions(){
  const select=$('map-version-select');if(!select)return;
  const versions=readMapVersions(),previous=select.value;select.innerHTML='';
  const empty=document.createElement('option');empty.value='';empty.textContent='Выберите версию карты…';select.appendChild(empty);
  versions.forEach(version=>{const option=document.createElement('option');option.value=version.id;option.textContent=`${version.label} · ${new Date(version.savedAt).toLocaleString()}`;select.appendChild(option);});
  if(versions.some(version=>version.id===previous))select.value=previous;
  const status=$('map-version-status');if(status)status.textContent=versions.length?`Сохранено версий: ${versions.length}`:'Версий пока нет';
}
function saveMapVersion(){
  try{
    const versions=readMapVersions();
    versions.unshift({id:'v-'+Date.now(),label:'Версия '+(versions.length+1),savedAt:Date.now(),map:cloneEditorState(state)});
    localStorage.setItem(VERSIONS_KEY,JSON.stringify(versions.slice(0,20)));
    renderMapVersions();toast('Версия карты сохранена');
  }catch(e){toast('Не удалось сохранить версию карты')}
}
function restoreMapVersion(){
  const id=$('map-version-select')?.value;if(!id){toast('Сначала выберите версию');return;}
  const version=readMapVersions().find(candidate=>candidate.id===id);if(!version)return;
  if(!confirm(`Восстановить ${version.label}? Текущие изменения останутся до сохранения.`))return;
  captureHistory();state=cloneEditorState(version.map);renderEditorState();
  $('save-state').textContent=`${version.label} восстановлена · сохраните карту, чтобы применить`;
  toast('Версия восстановлена');
}
function deleteMapVersion(){
  const id=$('map-version-select')?.value;if(!id){toast('Сначала выберите версию');return;}
  const versions=readMapVersions().filter(candidate=>candidate.id!==id);
  try{localStorage.setItem(VERSIONS_KEY,JSON.stringify(versions));renderMapVersions();toast('Версия удалена');}catch(e){toast('Не удалось удалить версию')}
}
function restoreBackup(){
  try{
    const backup=localStorage.getItem(BACKUP_KEY);
    if(!backup){toast('Резервной копии пока нет');return;}
    if(!confirm('Восстановить предыдущую сохранённую версию карты? Текущие несохранённые изменения останутся в редакторе до нового сохранения.'))return;
    const restored=JSON.parse(backup);
    if(!restored||!Array.isArray(restored.floors)||!Array.isArray(restored.wings))throw new Error('bad backup');
    captureHistory();state=restored;renderEditorState();
    $('save-state').textContent='Восстановлена резервная версия · сохраните её, чтобы применить';
    toast('Резервная версия восстановлена');
  }catch(e){toast('Не удалось восстановить резервную копию');}
}
function loadState(){
  try{
    const s=localStorage.getItem(STORAGE_KEY);
    if(!s)return false;
    const o=JSON.parse(s);
    if(!o||!o.floors||!o.stageButtons)return false;
    state=o;
    $('save-state').textContent='Загружено сохранение из браузера';
    renderMapVersions();
    return true;
  }catch(e){return false;}
}
function exportJSON(){
  try{
    const blob=new Blob([JSON.stringify(state,null,1)],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='bloodborne-map.json';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    toast('Файл выгружен');
  }catch(e){toast('Экспорт недоступен')}
}

/* ================================================================= */
/* ================= НОВЫЕ ФУНКЦИИ: 3D, ВАЛИДАЦИЯ, MANUS ========= */
/* ================================================================= */

// 1. ГЕНЕРАЦИЯ ДАННЫХ ДЛЯ THREE.JS

;

/* --- tools/level-editor/js/game-data.js --- */
/* Типизированный генератор dev-данных подключается из classic runtime bundle. */
function generateThreeJSData(){
  return generateThreeJSDataTyped(state);
}

// Валидатор карты находится в validation.js и сохраняет отдельный legacy API.

;

/* --- tools/level-editor/js/validation.js --- */
const DOOR_SIDES=['north','east','south','west'];
let validationIssueRooms=new Map(),validationIssueCells=new Map(),validationIssueObjects=new Set();
function resetValidationHighlights(){validationIssueRooms=new Map();validationIssueCells=new Map();validationIssueObjects=new Set();}
function markValidationIssue(room,level,cells,object){
  if(!room?.id)return;
  const current=validationIssueRooms.get(room.id);
  if(current!=='error')validationIssueRooms.set(room.id,level==='error'?'error':'warning');
  if(object?.id)validationIssueObjects.add(object.id);
  if(cells?.length){const set=validationIssueCells.get(room.id)||new Set();cells.forEach(cell=>set.add(cell));validationIssueCells.set(room.id,set);}
}
function validationFootprint(room,object,canonical){return validationFootprintTyped(room,object,canonical);}
function validateRoomObjectIntersections(room,errors,warnings,canonical){
  (room.objects||[]).forEach(object=>{
    const issues=validationObjectIntersectionsTyped(room,object,canonical);
    issues.forEach(issue=>{
      const label=issue.label;
      if(issue.kind==='bounds'){
        const message=`${issue.collidable?'❌':'⚠️'} Объект "${label}" в комнате "${room.name}" выходит за пределы комнаты.`;
        (issue.collidable?errors:warnings).push(message);
        markValidationIssue(room,issue.collidable?'error':'warning',[],object);
      }else if(issue.kind==='wall'){
        const message=`${issue.collidable?'❌':'⚠️'} Объект "${label}" в комнате "${room.name}" пересекается со стеной (клетки ${issue.cells.slice(0,4).join(', ')}${issue.cells.length>4?'…':''}).`;
        (issue.collidable?errors:warnings).push(message);
        markValidationIssue(room,issue.collidable?'error':'warning',issue.cells,object);
      }else{
        errors.push(`❌ Коллизионный объект "${label}" в комнате "${room.name}" перекрывает дверной проход (клетки ${issue.cells.slice(0,4).join(', ')}${issue.cells.length>4?'…':''}).`);
        markValidationIssue(room,'error',issue.cells,object);
      }
    });
  });
}
function validateRoomDoorState(room,errors,warnings){
  const result=validationRoomDoorStateTyped(room);
  errors.push(...result.errors);warnings.push(...result.warnings);
}
function validateDoorConnections(rooms,edges,errors,warnings){
  const result=validationDoorConnectionsTyped(rooms,edges);
  errors.push(...result.errors);warnings.push(...result.warnings);
}
function validateObjectLinks(rooms,errors,warnings){
  const result=validationObjectLinksTyped(rooms);
  errors.push(...result.errors);warnings.push(...result.warnings);
  result.issues.forEach(issue=>{
    const room=rooms.find(candidate=>candidate.id===issue.roomId);
    const object=room?.objects?.find(candidate=>candidate.id===issue.objectId);
    if(room&&object)markValidationIssue(room,'error',[],object);
  });
}
function validateMap() {
  const errors = [];
  const warnings = [];
  resetValidationHighlights();
  const allRooms = [];
  const allEdges = [];

  state.floors.forEach(f => {
    f.rooms.forEach(r => allRooms.push({ ...r, floorName: f.title }));
    f.edges.forEach(e => allEdges.push(e));
  });
  state.wings.forEach(w => {
    w.rooms.forEach(r => allRooms.push({ ...r, floorName: w.title }));
    w.edges.forEach(e => allEdges.push(e));
  });

  validateObjectLinks(allRooms,errors,warnings);

  // Проверки 1–3: топология карты.
  const topology=validationTopologyTyped(allRooms,allEdges);
  errors.push(...topology.errors);warnings.push(...topology.warnings);

  // Проверка 3.5: автоматическая проходимость, тупики и заблокированные события.
  const playability=validationPlayabilityTyped(allRooms,allEdges);
  errors.push(...playability.errors);warnings.push(...playability.warnings);

  // Проверка 4: геометрия, двери и объекты.
  allRooms.forEach(room=>{
    errors.push(...validationFormatTyped(room));
    validateRoomDoorState(room,errors,warnings);
    validateRoomObjectIntersections(room,errors,warnings,state.sourceLayout==='spider-castle-canonical');
  });

  // Проверка 5: соседние комнаты, точные проходы и соответствие графу.
  state.floors.forEach(f=>validateDoorConnections(f.rooms,f.edges,errors,warnings));
  state.wings.forEach(w=>validateDoorConnections(w.rooms,w.edges,errors,warnings));

  // Вывод результата
  const outputDiv = document.createElement('div');
  outputDiv.className = 'editor-validation-dialog';
  let html = '<h3 class="validation-heading">Результат проверки</h3>';
  if (errors.length === 0 && warnings.length === 0) html += '<p class="validation-ok">✅ Ошибок не найдено! Карта топологически корректна.</p>';
  else {
    if (errors.length > 0) html += '<div class="validation-errors"><b>ОШИБКИ:</b><br>' + errors.join('<br>') + '</div>';
    if (warnings.length > 0) html += '<div class="validation-warnings"><b>ПРЕДУПРЕЖДЕНИЯ:</b><br>' + warnings.join('<br>') + '</div>';
  }
  html += '<button class="validation-close" data-validation-close="true">Закрыть</button>';
  outputDiv.innerHTML = html;
  document.body.appendChild(outputDiv);
  refreshValidationHighlights();
}

// 3. THREE.JS 3D ПРЕВЬЮ
let scene, camera, renderer, levelGroup, is3DAnimating = false;

;

/* --- tools/level-editor/js/preview-3d.js --- */
function addPreviewObjectLabel(room,object,placement){
  if(typeof document==='undefined'||!THREE.SpriteMaterial)return;
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=64;
  const context=canvas.getContext('2d');if(!context)return;
  context.clearRect(0,0,canvas.width,canvas.height);context.fillStyle='rgba(8,10,12,.86)';context.fillRect(2,2,316,60);
  context.strokeStyle='#d6c590';context.lineWidth=2;context.strokeRect(2,2,316,60);
  context.fillStyle='#f4ead0';context.font='bold 22px Arial';context.textAlign='center';context.textBaseline='middle';
  const type=String(object.type||'object').toUpperCase(),id=String(object.id||'без-id');context.fillText(type+' · '+id,160,32);
  const texture=new THREE.CanvasTexture(canvas);texture.needsUpdate=true;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
  sprite.position.set(placement.x,room.position.y+((Number(object.y)||0)+2.4)*placement.factor,placement.z);
  sprite.scale.set(4.4*placement.factor,.88*placement.factor,1);sprite.userData={editorObjectLabel:true,editorObjectId:object.id,editorObjectType:object.type};levelGroup.add(sprite);
}

function addPreviewObjectLink(sourceRoom,sourceObject,targetRoom,targetObject){
  const source=previewObjectPoint(sourceRoom,sourceObject),target=previewObjectPoint(targetRoom,targetObject);
  const geometry=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(source.x,source.y,source.z),new THREE.Vector3(target.x,target.y,target.z)]);
  const material=new THREE.LineBasicMaterial({color:sourceObject.type==='lever'?0x62e58a:0xe0ad59,transparent:true,opacity:.9,depthTest:false});
  const line=new THREE.Line(geometry,material);line.userData={editorObjectLink:true,sourceObjectId:sourceObject.id,targetObjectId:targetObject.id};levelGroup.add(line);
  const endpoint=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0x60a5fa,depthTest:false}));
  endpoint.position.set(target.x,target.y,target.z);endpoint.userData={editorObjectLinkEndpoint:true,targetObjectId:targetObject.id};levelGroup.add(endpoint);
}

function addPreviewObjectVisual(room,object){
  if(object.enabled===false||object.type==='stair'||(object.type==='lift'&&object.variant==='canonical'))return;
  const placement=previewObjectPlacement(room,object),visual=previewObjectVisualTyped(object),factor=placement.factor;
  addPreviewObjectLabel(room,object,placement);
  const amount=Math.max(1,visual.amount),material=new THREE.MeshStandardMaterial({color:visual.color,roughness:.82,metalness:object.type==='lever'?.35:.02});
  for(let index=0;index<amount;index++){
    const spread=amount>1?(index-(amount-1)/2)*.8*factor:0;let geometry;
    if(visual.kind==='sphere')geometry=new THREE.SphereGeometry(Math.max(.12,visual.width*factor/2),10,8);
    else if(visual.kind==='cylinder')geometry=new THREE.CylinderGeometry(Math.max(.08,visual.width*factor/2),Math.max(.08,visual.depth*factor/2),Math.max(.1,visual.height*factor),10);
    else if(visual.kind==='puddle')geometry=new THREE.PlaneGeometry(visual.width*factor,visual.depth*factor);
    else if(visual.kind==='marker')geometry=new THREE.OctahedronGeometry(Math.max(.12,visual.width*factor),0);
    else geometry=new THREE.BoxGeometry(visual.width*factor,Math.max(.1,visual.height*factor),visual.depth*factor);
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(placement.x+spread,room.position.y+((Number(object.y)||0)+visual.yOffset)*factor,placement.z);
    if(visual.kind==='puddle')mesh.rotation.x=-Math.PI/2;else mesh.rotation.y=(Number(object.rotation)||0)*Math.PI/180;
    mesh.userData={editorObjectId:object.id,editorObjectType:object.type};levelGroup.add(mesh);
  }
}

function init3DPreview() {
  const container = $('canvas3d-container');
  const canvas = $('canvas3d');
  
  if (renderer) return; // Уже инициализировано

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a0a);

  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 40, 60);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);

  // Свет
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(20, 50, 20);
  scene.add(dirLight);

  buildLevelFromJSON(generateThreeJSData());
  addPlayerControls3D(canvas);
  
  is3DAnimating = true;
  animate3D();
}

function buildLevelFromJSON(levelData) {
  if (levelGroup) scene.remove(levelGroup);
  levelGroup = new THREE.Group();
  
  const roomColors = {
    start: 0x4ade80, room: 0x376376, lantern: 0xe8c77f,
    lift: 0x8ec3d5, rope: 0xeacb86, boss: 0xf87171,
    secret: 0x997348, shortcut: 0x60a5fa, dead: 0x555555
  };
  const objectIndex=new Map();
  levelData.rooms.forEach(room=>(room.objects||[]).forEach(object=>{if(object.id)objectIndex.set(object.id,{room,object});}));

  levelData.rooms.forEach(room => {
    // Для карт с grid показываем настоящую клеточную геометрию.
    if(Array.isArray(room.grid)&&room.grid.length===9){
      const cell=room.size.w/9,wallMat=new THREE.MeshStandardMaterial({color:roomColors[room.type]||0x888888});
      for(let z=0;z<9;z++)for(let x=0;x<9;x++)if(room.grid[z][x]===0){
        const cx=room.position.x-room.size.w/2+(x+.5)*cell,cz=room.position.z-room.size.d/2+(z+.5)*cell;
        const floorCell=new THREE.Mesh(new THREE.PlaneGeometry(cell,cell),new THREE.MeshStandardMaterial({color:0x1a1a1a,side:THREE.DoubleSide}));floorCell.rotation.x=-Math.PI/2;floorCell.position.set(cx,room.position.y,cz);levelGroup.add(floorCell);
        [[-1,0,'west'],[1,0,'east'],[0,-1,'north'],[0,1,'south']].forEach(([dx,dz,side])=>{
          const nx=x+dx,nz=z+dz;if(nx>=0&&nx<9&&nz>=0&&nz<9&&room.grid[nz][nx]===0)return;
          const cells=Array.isArray(room.doorCells?.[side])?room.doorCells[side]:null;
          if(cells?cells.includes((side==='north'||side==='south')?x:z):((side==='north'||side==='south')&&x===4&&room.doors?.[side])||((side==='east'||side==='west')&&z===4&&room.doors?.[side]))return;
          const wall=new THREE.Mesh(new THREE.BoxGeometry(dx?0.16:cell,room.size.h/2,dz?0.16:cell),wallMat);wall.position.set(cx+dx*cell/2,room.position.y+room.size.h/4,cz+dz*cell/2);levelGroup.add(wall);
        });
      }
    }else{
    // Стены комнаты (полупрозрачные)
    const geometry = new THREE.BoxGeometry(room.size.w, room.size.h, room.size.d);
    const material = new THREE.MeshStandardMaterial({
      color: roomColors[room.type] || 0x888888,
      transparent: true, opacity: 0.4, side: THREE.BackSide
    });
    const roomMesh = new THREE.Mesh(geometry, material);
    roomMesh.position.set(room.position.x, room.position.y + room.size.h / 2, room.position.z);
    levelGroup.add(roomMesh);

    // Пол
    const floorGeo = new THREE.PlaneGeometry(room.size.w, room.size.d);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, side: THREE.DoubleSide });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(room.position.x, room.position.y, room.position.z);
    levelGroup.add(floor);
    }

    // Фонарь
    if (room.hasLantern) {
      const light = new THREE.PointLight(0xffd700, 1.5, 25);
      light.position.set(room.position.x, room.position.y + 5, room.position.z);
      levelGroup.add(light);
      const lanternGeo = new THREE.SphereGeometry(0.5, 16, 16);
      const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
      const lantern = new THREE.Mesh(lanternGeo, lanternMat);
      lantern.position.copy(light.position);
      levelGroup.add(lantern);
    }

    // Вертикальные объекты канонической карты. Координаты редактора
    // хранятся в игровых единицах, поэтому для компактного preview
    // масштабируются вместе с комнатой 54 -> 12.
    (room.objects || []).filter(object => object.enabled !== false && (object.type === 'stair' || (object.type === 'lift' && object.variant === 'canonical'))).forEach(object => {
      const placement = previewObjectPlacement(room, object), factor = placement.factor;
      const {x: ox, z: oz, lower, upper} = placement;
      addPreviewObjectLabel(room,object,placement);
      if (object.type === 'stair') {
        const count = Math.ceil((object.run || 28) / 3), material = new THREE.MeshStandardMaterial({ color: 0x77727b });
        for (let i = 0; i < count; i++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry((object.width || 4.8) * factor, 0.18, Math.max(0.25, (object.run || 28) * factor / count - 0.05)), material);
          step.position.set(ox, lower + (i + 1) * (upper - lower) / count, oz + (i + 0.5) * (object.run || 28) * factor / count);
          levelGroup.add(step);
        }
      } else {
        const platformMaterial = new THREE.MeshStandardMaterial({ color: 0x8ec3d5, metalness: 0.5 });
        [lower, upper].forEach(y => { const platform = new THREE.Mesh(new THREE.BoxGeometry((object.width || 4.8) * factor, 0.18, (object.width || 4.8) * factor), platformMaterial); platform.position.set(ox, y + 0.25, oz); levelGroup.add(platform); });
        const liftGuide = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, Math.max(0.2, upper - lower), 8), platformMaterial); liftGuide.position.set(ox, (lower + upper) / 2, oz); levelGroup.add(liftGuide);
      }
    });

    // Все остальные объекты редактора получают простую, но различимую preview-геометрию.
    (room.objects || []).forEach(object => addPreviewObjectVisual(room, object));
    (room.objects || []).forEach(object=>{
      if(object.enabled===false)return;
      const targetIds=[object.targetObjectId,...(Array.isArray(object.targetObjectIds)?object.targetObjectIds:[])].map(targetId=>String(targetId||'').trim()).filter((targetId,index,all)=>!!targetId&&all.indexOf(targetId)===index);
      targetIds.forEach(targetId=>{
        const target=objectIndex.get(targetId);if(!target||target.object.enabled===false)return;
        addPreviewObjectLink(room,object,target.room,target.object);
      });
    });

    // Двери / Связи
    room.connections.forEach(conn => {
      const target = levelData.rooms.find(r => r.id === conn.target);
      if (!target) return;

      const connectionPoint = previewConnectionPoint(room, target);
      const {x: midX, y: midY, z: midZ} = connectionPoint;

      let doorColor = 0x8b4513; // Коричневый
      if (conn.type === 'shortcut') doorColor = 0x60a5fa; // Синий
      if (room.type === 'boss' || target.type === 'boss') doorColor = 0xdc2626; // Красный

      const doorGeo = new THREE.BoxGeometry(3, 5, 0.3);
      const doorMat = new THREE.MeshStandardMaterial({ color: doorColor });
      const door = new THREE.Mesh(doorGeo, doorMat);
      door.position.set(midX, midY, midZ);
      door.lookAt(target.position.x, midY, target.position.z);
      levelGroup.add(door);
    });
  });

  scene.add(levelGroup);
  
  // Центрируем камеру на уровне
  if (levelData.rooms.length > 0) {
    const midRoom = levelData.rooms[Math.floor(levelData.rooms.length / 2)];
    camera.position.set(midRoom.position.x, midRoom.position.y + 30, midRoom.position.z + 40);
    camera.lookAt(midRoom.position.x, midRoom.position.y, midRoom.position.z);
  }
}

function addPlayerControls3D(canvas) {
  const keys = {};
  document.addEventListener('keydown', (e) => keys[e.key.toLowerCase()] = true);
  document.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);

  let mouseX = 0, mouseY = 0;
  let isMouseDown = false;

  canvas.addEventListener('mousedown', () => isMouseDown = true);
  canvas.addEventListener('mouseup', () => isMouseDown = false);
  canvas.addEventListener('mouseleave', () => isMouseDown = false);
  canvas.addEventListener('mousemove', (e) => {
    if (isMouseDown) {
      mouseX += e.movementX * 0.005;
      mouseY += e.movementY * 0.005;
      mouseY = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, mouseY));
    }
  });

  // Сохраняем функцию обновления в глобальной области для animate3D
  window.updateCamera3D = function() {
    if (!is3DAnimating) return;
    const speed = 0.5;
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    direction.y = 0;
    direction.normalize();

    const right = new THREE.Vector3();
    right.crossVectors(direction, camera.up).normalize();

    if (keys['w'] || keys['arrowup']) camera.position.addScaledVector(direction, speed);
    if (keys['s'] || keys['arrowdown']) camera.position.addScaledVector(direction, -speed);
    if (keys['a'] || keys['arrowleft']) camera.position.addScaledVector(right, -speed);
    if (keys['d'] || keys['arrowright']) camera.position.addScaledVector(right, speed);
    if (keys['q']) camera.position.y -= speed;
    if (keys['e']) camera.position.y += speed;

    camera.rotation.order = 'YXZ';
    camera.rotation.y = -mouseX;
    camera.rotation.x = -mouseY;
  };
}

function animate3D() {
  if (!is3DAnimating) return;
  requestAnimationFrame(animate3D);
  if (window.updateCamera3D) window.updateCamera3D();
  renderer.render(scene, camera);
}

// 4. ПРОМПТ ДЛЯ MANUS

;

/* --- tools/level-editor/js/clipboard.js --- */
function copyManusPrompt() {
  const jsonData = generateThreeJSData();
  const prompt = `Я обновил карту уровня в редакторе. Вот актуальный JSON с данными:

\`\`\`json
${JSON.stringify(jsonData, null, 2)}
\`\`\`

**ЗАДАЧА ДЛЯ MANUS:**
1. Возьми мой текущий код игры на Three.js (game.js / index.html).
2. Добавь в него функцию \`buildLevelFromJSON(levelData)\`, которая читает этот JSON и строит 3D-мир:
   - Создавай BoxGeometry для каждой комнаты по координатам \`position\` и \`size\`.
   - Если \`type === 'boss'\`, делай комнату/дверь красной.
   - Если \`hasLantern === true\`, добавь PointLight и светящуюся сферу.
   - Создавай двери (BoxGeometry) между комнатами на основе массива \`connections\`. Если \`isShortcut === true\`, делай дверь синей.
3. Вызови эту функцию при инициализации сцены, загрузив данные (можно захардкодить этот JSON в переменную для теста, или загрузить из файла level.json).
4. Добавь простое управление камерой (WASD + мышь), чтобы я мог проверить топологию.
5. Сохрани изменения и опубликуй на GitHub Pages.

**ВАЖНО:** Не переписывай всю игру с нуля! Только добавь функцию построения уровня из JSON и управление камерой для тестов.`;

  navigator.clipboard.writeText(prompt).then(() => {
    toast('✅ Промпт скопирован! Вставьте его в чат с Manus.');
  }).catch(() => {
    toast('❌ Не удалось скопировать. Проверьте разрешения браузера.');
  });
}

// Привязка новых кнопок

;

/* --- tools/level-editor/js/bootstrap.js --- */
$('validate-btn').addEventListener('click', validateMap);
$('preview-3d-btn').addEventListener('click', () => {
  $('modal-3d').classList.add('open');
  // Небольшая задержка, чтобы контейнер отрисовался перед инициализацией Three.js
  setTimeout(() => {
    init3DPreview();
    // Пересчет размера canvas при открытии модального окна
    if (renderer) {
      const container = $('canvas3d-container');
      renderer.setSize(container.clientWidth, container.clientHeight);
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      buildLevelFromJSON(generateThreeJSData()); // Перестроить с актуальными данными
    }
  }, 100);
});
$('close-3d-btn').addEventListener('click', () => {
  $('modal-3d').classList.remove('open');
  is3DAnimating = false; // Остановить рендер для экономии ресурсов
});
$('manus-prompt-btn').addEventListener('click', copyManusPrompt);

// Адаптация размера 3D canvas при ресайзе окна
window.addEventListener('resize', () => {
  if (renderer && $('modal-3d').classList.contains('open')) {
    const container = $('canvas3d-container');
    renderer.setSize(container.clientWidth, container.clientHeight);
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
  }
});

/* ================= ИНИЦИАЛИЗАЦИЯ ================= */
function boot(){
  loadState();
  renderMapVersions();
  resetHistory();
  renderStageButtons();
  renderKindButtons();
  renderEditorLists();
  render();
  selectFloor(state.floors[0].id);
  renderObjectEditor();
  lastSavedStateJSON=JSON.stringify(state);
}

document.querySelectorAll('button[data-stage]').forEach(()=>{}); // заглушка, кнопки создаются динамически

$('edit-toggle').addEventListener('click',()=>{
  editMode=!editMode;
  $('edit-toggle').setAttribute('aria-pressed',String(editMode));
  $('edit-toggle').classList.toggle('on',editMode);
  $('edit-toggle').textContent=editMode?'✓ Режим редактирования':'✎ Включить редактирование';
  document.body.classList.toggle('editing',editMode);
  if(editMode){openDrawer();renderObjectEditor();}
  else{closeDrawer();}
  render();
  toast(editMode?'Редактирование включено: комнаты можно перетаскивать':'Редактирование выключено');
});
$('undo-btn').addEventListener('click',undoEditor);
$('redo-btn').addEventListener('click',redoEditor);
$('ed-close').addEventListener('click',()=>{closeDrawer();});
$('save-btn').addEventListener('click',saveState);
$('map-version-save')?.addEventListener('click',saveMapVersion);
$('map-version-restore')?.addEventListener('click',restoreMapVersion);
$('map-version-delete')?.addEventListener('click',deleteMapVersion);
$('backup-btn').addEventListener('click',restoreBackup);
$('export-btn').addEventListener('click',exportJSON);
$('import-btn').addEventListener('click',()=>$('import-file').click());
$('import-canonical-btn')?.addEventListener('click',importCanonicalLayoutFromGame);
$('import-file').addEventListener('change',e=>{
  const file=e.target.files&&e.target.files[0];if(!file)return;
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const o=JSON.parse(rd.result);
      if(!o||!o.floors)throw new Error('bad');
      captureHistory();
      state=o;
      if(!state.stageButtons)state.stageButtons=[{key:'all',label:'Вся карта'},{key:'1',label:'Этап 1'},{key:'2',label:'Этап 2'},{key:'3',label:'Этап 3'},{key:'4',label:'Этап 4'},{key:'final',label:'Финал'}];
      if(!state.kindButtons)state.kindButtons=[{key:'all',label:'Все типы'},{key:'secret',label:'Секреты'},{key:'shortcut',label:'Шорткаты'},{key:'boss',label:'Боссы'}];
      selection=null;multiSelection=[];
      activeStage='all';activeKind='all';
      renderStageButtons();renderKindButtons();renderEditorLists();
      render();selectFloor(state.floors[0].id);renderObjectEditor();
      toast('Импортировано');
    }catch(err){toast('Ошибка импорта файла')}
  };
  rd.readAsText(file);
  e.target.value='';
});
$('reset-btn').addEventListener('click',()=>{
  if(!confirm('Сбросить карту к исходной схеме? Все правки будут потеряны.'))return;
  captureHistory();
  state=defaultState();
  selection=null;multiSelection=[];activeStage='all';activeKind='all';
  try{localStorage.removeItem(STORAGE_KEY)}catch(e){}
  renderStageButtons();renderKindButtons();renderEditorLists();
  render();selectFloor(state.floors[0].id);renderObjectEditor();
  $('save-state').textContent='Исходная схема';
  if(embeddedMode)saveState();
  toast('Сброшено к оригиналу');
});

document.addEventListener('focusin',event=>beginInputHistory(event.target),true);
document.addEventListener('focusout',finishInputHistory,true);
document.addEventListener('click',event=>{
  if(editMode&&event.target.closest?.('#ed-object button'))captureHistory();
},true);
window.addEventListener('keydown',event=>{
  if(!(event.ctrlKey||event.metaKey)||event.altKey)return;
  const tag=event.target&&event.target.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA'||event.target?.isContentEditable)return;
  if(event.key.toLowerCase()==='z'){
    event.preventDefault();
    if(event.shiftKey)redoEditor();else undoEditor();
  }else if(event.key.toLowerCase()==='y'){
    event.preventDefault();redoEditor();
  }
});

/* делегирование клика по этажам и крыльям (создаются динамически) */
document.addEventListener('click',e=>{
  const floorNode=e.target.closest?e.target.closest('.floor'):null;
  if(floorNode){if(!justDragged)selectFloor(floorNode.dataset.floor);return;}
  const wingNode=e.target.closest?e.target.closest('.wing'):null;
  if(wingNode){
    const f=state.floors.filter(x=>x.stage===Number(wingNode.dataset.stage))[0];
    if(f)selectFloor(f.id);
  }
},true);
document.addEventListener('click',event=>{
  const close=event.target.closest?.('[data-validation-close]');
  if(close){close.parentElement.remove();return;}
  const target=event.target.closest?.('[data-detail-floor]');
  if(!target)return;
  event.preventDefault();
  if(target.dataset.detailRoom)selectRoom(target.dataset.detailFloor,target.dataset.detailRoom);
  else selectFloor(target.dataset.detailFloor);
});
initializeEmbeddedEditor();
boot();
window.selectFloor=selectFloor;
window.selectRoom=selectRoom;
window.selectWingRoom=selectWingRoom;

;
