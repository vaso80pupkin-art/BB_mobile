"use strict";
const RUNTIME_DOOR_SIDES = ['north', 'east', 'south', 'west'];
const RUNTIME_DEFAULT_LEVEL_OBJECT = {
    id: 'object-default', type: 'decoration', name: 'Новый объект',
    x: 0, y: 0, z: 0, rotation: 0, scale: { x: 1, y: 1, z: 1 },
    variant: 'default', enemyType: '', amount: 1, collidable: false, enabled: true,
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
