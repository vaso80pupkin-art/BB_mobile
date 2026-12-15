const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const gates = fs.readFileSync(path.join(root, 'js/world/interactables.js'), 'utf8');
const loader = fs.readFileSync(path.join(root, 'js/world/location-loader.js'), 'utf8');

const target = {x: -8.931139243952988, z: -10.866602729279542};
const width = 5.45;
const thickness = 0.46;
const gateSpan = width + 2 * 0.26 + 0.42;
const postOffset = width / 2 + 0.26;
const gateX = target.x - postOffset;
const gateZ = target.z;
const collider = {
  minX: gateX - gateSpan / 2,
  maxX: gateX + gateSpan / 2,
  minZ: gateZ - Math.max(thickness, 0.62) / 2,
  maxZ: gateZ + Math.max(thickness, 0.62) / 2,
  minY: 0,
  maxY: 10.6
};

test('stage 0 gate right post is anchored to the supplied passage coordinates', () => {
  assert.match(loader, /STAGE0_SHORTCUT_GATE_POST_TARGET=\{x:-8\.931139243952988,z:-10\.866602729279542\}/);
  assert.match(loader, /postTargetX:STAGE0_SHORTCUT_GATE_POST_TARGET\.x,postTargetZ:STAGE0_SHORTCUT_GATE_POST_TARGET\.z/);
  assert.match(gates, /const gateX=Number\.isFinite\(options\.postTargetX\)\?options\.postTargetX-\(width\/2\+0\.26\):x/);
  assert.equal(gateX + postOffset, target.x);
  assert.equal(gateZ, target.z);
});

test('closed gate collider spans the whole gate width and is registered for movement collision', () => {
  assert.ok(target.x > collider.minX && target.x < collider.maxX);
  assert.ok(target.z >= collider.minZ && target.z <= collider.maxZ);
  assert.match(gates, /const gateSpan=width\+2\*0\.26\+0\.42,gateDepth=Math\.max\(thickness,0\.62\)/);
  assert.match(gates, /wallColliders\.push\(collider\)/);
  assert.match(gates, /wallColliders=wallColliders\.filter\(box=>box!==gate\.collider\)/);
  assert.match(gates, /rebuildWallCollisionGrid\(\)/);
});
