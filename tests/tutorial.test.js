const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const projectRoot = path.resolve(__dirname, '..');
const tutorialSource = fs.readFileSync(path.join(projectRoot, 'js/tutorial.js'), 'utf8');

function makeRect(left, top, width, height) {
  return { left, top, width, height, right: left + width, bottom: top + height };
}

class FakeElement {
  constructor(document, tagName = 'div', id = '') {
    this.ownerDocument = document;
    this.tagName = tagName.toUpperCase();
    this.id = id;
    this.parentNode = null;
    this.children = [];
    this.listeners = new Map();
    this.classes = new Set();
    this.attributes = new Map();
    this.style = {};
    this.hidden = false;
    this.disabled = false;
    this.textContent = '';
    this.rect = makeRect(0, 0, 0, 0);
    this._innerHTML = '';
    this._observers = new Set();
    this.classList = {
      add: (...names) => {
        let changed = false;
        for (const name of names) {
          if (!this.classes.has(name)) {
            this.classes.add(name);
            changed = true;
          }
        }
        if (changed) this.ownerDocument.queueMutation(this);
      },
      remove: (...names) => {
        let changed = false;
        for (const name of names) changed = this.classes.delete(name) || changed;
        if (changed) this.ownerDocument.queueMutation(this);
      },
      contains: (name) => this.classes.has(name),
    };
  }

  set innerHTML(value) {
    this._innerHTML = String(value);
    this.children = [];
    const tags = [...this._innerHTML.matchAll(/<([a-z][\w-]*)([^>]*)>/gi)];
    for (const [, tagName, attrs] of tags) {
      const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      const classMatch = attrs.match(/\bclass=["']([^"']+)["']/i);
      if (!idMatch && !classMatch) continue;
      const child = new FakeElement(this.ownerDocument, tagName, idMatch?.[1] || '');
      for (const className of (classMatch?.[1] || '').split(/\s+/).filter(Boolean)) {
        child.classes.add(className);
      }
      this.appendChild(child);
    }
  }

  get innerHTML() {
    return this._innerHTML;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
    if (name === 'id') {
      this.id = String(value);
      this.ownerDocument.index(this);
    }
    if (name === 'class') {
      this.classes = new Set(String(value).split(/\s+/).filter(Boolean));
    }
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    this.ownerDocument.indexTree(child);
    return child;
  }

  addEventListener(type, callback) {
    const callbacks = this.listeners.get(type) || [];
    callbacks.push(callback);
    this.listeners.set(type, callbacks);
  }

  dispatch(type, event = {}) {
    const dispatched = {
      cancelable: true,
      target: this,
      button: 0,
      pointerType: '',
      preventDefault() { this.defaultPrevented = true; },
      stopImmediatePropagation() { this.immediatePropagationStopped = true; },
      ...event,
    };
    for (const callback of this.listeners.get(type) || []) callback(dispatched);
    if (!dispatched.immediatePropagationStopped) this.ownerDocument.dispatch(type, dispatched);
    return dispatched;
  }

  click(event = {}) {
    return this.dispatch('click', event);
  }

  focus() {}

  getBoundingClientRect() {
    return { ...this.rect };
  }

  matches(selector) {
    if (selector.startsWith('#')) return this.id === selector.slice(1);
    if (selector.startsWith('.')) return this.classes.has(selector.slice(1));
    return this.tagName.toLowerCase() === selector.toLowerCase();
  }

  closest(selector) {
    let node = this;
    while (node) {
      if (node.matches(selector)) return node;
      node = node.parentNode;
    }
    return null;
  }

  querySelector(selector) {
    for (const child of this.children) {
      if (child.matches(selector)) return child;
      const nested = child.querySelector(selector);
      if (nested) return nested;
    }
    return null;
  }

  querySelectorAll(selector) {
    const result = [];
    for (const child of this.children) {
      if (child.matches(selector)) result.push(child);
      result.push(...child.querySelectorAll(selector));
    }
    return result;
  }
}

class FakeDocument {
  constructor() {
    this.indexed = new Map();
    this.listeners = new Map();
    this.mutationQueue = [];
    this.head = new FakeElement(this, 'head');
    this.body = new FakeElement(this, 'body');
  }

