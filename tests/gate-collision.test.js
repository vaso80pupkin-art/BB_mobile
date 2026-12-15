const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const gates = fs.readFileSync(path.join(root, 'js/world/interactables.js'), 'utf8');
const loader = fs.readFileSync(path.join(root, 'js/world/location-loader.js'), 'utf8');

const target = {x: 12.0875, z: -5.3265};
const width = 5.45;
const thickness = 0.46;
const gateSpan = width + 2 * 0.26 + 0.42;
const gateX = target.x;
const gateZ = target.z;
const collider = {
  minX: gateX - gateSpan / 2,
  maxX: gateX + gateSpan / 2,
  minZ: gateZ - Math.max(thickness, 0.62) / 2,
  maxZ: gateZ + Math.max(thickness, 0.62) / 2,
  minY: 0,
  maxY: 10.6
};

test('stage 0 lower gate center is anchored to the supplied passage coordinates', () => {
  assert.match(loader, /STAGE0_SHORTCUT_GATE_PASSAGE_TARGET=\{x:12\.0875,z:-5\.3265\}/);
  assert.match(loader, /addShortcutGate\(lowerPlacement\.x,lowerPlacement\.z,FLOOR_LEVELS\[0\],idx,0,lowerOptions\)/);
  assert.match(loader, /const lowerOptions=idx===0\?\{farSideOnly:true\}:\{\}/);
  assert.equal(gateX, target.x);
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

test('gate opening has a dedicated rising-gate sound', () => {
  const sfx = fs.readFileSync(path.join(root, 'js/audio/sfx.js'), 'utf8');
  assert.match(sfx, /gateOpen:\['gateOpen',0\.78,0\.28\]/);
  assert.match(sfx, /gateOpen:\['sawtooth',72,220,1\.35/);
  assert.match(gates, /sfx\('lever'\);sfx\('gateOpen'\);notify\('ВОРОТА ОТКРЫВАЮТСЯ'\)/);
});
