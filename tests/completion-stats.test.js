const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const state = fs.readFileSync(path.join(root, 'js/core/state.js'), 'utf8');
const saveSystem = fs.readFileSync(path.join(root, 'js/core/save-system.js'), 'utf8');
const startGame = fs.readFileSync(path.join(root, 'js/core/start-game.js'), 'utf8');
const actions = fs.readFileSync(path.join(root, 'js/combat/actions.js'), 'utf8');
const pause = fs.readFileSync(path.join(root, 'js/ui/pause.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/components.css'), 'utf8');

test('play time is formatted as minutes or hours with seconds', () => {
  assert.match(state, /function formatPlayTime\(seconds\)/);
  assert.match(state, /hours>0\?`\$\{String\(hours\)\.padStart\(2,'0'\)\}/);
});

test('play time is saved, restored, and reset only for a new game', () => {
  assert.match(saveSystem, /currentLocation, selectedDifficulty, gameTime, completionTime/);
  assert.match(saveSystem, /gameTime = Number\.isFinite\(d\.gameTime\)/);
  assert.match(saveSystem, /completionTime = Number\.isFinite\(d\.completionTime\)/);
  assert.match(startGame, /gameTime = 0/);
  assert.match(startGame, /completionTime = null/);
});

test('final boss opens a completion summary with difficulty and time', () => {
  assert.match(actions, /currentLocation===LOCATIONS\.length-1/);
  assert.match(actions, /completionTime=gameTime/);
  assert.match(actions, /showCompletionSummary\(\)/);
  assert.match(actions, /getDifficultyConfig\(\)\.label/);
  assert.match(actions, /formatPlayTime\(completionTime\?\?gameTime\)/);
});

test('pause statistics include difficulty and completion time', () => {
  assert.match(pause, /СЛОЖНОСТЬ/);
  assert.match(pause, /ВРЕМЯ ПРОХОЖДЕНИЯ/);
  assert.match(pause, /formatPlayTime\(completionTime \?\? gameTime\)/);
});

test('completion overlay is hidden initially and has required result fields', () => {
  assert.match(index, /id="completionOverlay" hidden/);
  assert.match(index, /id="completionDifficulty"/);
  assert.match(index, /id="completionTime"/);
  assert.match(css, /\.completion-overlay\[hidden\]\{display:none\}/);
});

test('normal and hard completion unlock separate achievements', () => {
  assert.match(state, /\{id:'complete_normal', name:'Закалённый охотник'/);
  assert.match(state, /\{id:'complete_hard', name:'Кошмарный охотник'/);
  assert.match(actions, /selectedDifficulty==='normal'\)unlockAchievement\('complete_normal'\)/);
  assert.match(actions, /selectedDifficulty==='hard'\)unlockAchievement\('complete_hard'\)/);
});