  createElement(tagName) {
    return new FakeElement(this, tagName);
  }

  index(element) {
    if (element.id) this.indexed.set(element.id, element);
  }

  indexTree(element) {
    this.index(element);
    for (const child of element.children) this.indexTree(child);
  }

  getElementById(id) {
    return this.indexed.get(id) || null;
  }

  querySelector(selector) {
    if (selector === '.hp-wrap .hp-bg') return this.getElementById('hpBg');
    if (selector === '#desktopControlsHint .desktop-hint-line:nth-child(2)') {
      return this.getElementById('desktopHint');
    }
    return this.body.querySelector(selector) || this.head.querySelector(selector);
  }

  querySelectorAll(selector) {
    return [...this.body.querySelectorAll(selector), ...this.head.querySelectorAll(selector)];
  }

  addEventListener(type, callback) {
    const callbacks = this.listeners.get(type) || [];
    callbacks.push(callback);
    this.listeners.set(type, callbacks);
  }

  dispatch(type, event = {}) {
    const dispatched = {
      cancelable: true,
      target: this.body,
      button: 0,
      pointerType: '',
      preventDefault() { this.defaultPrevented = true; },
      stopImmediatePropagation() { this.immediatePropagationStopped = true; },
      ...event,
    };
    for (const callback of this.listeners.get(type) || []) callback(dispatched);
    return dispatched;
  }

  queueMutation(target) {
    for (const observer of target._observers) {
      this.mutationQueue.push(() => observer.callback([{ target, type: 'attributes' }], observer));
    }
  }

  flushMutations() {
    while (this.mutationQueue.length) this.mutationQueue.shift()();
  }
}

class FakeMutationObserver {
  constructor(callback) {
    this.callback = callback;
    this.target = null;
  }

  observe(target) {
    this.target = target;
    target._observers.add(this);
  }

  disconnect() {
    if (this.target) this.target._observers.delete(this);
    this.target = null;
  }
}

function makeClock() {
  let now = 0;
  let nextId = 1;
  const timers = new Map();

  function setTimer(kind, callback, delay) {
    const id = nextId++;
    timers.set(id, {
      id,
      kind,
      callback,
      delay: Math.max(0, Number(delay) || 0),
      due: now + Math.max(0, Number(delay) || 0),
    });
    return id;
  }

  function clearTimer(id) {
    timers.delete(id);
  }

  function advance(milliseconds) {
    const target = now + Math.max(0, Number(milliseconds) || 0);
    while (true) {
      const due = [...timers.values()]
        .filter((timer) => timer.due <= target)
        .sort((a, b) => a.due - b.due || a.id - b.id)[0];
      if (!due) break;
      const current = timers.get(due.id);
      if (!current) continue;
      now = current.due;
      if (current.kind === 'timeout') timers.delete(current.id);
      else current.due += current.delay || 1;
      current.callback();
    }
    now = target;
  }

  return {
    now: () => now,
    setTimeout: (callback, delay) => setTimer('timeout', callback, delay),
    clearTimeout: clearTimer,
    setInterval: (callback, delay) => setTimer('interval', callback, delay),
    clearInterval: clearTimer,
    advance,
  };
}

