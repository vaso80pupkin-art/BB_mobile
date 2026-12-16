const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const state = fs.readFileSync(path.join(root, 'js/core/state.js'), 'utf8');
const saveSystem = fs.readFileSync(path.join(root, 'js/core/save-system.js'), 'utf8');
const settings = fs.readFileSync(path.join(root, 'js/ui/settings.js'), 'utf8');
const hud = fs.readFileSync(path.join(root, 'js/ui/hud.js'), 'utf8');
const loop = fs.readFileSync(path.join(root, 'js/gameplay/loop.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/hud-controls-effects.css'), 'utf8');
const bootstrap = fs.readFileSync(path.join(root, 'js/core/bootstrap.js'), 'utf8');
const components = fs.readFileSync(path.join(root, 'css/components.css'), 'utf8');
const music = fs.readFileSync(path.join(root, 'js/audio/music.js'), 'utf8');

test('FPS counter is disabled by default and can be toggled in screen settings', () => {
  assert.match(state, /const fpsCounterURLOverride = new URLSearchParams\(window\.location\.search\)/);
  assert.match(state, /let fpsCounterEnabled = fpsCounterURLOverride/);
  assert.match(settings, /data-stab="screen"|tab === 'screen'/);
  assert.match(settings, /id="fpsCounterCheck"/);
  assert.match(settings, /setFPSCounterEnabled\(e\.target\.checked\)/);
});

test('FPS counter setting is saved and restored', () => {
  assert.match(saveSystem, /fpsCounterEnabled/);
  assert.match(saveSystem, /fpsCounterEnabled = savedSettings\.fpsCounterEnabled === true \|\| fpsCounterURLOverride/);
  assert.match(saveSystem, /setFPSCounterEnabled\(fpsCounterEnabled\)/);
});

test('FPS counter updates from the render loop and is visible in the HUD', () => {
  assert.match(index, /id="fpsCounter"[^>]*hidden/);
  assert.match(hud, /function updateFPSCounter\(/);
  assert.match(hud, /counter\.textContent='FPS '\+Math\.round/);
  assert.match(loop, /updateFPSCounter\(performance\.now\(\)\)/);
  assert.match(css, /\.fps-counter\{/);
});

test('mobile controls use tap fallback and music retries aborted playback', () => {
  assert.match(bootstrap, /function enableTapFallback\(/);
  assert.match(bootstrap, /touchend/);
  assert.match(bootstrap, /difficulty-option/);
  assert.match(components, /touch-action:manipulation/);
  assert.match(music, /error\.name === 'AbortError'/);
  assert.match(music, /musicPlaybackWanted/);
  assert.doesNotMatch(music, /musicActive = false;\s*if\(error && error\.name === 'AbortError'\)/);
});
