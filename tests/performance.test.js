const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const visibility = fs.readFileSync(path.join(root, 'js/rendering/world-visibility.js'), 'utf8');
const pipeline = fs.readFileSync(path.join(root, 'js/rendering/pipeline.js'), 'utf8');
const enemyAi = fs.readFileSync(path.join(root, 'js/gameplay/enemy-ai.js'), 'utf8');
const enemyLoader = fs.readFileSync(path.join(root, 'js/models/enemy-loader.js'), 'utf8');
const actions = fs.readFileSync(path.join(root, 'js/combat/actions.js'), 'utf8');
const sfx = fs.readFileSync(path.join(root, 'js/audio/sfx.js'), 'utf8');
const lifecycle = fs.readFileSync(path.join(root, 'js/world/resource-lifecycle.js'), 'utf8');

test('wall transparency is disabled without removing camera collision', () => {
  assert.doesNotMatch(visibility, /function updateWallTransparency\(/);
  assert.doesNotMatch(visibility, /_wallCameraPositionScratch|_wallHunterCenterScratch|_wallMainDirectionScratch/);
  assert.match(visibility, /function getCameraSafePosition\(/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'js/gameplay/loop.js'), 'utf8'), /updateWallTransparency\(\)/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'js/world/architecture.js'), 'utf8'), /transparent:true,opacity:1/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'js/world/surfaces.js'), 'utf8'), /transparent:true,opacity:1/);
});

test('renderer resize is coalesced to one RAF update', () => {
  assert.match(pipeline, /rendererResizePending=false/);
  assert.match(pipeline, /requestAnimationFrame\(applyRendererResize\)/);
  assert.match(pipeline, /if\(rendererResizePending\)return/);
});

test('nearest point-light selection is cached by spatial cell', () => {
  assert.match(pipeline, /graphicsLightSelectionCell/);
  assert.match(pipeline, /shouldRefreshLight=graphicsLightSelectionDirty\|\|graphicsLightSelectionCell!==lightCell/);
});

test('enemy AI avoids home-distance sqrt work outside returning state', () => {
  assert.match(enemyAi, /const distanceSq = dx\*dx\+dz\*dz\+vertical\*vertical/);
  assert.match(enemyAi, /const distFromHomeSq=homeDx\*homeDx\+homeDz\*homeDz/);
});

test('detached enemy models and mixers are released safely', () => {
  assert.match(enemyLoader, /modelMixer\.uncacheRoot\(previousContainer\)/);
  assert.match(enemyLoader, /disposeWorldObjectResources\(previousContainer,collectSharedWorldResources\(\)/);
  assert.match(actions, /enemy\.modelMixer\.uncacheRoot\(enemy\.modelRoot\|\|enemy\.mesh\)/);
});

test('ambient audio is stopped with the world lifecycle', () => {
  assert.match(sfx, /function stopAmbient\(\)/);
  assert.match(lifecycle, /if\(typeof stopAmbient==='function'\)stopAmbient\(\)/);
});
