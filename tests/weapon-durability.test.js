const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/combat/actions.js'), 'utf8');
const start = source.indexOf('const TRICK_WEAPON_PROFILES =');
const end = source.indexOf('function killEnemy(', start);
assert.ok(start >= 0 && end > start, 'Найдены реальные обработчики атак');
const attackSource = source.slice(start, end);

function position(x = 0, y = 0, z = 0) {
  return { x, y, z, clone() { return position(this.x, this.y, this.z); } };
}

function enemy(options = {}) {
  return {
    type: 'goblin', hp: 1000, maxHp: 1000, radius: 1,
    stunned: 0, detected: true,
    mesh: { position: position(0, 0, 3), rotation: { y: 0 } },
    ...options,
  };
}

function harness(weaponMode = 0) {
  const calls = { hud: 0, trails: 0, environment: 0, damage: [], killed: [], sounds: [] };
  const context = {
    window: {}, stairFallAnimation: null, FLOOR_HEIGHT: 20,
    hunter: { position: position(), rotation: { y: 0 } },
    cameraAngle: Math.PI, gameTime: 10,
    moveData: { active: false, x: 0, y: 0, sprinting: false },
    player: {
      weaponMode, weaponDurability: 100, weaponLevel: 0, insight: 0,
      stamina: 100, isAttacking: false, stats: { str: 10, skl: 10 },
      bloodGems: [], seenBosses: {}, beastMode: false, beastCharge: 0,
      firePaperTimer: 0, sprintTime: 0, transformAttackBuffer: 0,
      dodgeBuffer: false, lastActionTime: -10, lastAction: '',
      attackHand: 0, lockedTarget: null, comboCount: 0, rallyHp: 0,
      screenShake: 0, hitStop: 0,
    },
    enemies: [],
    Math: Object.assign(Object.create(Math), { random: () => 0.5 }),
    notify() {}, discoverBestiary() {}, updateCombo() {}, recoverFromRally() {},
    spawnBlood() {}, unlockAchievement() {},
    breakCathedralRockClusterFromMelee() {},
    cancelMoveStickForAction() { context.moveData.active = false; context.player.sprintTime = 0; },
    updateHUD() { calls.hud++; },
    spawnAttackTrail() { calls.trails++; },
    sfx(name) { calls.sounds.push(name); },
    damageBreakableBarrier(attack) { calls.environment++; if (context.environmentHit) attack.hitEnv.add('wall'); },
    spawnDmg(_pos, amount, kind) { calls.damage.push({ amount, kind }); },
    killEnemy(target) {
      calls.killed.push({ target, durability: context.player.weaponDurability });
      context.enemies = context.enemies.filter(e => e !== target);
    },
    $() { return { style: {} }; },
  };
  vm.runInNewContext(attackSource, context, { filename: 'js/combat/actions.js:attack' });
  return { context, calls };
}

