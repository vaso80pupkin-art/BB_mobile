const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const state = fs.readFileSync(path.join(root, 'js/core/state.js'), 'utf8');
const bootstrap = fs.readFileSync(path.join(root, 'js/core/bootstrap.js'), 'utf8');
const startGame = fs.readFileSync(path.join(root, 'js/core/start-game.js'), 'utf8');
const saveSystem = fs.readFileSync(path.join(root, 'js/core/save-system.js'), 'utf8');
const enemies = fs.readFileSync(path.join(root, 'js/entities/enemies.js'), 'utf8');
const enemyAi = fs.readFileSync(path.join(root, 'js/gameplay/enemy-ai.js'), 'utf8');
const loader = fs.readFileSync(path.join(root, 'js/world/location-loader.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

 test('difficulty presets match the requested rules', () => {
  assert.match(state, /easy:\s*\{label:'ЛЕГКО', enemyMultiplier:1, enemyCountMultiplier:1, bossMultiplier:1, detectionMultiplier:1, detectionAngle:144, omnidirectionalDetection:false\}/);
  assert.match(state, /normal:\s*\{label:'НОРМАЛЬНО', enemyMultiplier:1, enemyCountMultiplier:2, bossMultiplier:2, detectionMultiplier:1, detectionAngle:240, omnidirectionalDetection:false\}/);
  assert.match(state, /hard:\s*\{label:'ТЯЖЕЛО', enemyMultiplier:4, enemyCountMultiplier:2, bossMultiplier:5, detectionMultiplier:2\.5, detectionAngle:360, omnidirectionalDetection:true\}/);
});

test('new hunt opens three-button difficulty dialog and starts selected mode', () => {
  assert.match(index, /id="difficultyOverlay"/);
  assert.equal((index.match(/data-difficulty=/g) || []).length, 3);
  assert.match(bootstrap, /difficultyOverlay\.classList\.add\('show'\)/);
  assert.match(bootstrap, /startGame\(false,difficulty\)/);
  assert.match(startGame, /selectedDifficulty = isValidDifficulty\(difficulty\) \? difficulty : 'easy'/);
});

test('difficulty is saved and old saves default to easy', () => {
  assert.match(saveSystem, /currentLocation, selectedDifficulty, gameTime, completionTime, campaignProgress/);
  assert.match(saveSystem, /selectedDifficulty = isValidDifficulty\(d\.selectedDifficulty\) \? d\.selectedDifficulty : 'easy'/);
});

test('normal and hard duplicate enemies without exceeding four per room', () => {
  assert.match(loader, /if\(getDifficultyConfig\(\)\.enemyCountMultiplier>1\)/);
  assert.match(loader, /\(roomCounts\.get\(room\)\|\|0\)>=4/);
  assert.match(loader, /spawnEnemy\(original\.type,point\.x,point\.z,room\.floorY/);
  assert.match(loader, /selectedDifficulty==='hard'\?10000019/);
});

test('hard enemies and normal/hard bosses use the requested strength multipliers', () => {
  assert.match(enemies, /const difficultyConfig = getDifficultyConfig\(\);[\s\S]*const difficultyMult = difficultyConfig\.enemyMultiplier/);
  assert.match(enemies, /hp = maxHp = Math\.floor\(hp \* ngMult \* difficultyMult\)/);
  assert.match(enemies, /const difficultyConfig = getDifficultyConfig\(\);[\s\S]*const difficultyMult = difficultyConfig\.bossMultiplier/);
  assert.match(enemies, /hp:Math\.floor\(500\*ngMult\*difficultyMult\)/);
  assert.match(enemies, /damage:Math\.floor\(45\*ngMult\*difficultyMult\)/);
});

test('hard enemies and bosses use enhanced awareness without a rear blind spot', () => {
  assert.match(enemies, /detectionRange \*= difficultyConfig\.detectionMultiplier/);
  assert.match(enemies, /omnidirectionalDetection:difficultyConfig\.omnidirectionalDetection/);
  assert.match(enemies, /detectionHalfAngle:difficultyConfig\.detectionAngle\*Math\.PI\/360/);
  assert.match(enemyAi, /e\.omnidirectionalDetection \|\| Math\.abs\(angDiff\) < e\.detectionHalfAngle/);
});

test('normal enemies and bosses use a 240 degree detection cone', () => {
  assert.match(state, /normal:[^\n]*detectionAngle:240/);
  assert.match(enemies, /detectionHalfAngle:difficultyConfig\.detectionAngle\*Math\.PI\/360/);
  assert.match(enemyAi, /Math\.abs\(angDiff\) < e\.detectionHalfAngle/);
});
