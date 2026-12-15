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

test('FPS counter is disabled by default and can be toggled in screen settings', () => {
  assert.match(state, /let fpsCounterEnabled = false/);
  assert.match(settings, /data-stab="screen"|tab === 'screen'/);
  assert.match(settings, /id="fpsCounterCheck"/);
  assert.match(settings, /setFPSCounterEnabled\(e\.target\.checked\)/);
});

test('FPS counter setting is saved and restored', () => {
  assert.match(saveSystem, /fpsCounterEnabled/);
  assert.match(saveSystem, /fpsCounterEnabled = savedSettings\.fpsCounterEnabled === true/);
  assert.match(saveSystem, /setFPSCounterEnabled\(fpsCounterEnabled\)/);
});

test('FPS counter updates from the render loop and is visible in the HUD', () => {
  assert.match(index, /id="fpsCounter"[^>]*hidden/);
  assert.match(hud, /function updateFPSCounter\(/);
  assert.match(hud, /counter\.textContent='FPS '\+Math\.round/);
  assert.match(loop, /updateFPSCounter\(performance\.now\(\)\)/);
  assert.match(css, /\.fps-counter\{/);
});
