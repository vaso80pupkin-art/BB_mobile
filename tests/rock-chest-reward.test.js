const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/world/campaign-targets.js'), 'utf8');
const keyMatch = source.match(/const STREET_COURT_ROCK_REWARD_KEY='([^']+)'/);
const start = source.indexOf('function spawnStreetCourtRockRewardChest(){');
const end = source.indexOf('function destroyStreetCourtRockBarrier(', start);
assert.ok(keyMatch && start >= 0 && end > start, 'Найден специальный сундук завала');
const rewardKey = keyMatch[1];
const rewardSource = source.slice(start, end);

function harness(brokenSecrets = {}, existingChests = []) {
  const chests = [...existingChests];
  const context = {
    STREET_COURT_ROCK_REWARD_KEY: rewardKey,
    campaignProgress: { brokenSecrets },
    chests,
    spawnChest(x, z, floorY, loot) { chests.push({ x, z, floorY, loot }); },
  };
  vm.runInNewContext(rewardSource, context, { filename: 'js/world/campaign-targets.js:rock-reward' });
  return { context, chests };
}

test('Завал выдаёт сундук с 10 флаконами на точке разрушения', () => {
  const { context, chests } = harness();
  context.spawnStreetCourtRockRewardChest();

  assert.equal(chests.length, 1);
  assert.equal(chests[0].x, 0);
  assert.equal(chests[0].z, -24.1);
  assert.equal(chests[0].floorY, 0);
  assert.equal(chests[0].loot.type, 'vial');
  assert.equal(chests[0].loot.amount, 10);
  assert.equal(chests[0].uniqueRewardKey, rewardKey);
});

test('Старый HP-ключ не блокирует выдачу исправленного сундука с флаконами', () => {
  const { context, chests } = harness({
    'street-court': true,
    'street-court-rock-health': true,
  });
  context.spawnStreetCourtRockRewardChest();

  assert.equal(chests.length, 1);
  assert.equal(chests[0].loot.type, 'vial');
  assert.equal(chests[0].loot.amount, 10);
});

test('Уже полученная награда с ключом флаконов не выдаётся повторно', () => {
  const { context, chests } = harness({ [rewardKey]: true });
  assert.equal(context.spawnStreetCourtRockRewardChest(), null);
  assert.equal(chests.length, 0);
});