function createHarness({ mobile = false, target = null } = {}) {
  const document = new FakeDocument();
  const clock = makeClock();
  const storageData = new Map();
  const windowListeners = new Map();
  const storage = {
    getItem(key) { return storageData.has(key) ? storageData.get(key) : null; },
    setItem(key, value) { storageData.set(key, String(value)); },
    removeItem(key) { storageData.delete(key); },
  };

  function addControl(id, rect, classes = []) {
    const element = new FakeElement(document, 'div', id);
    element.rect = rect;
    for (const className of classes) element.classes.add(className);
    document.index(element);
    return element;
  }

  const leftStick = addControl('leftStick', makeRect(30, 560, 130, 130));
  const btnAttack = addControl('btnAttack', makeRect(820, 540, 74, 74));
  const btnVial = addControl('btnVial', makeRect(730, 540, 62, 62));
  const btnLockOn = addControl('btnLockOn', makeRect(820, 440, 58, 58));
  const minimapCanvas = addControl('minimapCanvas', makeRect(16, 16, 280, 190));
  const stagePlanOverlay = addControl('stagePlanOverlay', makeRect(0, 0, 1000, 700));
  const stagePlanClose = addControl('stagePlanClose', makeRect(930, 18, 32, 32));
  const hpBg = addControl('hpBg', makeRect(38, 28, 220, 18), ['hp-bg']);
  const desktopHint = addControl('desktopHint', makeRect(690, 470, 190, 34), ['desktop-hint-line']);
  const canvas = addControl('canvas-container', makeRect(0, 0, 1000, 700));

  let nearestTarget = target;
  let updateLockOnButtonCalls = 0;
  let resizeCalls = 0;

  const window = {
    innerWidth: 1000,
    innerHeight: 700,
    addEventListener(type, callback) {
      const callbacks = windowListeners.get(type) || [];
      callbacks.push(callback);
      windowListeners.set(type, callbacks);
    },
    dispatch(type, event = {}) {
      if (type === 'resize') resizeCalls += 1;
      for (const callback of windowListeners.get(type) || []) callback(event);
    },
    matchMedia() { return { matches: mobile }; },
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
  };

  const context = {
    window,
    document,
    navigator: { maxTouchPoints: mobile ? 5 : 0 },
    localStorage: storage,
    MutationObserver: FakeMutationObserver,
    Date: { now: clock.now },
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    setInterval: clock.setInterval,
    clearInterval: clock.clearInterval,
    requestAnimationFrame(callback) { callback(); return 1; },
    console,
    GameMode: { PLAYING: 'PLAYING' },
    gameMode: 'PLAYING',
    getNearestLockOnTarget() { return nearestTarget; },
    updateLockOnButton() { updateLockOnButtonCalls += 1; },
    keyboardInput: { keys: new Set() },
    moveData: { cancel() {} },
    touchMoveData: { cancel() {} },
  };

  vm.runInNewContext(tutorialSource, context, { filename: 'js/tutorial.js' });

  return {
    context,
    api: context.window.Tutorial,
    clock,
    document,
    storage,
    storageData,
    stagePlanOverlay,
    stagePlanClose,
    minimapCanvas,
    btnLockOn,
    canvas,
    window,
    windowListeners,
    get nearestTarget() { return nearestTarget; },
    setNearestTarget(value) { nearestTarget = value; },
    get updateLockOnButtonCalls() { return updateLockOnButtonCalls; },
    get resizeCalls() { return resizeCalls; },
    getElement(id) { return document.getElementById(id); },
    flushMutations() { document.flushMutations(); },
  };
}

function px(value) {
  return Number.parseFloat(value);
}

function focusBox(harness) {
  return harness.getElement('tutorialOverlay').querySelector('.tutorial-focus');
}

function start(harness) {
  harness.api.startIfNeeded();
  assert.equal(harness.api.getState().active, true);
}

function waitNext(harness) {
  harness.clock.advance(3000);
}

function reachStep5(harness) {
  start(harness);
  harness.api.onAction('move', 1);
  waitNext(harness);
  harness.api.onAction('camera', 10);
  waitNext(harness);
  harness.api.onAction('attack');
  waitNext(harness);
  waitNext(harness); // health step advances automatically after its three-second pause.
  harness.api.onAction('heal');
  waitNext(harness);
  assert.equal(harness.api.getState().step, 5);
}

function reachStep6ThroughApi(harness) {
  reachStep5(harness);
  harness.api.onAction('map');
  waitNext(harness);
}

