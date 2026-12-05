const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { TextDecoder, TextEncoder } = require('node:util');

const projectRoot = path.resolve(__dirname, '..');
const baseEditorMap = JSON.parse(fs.readFileSync(path.join(projectRoot, 'assets/maps/editor/level.json'), 'utf8'));
const sandboxSource = fs.readFileSync(
  path.join(projectRoot, 'js/dev/level-sandbox.js'),
  'utf8',
);
const verifierHash = sandboxSource.match(/const DEV_PASSWORD_HASH='([a-f0-9]+)'/i)?.[1];
assert.ok(verifierHash, 'Dev password verifier must be configured as a hash');

function createHarness(search = '') {
  const elements = new Map();
  const windowListeners = new Map();
  const documentListeners = new Map();
  const storageWrites = [];
  const presetButtons = [1, 2, 3, 4, 5].map((id) => {
    const button = createElement(`preset-${id}`);
    button.dataset.devDungeonPreset = String(id);
    return button;
  });
  let settingsTab = null;
  let settingsOpened = 0;
  const renderedTabs = [];
  const loadedPresets = [];
  const builtEditorMaps = [];

  function getElement(id) {
    return elements.get(id) || null;
  }

  function ensureElement(id) {
    if (!elements.has(id)) elements.set(id, createElement(id));
    return elements.get(id);
  }

  function createElement(id) {
    const listeners = new Map();
    const classes = new Set();
    return {
      id,
      hidden: false,
      disabled: false,
      value: '',
      dataset: {},
      textContent: '',
      innerHTML: '',
      listeners,
      classList: {
        add(name) { classes.add(name); },
        remove(name) { classes.delete(name); },
        contains(name) { return classes.has(name); },
      },
      setAttribute() {},
      focus() {},
      addEventListener(type, callback) { listeners.set(type, callback); },
      click(event = {}) {
        const dispatched = {
          preventDefault() {},
          stopPropagation() {},
          ...event,
        };
        return listeners.get('click')?.(dispatched);
      },
      submit(event = {}) {
        const dispatched = { preventDefault() {}, ...event };
        return listeners.get('submit')?.(dispatched);
      },
      querySelectorAll(selector) {
        if (selector === '[data-dev-dungeon-preset]') return presetButtons;
        return [];
      },
    };
  }

  const document = {
    getElementById: getElement,
    createElement: () => createElement('devSandboxSettingsTab'),
    querySelector(selector) {
      if (selector === '.settings-tabs') {
        return {
          appendChild(element) {
            settingsTab = element;
            elements.set(element.id, element);
          },
        };
      }
      if (selector === '#devSandboxSettingsTab') return settingsTab;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === '.settings-tab') return settingsTab ? [settingsTab] : [];
      return [];
    },
    addEventListener(type, callback) { documentListeners.set(type, callback); },
  };

  const window = {
    location: { search },
    BB_ACTIVE_DUNGEON_PRESET: 0,
    addEventListener(type, callback) { windowListeners.set(type, callback); },
    crypto: {
      subtle: {
        async importKey(_format, bytes) {
          return { password: new TextDecoder().decode(bytes) };
        },
        async deriveBits(_algorithm, key) {
          const bytes = key.password === 'test-correct-password'
            ? Buffer.from(verifierHash, 'hex')
            : Buffer.alloc(verifierHash.length / 2);
          return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        },
      },
    },
  };

  for (const id of [
    'devConstructorBtn', 'devAuthOverlay', 'devAuthForm', 'devPasswordInput',
    'devAuthSubmit', 'devAuthStatus', 'devAuthCancel', 'settingsContent',
    'devMapStatus', 'devMapLoad', 'devMapApply', 'devMapClearProgress', 'settingsMenu',
  ]) ensureElement(id);
  ensureElement('devAuthOverlay').hidden = true;
  ensureElement('settingsContent').querySelectorAll = (selector) =>
    selector === '[data-dev-dungeon-preset]' ? presetButtons : [];

  const context = {
    window,
    document,
    URLSearchParams,
    TextEncoder,
    console,
    localStorage: {
      getItem() { return null; },
      setItem(key, value) { storageWrites.push([key, value]); },
      removeItem() {},
    },
    $: getElement,
    openSettingsMenu() { settingsOpened += 1; },
    renderSettingsTab(tab) {
      renderedTabs.push(tab);
      if (tab === 'devmap') window.renderSandboxSettings();
    },
    GameAssets: {editor:{baseMap:'assets/maps/editor/level.json',document:'tools/level-editor/index.html'}},
    assetUrl(value) { return value+'?v=fixture'; },
    async fetch() {
      return { ok: true, async json() { return JSON.parse(JSON.stringify(baseEditorMap)); } };
    },
    buildLevelFromJSON(data) { builtEditorMaps.push(data); return true; },
    notify() {},
    updateHUD() {},
    isTextEntryTarget() { return false; },
    player: { isDead: false, respawnPoint: null },
    hunter: null,
    camera: null,
    cameraAngle: 0,
    currentFloorIndex: 0,
    currentLocation: 0,
    campaignProgress: {},
    unlockedAchievements: {},
    discoveredBestiary: {},
    perfectDodgeCount: 0,
    parryCount: 0,
  };
  window.startDungeonDevPreset = async (id) => {
    loadedPresets.push(id);
    window.BB_ACTIVE_DUNGEON_PRESET = id;
    return true;
  };

  vm.runInNewContext(sandboxSource, context, {
    filename: 'js/dev/level-sandbox.js',
  });
  window.initializeLevelSandboxUI();

  return {
    context,
    document,
    window,
    windowListeners,
    documentListeners,
    getElement,
    presetButtons,
    get settingsOpened() { return settingsOpened; },
    renderedTabs,
    loadedPresets,
    builtEditorMaps,
    storageWrites,
  };
}

