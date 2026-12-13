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
interface PreviewObjectPoint {
  x: number;
  y: number;
  z: number;
}
interface PreviewObjectVisual {
  kind: 'sphere' | 'box' | 'cylinder' | 'puddle' | 'marker';
  color: number;
  width: number;
  depth: number;
  height: number;
  yOffset: number;
  amount: number;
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

function previewObjectPoint(room: PreviewRoom, object: PreviewObject): PreviewObjectPoint {
  const placement = previewObjectPlacement(room, object);
  return {
    x: placement.x,
    y: room.position.y + ((Number(object.y) || 0) + 1.2) * placement.factor,
    z: placement.z,
  };
}

function previewConnectionPoint(room: PreviewRoom, target: PreviewRoom): PreviewConnectionPoint {
  return {
    x: (room.position.x + target.position.x) / 2,
    y: (room.position.y + target.position.y) / 2 + 2,
    z: (room.position.z + target.position.z) / 2,
  };
}

function previewObjectVisualTyped(object: PreviewObject): PreviewObjectVisual {
  const type = String(object.type || 'decoration');
  const amount = Math.max(1, Math.min(24, Math.floor(Number(object.amount) || 1)));
  const scaleX = Math.max(0.05, Number(object.scale?.x) || 1);
  const scaleZ = Math.max(0.05, Number(object.scale?.z) || 1);
  const defaults: Record<string, PreviewObjectVisual> = {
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