test('step 5 on an open map focuses the close cross with a compact frame, without resize', () => {
  const harness = createHarness();
  reachStep5(harness);
  const focus = focusBox(harness);
  const closedHeadline = harness.getElement('tutorialHeadline').textContent;
  const closedLeft = focus.style.left;
  const closedTop = focus.style.top;

  harness.stagePlanOverlay.classList.add('show');
  harness.flushMutations();

  const closeRect = harness.stagePlanClose.getBoundingClientRect();
  assert.notEqual(harness.getElement('tutorialHeadline').textContent, closedHeadline);
  assert.notEqual(focus.style.left, closedLeft);
  assert.notEqual(focus.style.top, closedTop);
  assert.equal(px(focus.style.left), closeRect.left + closeRect.width / 2);
  assert.equal(px(focus.style.top), closeRect.top + closeRect.height / 2);
  assert.ok(px(focus.style.width) <= 80, `open-map focus width should be compact: ${focus.style.width}`);
  assert.ok(px(focus.style.height) <= 80, `open-map focus height should be compact: ${focus.style.height}`);
  assert.equal(harness.resizeCalls, 0, 'the map mutation updates focus without a resize event');
});

test('closing the map completes step 5 and continues the tutorial', () => {
  const harness = createHarness({ target: {} });
  reachStep5(harness);
  harness.stagePlanOverlay.classList.add('show');
  harness.flushMutations();
  harness.stagePlanOverlay.classList.remove('show');
  harness.flushMutations();

  assert.equal(harness.api.getState().active, true);
  assert.equal(harness.api.getState().adapting, true);
  waitNext(harness);
  assert.equal(harness.api.getState().active, true);
  assert.equal(harness.api.getState().step, 6);
});

test('entering step 6 with no target finishes, preserves completion, and releases movement/camera', () => {
  const harness = createHarness();
  reachStep6ThroughApi(harness);
  harness.clock.advance(250);

  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.api.isInputAllowed('move'), true);
  assert.equal(harness.api.isInputAllowed('camera'), true);
  assert.equal(harness.storageData.get('bb_tutorial_completed_v1'), '1');
});

test('a target disappearing during step 6 finishes the tutorial', () => {
  const harness = createHarness({ target: {} });
  reachStep6ThroughApi(harness);
  assert.equal(harness.api.getState().active, true);
  assert.equal(harness.api.getState().step, 6);

  harness.setNearestTarget(null);
  harness.clock.advance(200);

  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.storageData.get('bb_tutorial_completed_v1'), '1');
});

test('a desktop target is highlighted and the C key completes step 6', () => {
  const harness = createHarness({ target: {} });
  reachStep6ThroughApi(harness);
  const focus = focusBox(harness);

  assert.ok(harness.api.getState().active);
  assert.ok(harness.updateLockOnButtonCalls >= 1, 'lock-on UI is refreshed before positioning the focus');
  assert.ok(focus.style.left && focus.style.top, 'the lock-on control is highlighted');

  const event = harness.document.dispatch('keydown', { code: 'KeyC' });
  assert.equal(event.defaultPrevented, undefined);
  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.storageData.get('bb_tutorial_completed_v1'), '1');
});

test('a mobile target is highlighted and the lock-on button completes step 6', () => {
  const harness = createHarness({ mobile: true, target: {} });
  reachStep6ThroughApi(harness);
  const focus = focusBox(harness);

  assert.ok(harness.api.getState().active);
  assert.ok(harness.updateLockOnButtonCalls >= 1, 'lock-on UI is refreshed before positioning the focus');
  assert.equal(px(focus.style.left), 849);
  assert.equal(px(focus.style.top), 469);

  harness.btnLockOn.dispatch('click', { pointerType: 'touch' });
  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.storageData.get('bb_tutorial_completed_v1'), '1');
});

test('skip, resetCompletion, and showOnStart remain usable through the public API', () => {
  const harness = createHarness();
  start(harness);
  harness.getElement('tutorialSkip').click();
  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.storageData.get('bb_tutorial_completed_v1'), '1');

  harness.api.resetCompletion();
  assert.equal(harness.storageData.has('bb_tutorial_completed_v1'), false);
  assert.equal(harness.api.getState().step, 0);

  harness.api.setShowOnStart(false);
  assert.equal(harness.api.isShowOnStart(), false);
  harness.api.startIfNeeded();
  assert.equal(harness.api.getState().active, false);

  harness.api.setShowOnStart(true);
  harness.api.resetCompletion();
  assert.equal(harness.api.isShowOnStart(), true);
  harness.api.startIfNeeded();
  assert.equal(harness.api.getState().active, true);
});