async function submitPassword(harness, value) {
  const input = harness.getElement('devPasswordInput');
  input.value = value;
  await harness.getElement('devAuthForm').submit();
  assert.equal(input.value, '', 'Password input is cleared after every attempt');
}

async function unlockDevTools(harness) {
  await submitPassword(harness, 'test-correct-password');
  assert.equal(harness.window.devSandboxToolsEnabled, true);
}

test('dev access stays closed by default and direct URL access until requested in settings', () => {
  const html = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
  const occurrences = html.match(/id="devConstructorBtn"/g) || [];
  assert.equal(occurrences.length, 1);
  assert.match(html, /id="devAuthForm"/);
  assert.match(html, /id="devPasswordInput"[^>]*type="password"/);
  const settingsMarkup = html.slice(html.indexOf('<div id="settingsMenu">'), html.indexOf('<div id="pauseMenu">'));
  assert.match(settingsMarkup, /id="devConstructorBtn"/);
  assert.doesNotMatch(html.slice(0, html.indexOf('<div id="settingsMenu">')), /id="devConstructorBtn"/);

  for (const search of ['', '?dev=1', '?dev=0']) {
    const harness = createHarness(search);
    assert.equal(harness.getElement('devConstructorBtn').hidden, false);
    assert.equal(harness.getElement('devAuthOverlay').hidden, true);
    assert.equal(harness.window.devSandboxToolsEnabled, false);
    assert.equal(harness.loadedPresets.length, 0);
  }
});

test('F8 does not open or enable dev tools; F9 remains registered for sandbox return', () => {
  const harness = createHarness('?dev=1');
  assert.equal(harness.windowListeners.get('keydown'), undefined);
  const documentKeydown = harness.documentListeners.get('keydown');
  assert.equal(typeof documentKeydown, 'function');
  documentKeydown({ code: 'F8', target: null, preventDefault() {} });
  assert.equal(harness.getElement('devAuthOverlay').hidden, true);
  assert.equal(harness.window.devSandboxToolsEnabled, false);
});

test('the settings entry button opens the password gate without enabling tools', () => {
  const harness = createHarness();
  harness.getElement('devConstructorBtn').click();
  assert.equal(harness.getElement('devAuthOverlay').hidden, false);
  assert.equal(harness.window.devSandboxToolsEnabled, false);
  assert.equal(harness.loadedPresets.length, 0);
});

test('three consecutive incorrect attempts lock input until a fresh page session', async () => {
  const harness = createHarness('?dev=1');
  harness.getElement('devConstructorBtn').click();
  const input = harness.getElement('devPasswordInput');
  const submit = harness.getElement('devAuthSubmit');

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    await submitPassword(harness, `wrong-${attempt}`);
  }

  assert.equal(input.disabled, true);
  assert.equal(submit.disabled, true);
  assert.match(harness.getElement('devAuthStatus').textContent, /ЗАБЛОКИРОВАН.*ДО ПЕРЕЗАГРУЗКИ/);
  assert.equal(harness.getElement('devConstructorBtn').hidden, false);
  assert.equal(harness.window.devSandboxToolsEnabled, false);

  harness.getElement('devAuthCancel').click();
  harness.getElement('devConstructorBtn').click();
  assert.equal(harness.getElement('devAuthOverlay').hidden, false);
  assert.equal(input.disabled, true);

  const reloadedPage = createHarness('?dev=1');
  assert.equal(reloadedPage.getElement('devPasswordInput').disabled, false);
  reloadedPage.getElement('devConstructorBtn').click();
  assert.match(reloadedPage.getElement('devAuthStatus').textContent, /Осталось попыток: 3/);
  assert.equal(reloadedPage.window.devSandboxToolsEnabled, false);
});