for (const mode of [0, 1]) {
  for (const [name, charge, cost, wear] of [['обычный', 0, 20, 1], ['тяжёлый', 0.8, 40, 2], ['заряженный', 1.5, 40, 2]]) {
    test(`Режим ${mode}, ${name}: воздух и окружение не расходуют прочность`, () => {
      const { context: c, calls } = harness(mode);
      c.performAttack(charge);
      assert.equal(c.player.weaponDurability, 100, 'Нет износа при старте атаки');
      assert.equal(c.player.stamina, 100 - cost, 'Прежний расход стамины');
      assert.equal(c.player.isAttacking, true);
      assert.equal(calls.trails, 1, 'Взмах запускается');
      c.resolveAttackHits();
      c.environmentHit = true;
      for (let i = 0; i < 8; i++) c.resolveAttackHits();
      assert.equal(c.player.currentAttack.hitEnv.size, 1, 'Попадание по окружению обработано');
      assert.equal(c.player.weaponDurability, 100);
      assert.equal(calls.damage.length, 0);
      assert.equal(c.player.beastCharge, 10, 'Прежний заряд зверя');
    });

    test(`Режим ${mode}, ${name}: износ ${wear} только при первом попадании`, () => {
      const { context: c, calls } = harness(mode);
      const target = enemy();
      c.enemies = [target];
      c.performAttack(charge);
      assert.equal(c.player.weaponDurability, 100);
      const expectedDamage = 50 * c.player.currentAttack.dmgMult * (charge >= 1.5 ? 1.5 : 1);
      c.resolveAttackHits();
      assert.equal(c.player.weaponDurability, 100 - wear);
      assert.equal(target.hp, 1000 - expectedDamage, 'Урон не изменился');
      assert.equal(c.player.stamina, 100 - cost);
      assert.equal(calls.damage.length, 1);
      assert.ok(calls.hud >= 2, 'HUD обновлён после попадания');
      for (let i = 0; i < 10; i++) c.resolveAttackHits();
      assert.equal(c.player.weaponDurability, 100 - wear, 'Нет повторной траты по кадрам');
      assert.equal(calls.damage.length, 1, 'Нет повторного урона тому же врагу');
      const second = enemy();
      c.enemies.push(second);
      c.resolveAttackHits();
      assert.ok(second.hp < 1000, 'Новый враг получает урон в том же взмахе');
      assert.equal(c.player.weaponDurability, 100 - wear, 'Цена взмаха не умножается на число врагов');
    });
  }
}

test('Одновременное попадание по нескольким врагам: прежний урон всем, одна трата', () => {
  const { context: c } = harness();
  c.enemies = [enemy(), enemy()];
  c.performAttack();
  c.resolveAttackHits();
  assert.ok(c.enemies.every(e => e.hp < 1000));
  assert.equal(c.player.weaponDurability, 99);
});

test('Мёртвые, далёкие, находящиеся позади и на другом этаже враги: без износа', () => {
  const { context: c, calls } = harness();
  c.enemies = [
    enemy({ hp: 0 }),
    enemy({ mesh: { position: position(0, 0, 100), rotation: { y: 0 } } }),
    enemy({ mesh: { position: position(0, 0, -3), rotation: { y: 0 } } }),
    enemy({ mesh: { position: position(0, 30, 3), rotation: { y: 0 } } }),
  ];
  c.performAttack();
  c.resolveAttackHits();
  assert.equal(c.player.weaponDurability, 100);
  assert.equal(calls.damage.length, 0);
});

test('Смертельное попадание списывает прочность до обработки смерти и сохранения', () => {
  const { context: c, calls } = harness();
  c.enemies = [enemy({ hp: 1 })];
  c.performAttack();
  c.resolveAttackHits();
  assert.equal(calls.killed.length, 1);
  assert.equal(calls.killed[0].durability, 99);
  assert.equal(c.enemies.length, 0);
  c.resolveAttackHits();
  assert.equal(c.player.weaponDurability, 99);
});

test('Последняя единица прочности: удар наносит урон, значение не уходит ниже нуля', () => {
  const { context: c, calls } = harness();
  c.player.weaponDurability = 1;
  c.enemies = [enemy(), enemy()];
  c.performAttack(0.8);
  c.resolveAttackHits();
  assert.equal(c.player.weaponDurability, 0);
  assert.ok(c.enemies.every(e => e.hp < 1000));
  c.player.isAttacking = false;
  c.performAttack();
  assert.equal(c.player.isAttacking, false, 'Сломанное оружие не начинает следующую атаку');
  assert.equal(calls.trails, 1);
});

test('После промаха следующая успешная атака списывает прочность, новый взмах снова списывает', () => {
  const { context: c } = harness();
  c.performAttack();
  c.resolveAttackHits();
  assert.equal(c.player.weaponDurability, 100);
  c.enemies = [enemy()];
  for (const expected of [99, 98]) {
    c.player.isAttacking = false;
    c.player.currentAttack = null;
    c.performAttack();
    c.resolveAttackHits();
    assert.equal(c.player.weaponDurability, expected);
  }
});

