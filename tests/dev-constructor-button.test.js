const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const projectRoot = path.resolve(__dirname, '..');
const sandboxSource = fs.readFileSync(
  path.join(projectRoot, 'js/08-level-sandbox.js'),
  'utf8',
);

function createHarness(search = '?dev=1') {
  const elements = new Map();
  const windowListeners = new Map();
  const documentListeners = new Map();
  const presetButtons = [1, 2, 3, 4, 5].map((id) => {
    const button = createElement(`preset-${id}`);
    button.dataset.devDungeonPreset = String(id);
    return button;
  });
  let settingsTab = null;
  let settingsOpened = 0;
  const renderedTabs = [];
  const loadedPresets = [];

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
      dataset: {},
      textContent: '',
      innerHTML: '',
      listeners,
      classList: {
        add(name) { classes.add(name); },
        remove(name) { classes.delete(name); },
        contains(name) { return classes.has(name); },
      },
      addEventListener(type, callback) { listeners.set(type, callback); },
      click(event = {}) {
        const dispatched = {
          preventDefault() {},
          stopPropagation() {},
          ...event,
        };
        return listeners.get('click')?.(dispatched);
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
  };

  ensureElement('devConstructorBtn').hidden = true;
  ensureElement('settingsContent').querySelectorAll = (selector) =>
    selector === '[data-dev-dungeon-preset]' ? presetButtons : [];
  for (const id of ['devMapStatus', 'devMapLoad', 'devMapApply', 'devMapClearProgress']) {
    ensureElement(id);
  }
  ensureElement('settingsMenu');

  const context = {
    window,
    document,
    URLSearchParams,
    console,
    $: getElement,
    openSettingsMenu() { settingsOpened += 1; },
    renderSettingsTab(tab) {
      renderedTabs.push(tab);
      if (tab === 'devmap') window.renderSandboxSettings();
    },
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
    filename: 'js/08-level-sandbox.js',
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
  };
}

test('the HUD shortcut exists once and is hidden by default in non-dev mode', () => {
  const html = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
  const occurrences = html.match(/id="devConstructorBtn"/g) || [];
  assert.equal(occurrences.length, 1);
  assert.match(html, /<button\b[^>]*id="devConstructorBtn"[^>]*\bhidden(?:\s|>)/);

  const harness = createHarness('?dev=0');
  assert.equal(harness.getElement('devConstructorBtn').hidden, true);
  assert.equal(harness.window.devSandboxToolsEnabled, false);
});

test('F8 toggles the dev shortcut and the shortcut opens the constructor tab', () => {
  const harness = createHarness('?dev=0');
  const button = harness.getElement('devConstructorBtn');
  const keydown = harness.windowListeners.get('keydown');

  assert.equal(button.hidden, true);
  keydown({ code: 'F8', target: null, preventDefault() {} });
  assert.equal(button.hidden, false);
  keydown({ code: 'F8', target: null, preventDefault() {} });
  assert.equal(button.hidden, true);

  keydown({ code: 'F8', target: null, preventDefault() {} });
  button.click();
  assert.equal(harness.settingsOpened, 1);
  assert.deepEqual(harness.renderedTabs, ['devmap']);
});

test('P1 and P2 dispatch to the existing runtime preset loader', async () => {
  const harness = createHarness('?dev=1');
  assert.equal(harness.getElement('devConstructorBtn').hidden, false);
  harness.getElement('devConstructorBtn').click();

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

test('P3, P4 and P5 do not call the runtime loader or change the active scene', async () => {
  const harness = createHarness('?dev=1');
  harness.getElement('devConstructorBtn').click();
  await harness.presetButtons[1].click();
  assert.equal(harness.window.BB_ACTIVE_DUNGEON_PRESET, 2);

  for (const id of [3, 4, 5]) {
    const button = harness.presetButtons.find(
      (candidate) => candidate.dataset.devDungeonPreset === String(id),
    );
    await button.click();
    assert.deepEqual(harness.loadedPresets, [2]);
    assert.equal(harness.window.BB_ACTIVE_DUNGEON_PRESET, 2);
    assert.match(
      harness.getElement('devMapStatus').textContent,
      new RegExp(`Preset ${id}.*P2 не изменена`),
    );
  }
});