test('a correct password unlocks the existing constructor and presets', async () => {
  const harness = createHarness('?dev=1');
  harness.getElement('devConstructorBtn').click();
  await unlockDevTools(harness);
  assert.equal(harness.getElement('devAuthOverlay').hidden, true);
  assert.equal(harness.getElement('devConstructorBtn').hidden, false);
  assert.match(harness.getElement('devConstructorBtn').textContent, /ТЕСТОВУЮ КАРТУ/);
  assert.deepEqual(harness.renderedTabs, ['devmap']);

  harness.getElement('devConstructorBtn').click();
  assert.equal(harness.settingsOpened, 2);

  for (const id of [1, 2]) {
    const button = harness.presetButtons.find(
      (candidate) => candidate.dataset.devDungeonPreset === String(id),
    );
    assert.equal(typeof button.listeners.get('click'), 'function');
    await button.click();
  }

  assert.deepEqual(harness.loadedPresets, [1, 2]);
  assert.equal(harness.window.BB_ACTIVE_DUNGEON_PRESET, 2);
});

test('failed attempts do not persist the password or attempt count in localStorage', async () => {
  const harness = createHarness('?dev=1');
  harness.getElement('devConstructorBtn').click();
  await submitPassword(harness, 'wrong-password');
  await submitPassword(harness, 'test-correct-password');
  assert.equal(harness.window.devSandboxToolsEnabled, true);
  assert.deepEqual(harness.storageWrites, []);

  const source = fs.readFileSync(path.join(projectRoot, 'js/dev/level-sandbox.js'), 'utf8');
  assert.doesNotMatch(source, /localStorage\.(?:setItem|getItem)\([^\n]*(?:password|attempt)/i);
  assert.doesNotMatch(source, /URLSearchParams|search\).*dev|e\.code==='F8'/);
  assert.doesNotMatch(source, /devAccessRequested/);
});

test('P3, P4 and P5 launch validated editor maps through the sandbox, not the native dungeon loader', async () => {
  const harness = createHarness('?dev=1');
  harness.getElement('devConstructorBtn').click();
  await unlockDevTools(harness);
  harness.window.buildLevelFromJSON = (data) => {
    harness.builtEditorMaps.push(data);
    return true;
  };
  await harness.presetButtons[1].click();
  assert.equal(harness.window.BB_ACTIVE_DUNGEON_PRESET, 2);

  for (const id of [3, 4, 5]) {
    const button = harness.presetButtons.find(
      (candidate) => candidate.dataset.devDungeonPreset === String(id),
    );
    await button.click();
    assert.deepEqual(harness.loadedPresets, [2]);
    assert.equal(harness.builtEditorMaps.length, id - 2);
    assert.ok(harness.builtEditorMaps.at(-1).rooms.length > 0);
    assert.match(harness.getElement('devMapStatus').textContent, new RegExp(`Редакторский слот P${id} запущен`));
  }
});

test('game settings expose the embedded MAP editor and per-slot storage bridge', () => {
  const sandbox = fs.readFileSync(path.join(projectRoot, 'js/dev/level-sandbox.js'), 'utf8');
  const map = fs.readFileSync(path.join(projectRoot, 'tools/level-editor/index.html'), 'utf8') + fs.readFileSync(path.join(projectRoot, 'tools/level-editor/editor.js'), 'utf8');
  assert.match(sandbox, /id="devMapEditorFrame"/);
  assert.match(sandbox, /assetUrl\(GameAssets\.editor\.document\)/);
  assert.match(sandbox, /bb-map-editor-slot-v1-P/);
  assert.match(sandbox, /BB_MAP_EDITOR_APPLY/);
  assert.match(map, /data-editor-slot="5"/);
  assert.match(map, /id="apply-editor-map"/);
  assert.match(map, /BB_MAP_EDITOR_SAVE/);
});
