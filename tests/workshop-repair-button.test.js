const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/ui/progression-menus.js'), 'utf8');
const start = source.indexOf('function updateWeaponUI(){');
const end = source.indexOf('function openGemMenu(){', start);
assert.ok(start >= 0 && end > start, 'Найдены UI и обработчики мастерской');
const workshopSource = source.slice(start, end);

function harness(overrides = {}) {
  const ids = ['weaponNameDisplay', 'weaponBarFill', 'weaponBarLabel', 'weaponStats', 'btnUpgradeWeapon', 'btnRepairWeapon'];
  const elements = Object.fromEntries(ids.map(id => [id, { style: {}, textContent: '', innerHTML: '', disabled: false }]));
  const calls = { notices: [], sounds: [], hud: 0, saves: 0 };
  const context = {
    player: {
      weaponLevel: 0, weaponMode: 0, weaponDurability: 70, maxWeaponDurability: 100,
      echoes: 0, bloodShards: 0, ...overrides,
    },
    WEAPON_MAX_LEVEL: 5,
    WEAPON_SHARD_COSTS: [100, 200, 300, 400, 500, 0],
    $(id) { return elements[id]; },
    notify(message) { calls.notices.push(message); },
    sfx(name) { calls.sounds.push(name); },
    updateHUD() { calls.hud++; },
    SaveSystem: { save() { calls.saves++; } },
    unlockAchievement() {},
  };
  vm.runInNewContext(workshopSource, context, { filename: 'js/ui/progression-menus.js:workshop' });
  return { context, elements, calls };
}

test('Кнопка ремонта активна при повреждении, даже если пока не хватает душ', () => {
  const { context, elements, calls } = harness({ echoes: 0, weaponDurability: 70 });
  context.updateWeaponUI();

  assert.equal(elements.btnRepairWeapon.disabled, false);
  assert.match(elements.weaponStats.innerHTML, /stat-unaffordable/);
  assert.match(elements.weaponStats.innerHTML, /100 душ умерших/);

  context.repairWeapon();
  assert.deepEqual(calls.notices, ['НУЖНО 100 ДУШ УМЕРШИХ']);
  assert.equal(context.player.weaponDurability, 70);
  assert.equal(context.player.echoes, 0);
  assert.equal(calls.saves, 0);
});

test('При достатке душ нажатие чинит оружие до максимума и списывает цену', () => {
  const { context, elements, calls } = harness({ echoes: 100, weaponDurability: 70 });
  context.updateWeaponUI();

  assert.equal(elements.btnRepairWeapon.disabled, false);
  context.repairWeapon();

  assert.equal(context.player.weaponDurability, 100);
  assert.equal(context.player.echoes, 0);
  assert.deepEqual(calls.notices, ['ОРУЖИЕ ПОЛНОСТЬЮ ПОЧИНЕНО']);
  assert.equal(calls.saves, 1);
  assert.equal(elements.btnRepairWeapon.disabled, true);
  assert.equal(elements.btnRepairWeapon.textContent, '✓ ПРОЧНОСТЬ ПОЛНАЯ');
});

test('При полной прочности кнопка ремонта остаётся выключенной', () => {
  const { context, elements } = harness({ echoes: 1000, weaponDurability: 100 });
  context.updateWeaponUI();
  assert.equal(elements.btnRepairWeapon.disabled, true);
});
