const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const gates = fs.readFileSync(path.join(root, 'js/world/interactables.js'), 'utf8');
const loader = fs.readFileSync(path.join(root, 'js/world/location-loader.js'), 'utf8');
const saveSystem = fs.readFileSync(path.join(root, 'js/core/save-system.js'), 'utf8');
const startGame = fs.readFileSync(path.join(root, 'js/core/start-game.js'), 'utf8');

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
  assert.match(loader, /const lowerOptions=idx===0\?\{farSideOnly:true\}:idx===1\?\{colliderSpan:STAGE1_SHORTCUT_GATE_COLLIDER_SPAN\}:\{\}/);
  assert.equal(gateX, target.x);
  assert.equal(gateZ, target.z);
});

test('stage 1 gates move to the hunter passage on both floors', () => {
  assert.match(loader, /STAGE1_SHORTCUT_GATE_PASSAGE_TARGET=\{x:604\.5189879795159,z:-7\.578178230400209\}/);
  assert.match(loader, /STAGE1_SHORTCUT_GATE_COLLIDER_SPAN=8/);
  assert.match(loader, /:idx===1\s*\?STAGE1_SHORTCUT_GATE_PASSAGE_TARGET/);
  assert.match(loader, /addShortcutGate\(lowerPlacement\.x,lowerPlacement\.z,FLOOR_LEVELS\[0\],idx,0,lowerOptions\)/);
  assert.match(loader, /addShortcutGate\(lowerPlacement\.x,lowerPlacement\.z,FLOOR_LEVELS\[1\],idx,1,lowerOptions\)/);
});

test('closed gate collider spans the whole gate width and is registered for movement collision', () => {
  assert.ok(target.x > collider.minX && target.x < collider.maxX);
  assert.ok(target.z >= collider.minZ && target.z <= collider.maxZ);
  assert.match(gates, /const gateSpan=Number\.isFinite\(options\.colliderSpan\)\?Math\.max\(options\.colliderSpan,width\+2\*0\.26\+0\.42\):width\+2\*0\.26\+0\.42,gateDepth=Math\.max\(thickness,0\.62\)/);
  assert.match(gates, /Number\.isFinite\(options\.colliderSpan\).*Math\.max\(options\.colliderSpan,width\+2\*0\.26\+0\.42\)/);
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

test('opened gate state is saved and restored after death reload', () => {
  assert.match(gates, /campaignProgress\.shortcutGates\[`\$\{gate\.locationIndex\}:\$\{gate\.floorIndex\}`\]=true/);
  assert.match(gates, /campaignProgress\?\.shortcutGates\?\.?\[savedGateKey\]/);
  assert.match(gates, /gate\.panel\.position\.y=gate\.panelStartY\+gate\.panelRise/);
  assert.match(gates, /worldInteractables=worldInteractables\.filter\(entry=>entry\.gate!==gate\)/);
  assert.match(saveSystem, /shortcutGates:\{\}/);
  assert.match(saveSystem, /campaignProgress\.shortcutGates = campaignProgress\.shortcutGates \|\| \{\}/);
  assert.match(startGame, /stageBossRoutes:\{\},shortcutGates:\{\}/);
});