test('Стамина, блокировка незавершённой атаки и сломанное оружие работают как прежде', () => {
  for (const state of [{ stamina: 19 }, { stamina: 39, charge: 0.8 }, { weaponDurability: 0 }, { isAttacking: true }]) {
    const { context: c, calls } = harness();
    Object.assign(c.player, state);
    const stamina = c.player.stamina;
    const durability = c.player.weaponDurability;
    c.performAttack(state.charge || 0);
    assert.equal(c.player.stamina, stamina);
    assert.equal(c.player.weaponDurability, durability);
    assert.equal(calls.trails, 0);
  }
});

for (const kind of ['roll', 'backstep', 'sprint', 'transform']) {
  test(`Особая атака ${kind}: промах бесплатен по прочности, успешный удар тратит 1`, () => {
    const { context: c } = harness();
    if (kind === 'roll' || kind === 'backstep') {
      Object.assign(c.player, { dodgeBuffer: true, lastAction: kind, lastActionTime: c.gameTime });
    } else if (kind === 'sprint') {
      c.moveData.sprinting = true;
      c.player.sprintTime = 1;
    } else c.player.transformAttackBuffer = 1;
    c.performAttack();
    assert.equal(c.player.currentAttack.attackType, kind);
    c.resolveAttackHits();
    assert.equal(c.player.weaponDurability, 100);
    c.enemies = [enemy()];
    c.resolveAttackHits();
    assert.equal(c.player.weaponDurability, 99);
  });
}

test('Настоящая разрушаемая стена теряет HP и открывает проход, но не расходует прочность', () => {
  const { context: c } = harness();
  const worldSource = fs.readFileSync(path.join(__dirname, '../js/world/campaign-targets.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '../js/world/horizon.js'), 'utf8');
  const from = worldSource.indexOf('function damageBreakableBarrier(');
  const to = worldSource.indexOf('function createDistantHorizon(', from);
  assert.ok(from >= 0 && to > from);
  const wall = { id: 'secret', x: 0, y: 0, z: 3, hp: 2,
    group: { children: [{ rotation: { z: 0 }, position: { y: 0 } }] }, collider: {} };
  c.breakableBarriers = [wall];
  c.campaignProgress = { brokenSecrets: {} };
  c.wallColliders = [wall.collider];
  c.rebuildWallCollisionGrid = () => {};
  c.SaveSystem = { save() {} };
  c.isStreetCourtRockBarrier = () => false;
  vm.runInNewContext(worldSource.slice(from, to), c);
  c.performAttack();
  c.resolveAttackHits();
  assert.equal(wall.hp, 1);
  assert.equal(c.player.weaponDurability, 100);
  assert.notEqual(wall.group.children[0].rotation.z, 0);
  c.resolveAttackHits();
  assert.equal(wall.hp, 1, 'Нет повторного урона стене в одном взмахе');
  c.player.isAttacking = false;
  c.performAttack();
  c.resolveAttackHits();
  assert.equal(wall.hp, 0);
  assert.equal(c.campaignProgress.brokenSecrets.secret, true);
  assert.equal(c.wallColliders.length, 0);
  assert.equal(c.player.weaponDurability, 100);
});

test('Попадание по боссу расходует прочность и сохраняет урон, открытие и вторую фазу', () => {
  const { context: c } = harness();
  const boss = enemy({ type: 'boss', name: 'Test Boss', hp: 510, maxHp: 1000, speed: 1, cooldown: 1 });
  c.enemies = [boss];
  c.performAttack();
  c.resolveAttackHits();
  assert.equal(c.player.weaponDurability, 99);
  assert.equal(boss.hp, 510 - 50 * c.player.currentAttack.dmgMult);
  assert.equal(boss.phase2, true);
  assert.equal(boss.speed, 1.5);
  assert.equal(boss.cooldown, 0.7);
  assert.equal(c.player.seenBosses[boss.name], true);
  assert.equal(c.player.insight, 1);
});
