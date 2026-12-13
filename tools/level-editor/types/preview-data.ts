type PreviewRoom = GameRoom3D;
type PreviewObject = import('./level-editor').LevelObject;

interface PreviewObjectPlacement {
  factor: number;
  x: number;
  z: number;
  lower: number;
  upper: number;
}
interface PreviewConnectionPoint {
  x: number;
  y: number;
  z: number;
}

function previewRoomFactor(room: PreviewRoom): number {
  return room.size.w / 54;
}

function previewObjectPlacement(room: PreviewRoom, object: PreviewObject): PreviewObjectPlacement {
  const factor = previewRoomFactor(room);
  return {
    factor,
    x: room.position.x + (object.x || 0) * factor,
    z: room.position.z + (object.z || 0) * factor,
    lower: room.position.y + (object.lowerY || 0) * factor,
    upper: room.position.y + (object.upperY || 17) * factor,
  };
}

function previewConnectionPoint(room: PreviewRoom, target: PreviewRoom): PreviewConnectionPoint {
  return {
    x: (room.position.x + target.position.x) / 2,
    y: (room.position.y + target.position.y) / 2 + 2,
    z: (room.position.z + target.position.z) / 2,
  };
}
