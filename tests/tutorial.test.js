const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const projectRoot = path.resolve(__dirname, '..');
const tutorialSource = fs.readFileSync(path.join(projectRoot, 'js/ui/tutorial.js'), 'utf8');
const COMPLETION_KEY = 'bb_tutorial_completed_v1';
const ACTIONS = ['move', 'camera', 'attack', 'health', 'heal', 'map', 'lockon'];

function makeRect(left, top, width, height) {
  return { left, top, width, height, right: left + width, bottom: top + height };
}

function makeStyle(element) {
  const values = {};
  return new Proxy(values, {
    set(target, property, value) {
      target[property] = String(value);
      if (property === 'cssText') {
        for (const declaration of String(value).split(';')) {
          const separator = declaration.indexOf(':');
          if (separator < 0) continue;
          const name = declaration.slice(0, separator).trim();
          const cssValue = declaration.slice(separator + 1).trim();
          if (name) target[name] = cssValue;
        }
      }
      element.ownerDocument.queueMutation(element);
      return true;
    },
    get(target, property) {
      return target[property];
    },
  });
}

class FakeElement {
  constructor(document, tagName = 'div', id = '') {
    this.ownerDocument = document;
    this.tagName = tagName.toUpperCase();
    this.id = id;
    this.parentNode = null;
    this.parentElement = null;
    this.children = [];
    this.listeners = new Map();
    this.classes = new Set();
    this.attributes = new Map();
    this.style = makeStyle(this);
    this._hidden = false;
    this._disabled = false;
    Object.defineProperties(this, {
      hidden: {
        enumerable: true,
        get: () => this._hidden,
        set: (value) => {
          const next = !!value;
          if (next !== this._hidden) this.ownerDocument.queueMutation(this);
          this._hidden = next;
        },
      },
      disabled: {
        enumerable: true,
        get: () => this._disabled,
        set: (value) => {
          const next = !!value;
          if (next !== this._disabled) this.ownerDocument.queueMutation(this);
          this._disabled = next;
        },
      },
    });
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
      toggle: (name, force) => {
        const shouldHave = force === undefined ? !this.classes.has(name) : !!force;
        if (shouldHave) this.classList.add(name);
        else this.classList.remove(name);
        return shouldHave;
      },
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
    const stringValue = String(value);
    this.attributes.set(name, stringValue);
    if (name === 'id') {
      this.id = stringValue;
      this.ownerDocument.index(this);
    }
    if (name === 'class') {
      this.classes = new Set(stringValue.split(/\s+/).filter(Boolean));
    }
    if (name === 'hidden') this._hidden = true;
    if (name === 'disabled') this._disabled = true;
    if (name === 'style') this.style.cssText = stringValue;
    this.ownerDocument.queueMutation(this);
  }

  getAttribute(name) {
    if (name === 'hidden' && this.hidden) return '';
    if (name === 'disabled' && this.disabled) return '';
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  removeAttribute(name) {
    this.attributes.delete(name);
    if (name === 'hidden') this._hidden = false;
    if (name === 'disabled') this._disabled = false;
    if (name === 'class') this.classes.clear();
    this.ownerDocument.queueMutation(this);
  }

  appendChild(child) {
    child.parentNode = this;
    child.parentElement = this;
    this.children.push(child);
    this.ownerDocument.indexTree(child);
    this.ownerDocument.queueMutation(this);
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
    const simple = selector.trim();
    if (simple === ':disabled') return this.disabled;
    if (simple === ':not(:disabled)') return !this.disabled;
    if (simple.startsWith('#')) return this.id === simple.slice(1);
    if (simple.startsWith('.')) return this.classes.has(simple.slice(1));
    if (simple.startsWith('[') && simple.endsWith(']')) {
      const attribute = simple.slice(1, -1).split('=')[0].trim();
      return this.getAttribute(attribute) !== null;
    }
    return this.tagName.toLowerCase() === simple.toLowerCase();
  }

  closest(selector) {
    let node = this;
    while (node) {
      if (node.matches(selector)) return node;
      node = node.parentNode;
    }
    return null;
  }

  contains(node) {
    if (node === this) return true;
    return this.children.some((child) => child.contains(node));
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
    this._observers = new Set();
    this.documentElement = new FakeElement(this, 'html');
    this.head = new FakeElement(this, 'head');
    this.body = new FakeElement(this, 'body');
    this.documentElement.appendChild(this.head);
    this.documentElement.appendChild(this.body);
    this.elementFromPointOverride = null;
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
    if (selector.startsWith('#')) return this.getElementById(selector.slice(1));
    return this.body.querySelector(selector) || this.head.querySelector(selector) ||
      [...this.indexed.values()].find((element) => element.matches(selector)) || null;
  }

  querySelectorAll(selector) {
    const result = [...this.body.querySelectorAll(selector), ...this.head.querySelectorAll(selector)];
    for (const element of this.indexed.values()) {
      if (!result.includes(element) && element.matches(selector)) result.push(element);
    }
    return result;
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
    const notified = new Set();
    let node = target;
    while (node) {
      for (const observer of node._observers || []) {
        if (node === observer.target || observer.options?.subtree) {
          if (notified.has(observer)) continue;
          notified.add(observer);
          this.mutationQueue.push(() => observer.callback([{ target, type: 'attributes' }], observer));
        }
      }
      node = node.parentNode;
    }
    for (const observer of this._observers) {
      if (observer.target === this || observer.options?.subtree) {
        if (notified.has(observer)) continue;
        notified.add(observer);
        this.mutationQueue.push(() => observer.callback([{ target, type: 'attributes' }], observer));
      }
    }
  }

  elementFromPoint(x, y) {
    if (typeof this.elementFromPointOverride === 'function') {
      return this.elementFromPointOverride(x, y);
    }
    if (x < 0 || y < 0 || x > (this.viewportWidth ?? Infinity) || y > (this.viewportHeight ?? Infinity)) return null;
    const button = this.getElementById('btnLockOn');
    if (!button || !isElementVisible(button)) return null;
    const rect = button.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return null;
    return button;
  }

  flushMutations() {
    while (this.mutationQueue.length) this.mutationQueue.shift()();
  }
}

class FakeMutationObserver {
  constructor(callback) {
    this.callback = callback;
    this.target = null;
    this.options = {};
  }

  observe(target, options = {}) {
    this.target = target;
    this.options = options;
    if (!target._observers) target._observers = new Set();
    target._observers.add(this);
  }

  disconnect() {
    if (this.target?._observers) this.target._observers.delete(this);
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

function isElementVisible(element) {
  let node = element;
  while (node) {
    const style = node.style || {};
    const display = style.display;
    const visibility = style.visibility;
    const opacity = style.opacity;
    const pointerEvents = style.pointerEvents;
    if (node.hidden || node.classes?.has('hidden') || node.classes?.has('is-hidden') ||
      node.classes?.has('d-none') || display === 'none' || visibility === 'hidden' ||
      opacity !== undefined && Number.parseFloat(opacity) <= 0 || pointerEvents === 'none') return false;
    node = node.parentNode;
  }
  return true;
}

function computedStyleFor(element) {
  const display = element.id === 'tutorialOverlay'
    ? (element.classes.has('active') ? 'block' : 'none')
    : (element.hidden || element.classes.has('hidden') || element.classes.has('is-hidden') ||
      element.classes.has('d-none') ? 'none' : (element.style.display || 'block'));
  return {
    display,
    visibility: element.style.visibility || 'visible',
    opacity: element.style.opacity === undefined ? (element.id === 'tutorialOverlay' && !element.classes.has('active') ? '0' : '1') : element.style.opacity,
    pointerEvents: element.style.pointerEvents || 'auto',
  };
}

function sourceWithStepActions(actions, source = tutorialSource) {
  const replacement = `const STEP_ACTIONS=${JSON.stringify(actions)};`;
  const updated = source.replace(/const\s+STEP_ACTIONS\s*=\s*\[[^\]]*\]\s*;/, replacement);
  assert.notEqual(updated, source, 'source override should replace the whole-vm STEP_ACTIONS declaration');
  return updated;
}

function createHarness({ mobile = false, touchPoints = mobile ? 5 : 0, finePointer = !mobile, target = null, sourceOverride = tutorialSource, gameMode = 'PLAYING' } = {}) {
  const document = new FakeDocument();
  document.viewportWidth = 1000;
  document.viewportHeight = 700;
  const clock = makeClock();
  const storageData = new Map();
  const windowListeners = new Map();
  const storage = {
    getItem(key) { return storageData.has(key) ? storageData.get(key) : null; },
    setItem(key, value) { storageData.set(key, String(value)); },
    removeItem(key) { storageData.delete(key); },
  };

  function addControl(id, rect, classes = [], parent = document.body) {
    const element = new FakeElement(document, 'div', id);
    element.rect = rect;
    for (const className of classes) element.classes.add(className);
    parent.appendChild(element);
    return element;
  }

  const leftStick = addControl('leftStick', makeRect(30, 560, 130, 130));
  const btnAttack = addControl('btnAttack', makeRect(820, 540, 74, 74));
  const btnVial = addControl('btnVial', makeRect(730, 540, 62, 62));
  const lockOnParent = addControl('lockOnParent', makeRect(0, 0, 1000, 700));
  const btnLockOn = addControl('btnLockOn', makeRect(820, 440, 58, 58), ['is-visible'], lockOnParent);
  const minimapCanvas = addControl('minimapCanvas', makeRect(16, 16, 280, 190));
  const stagePlanOverlay = addControl('stagePlanOverlay', makeRect(0, 0, 1000, 700));
  const stagePlanClose = addControl('stagePlanClose', makeRect(930, 18, 32, 32));
  const hpBg = addControl('hpBg', makeRect(38, 28, 220, 18), ['hp-bg']);
  const desktopHint = addControl('desktopHint', makeRect(690, 470, 190, 34), ['desktop-hint-line']);
  const canvas = addControl('canvas-container', makeRect(0, 0, 1000, 700));

  let nearestTarget = target;
  let updateLockOnButtonCalls = 0;
  let resizeCalls = 0;

  const getComputedStyle = (element) => computedStyleFor(element);
  const window = {
    innerWidth: 1000,
    innerHeight: 700,
    document,
    addEventListener(type, callback) {
      const callbacks = windowListeners.get(type) || [];
      callbacks.push(callback);
      windowListeners.set(type, callbacks);
    },
    dispatch(type, event = {}) {
      if (type === 'resize') resizeCalls += 1;
      for (const callback of windowListeners.get(type) || []) callback(event);
    },
    matchMedia(query = '') {
      if (query.includes('pointer: fine')) return { matches: finePointer };
      return { matches: mobile };
    },
    getComputedStyle,
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    setInterval: clock.setInterval,
    clearInterval: clock.clearInterval,
    requestAnimationFrame(callback) { callback(); return 1; },
    cancelAnimationFrame() {},
    MutationObserver: FakeMutationObserver,
  };

  const context = {
    window,
    document,
    navigator: { maxTouchPoints: touchPoints },
    localStorage: storage,
    MutationObserver: FakeMutationObserver,
    Date: { now: clock.now },
    getComputedStyle,
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    setInterval: clock.setInterval,
    clearInterval: clock.clearInterval,
    requestAnimationFrame(callback) { callback(); return 1; },
    cancelAnimationFrame() {},
    console,
    GameMode: { PLAYING: 'PLAYING', PAUSED: 'PAUSED' },
    gameMode,
    getNearestLockOnTarget() { return nearestTarget; },
    updateLockOnButton() { updateLockOnButtonCalls += 1; },
    keyboardInput: { keys: new Set() },
    moveData: { cancel() {} },
    touchMoveData: { cancel() {} },
  };

  // Важно: в VM исполняется весь переданный исходник, а не вырезанный фрагмент.
  const source = Array.isArray(sourceOverride)
    ? sourceWithStepActions(sourceOverride)
    : sourceOverride;
  vm.runInNewContext(source, context, { filename: 'js/ui/tutorial.js' });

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
    lockOnParent,
    canvas,
    leftStick,
    window,
    windowListeners,
    get nearestTarget() { return nearestTarget; },
    setNearestTarget(value) { nearestTarget = value; },
    get updateLockOnButtonCalls() { return updateLockOnButtonCalls; },
    get resizeCalls() { return resizeCalls; },
    getElement(id) { return document.getElementById(id); },
    flushMutations() { document.flushMutations(); },
    setElementFromPoint(value) {
      document.elementFromPointOverride = typeof value === 'function' ? value : () => value;
    },
  };
}

function px(value) {
  return Number.parseFloat(value);
}

function focusBox(harness) {
  return harness.getElement('tutorialOverlay').querySelector('.tutorial-focus');
}

function enemy(overrides = {}) {
  return { hp: 10, _defeated: false, ...overrides };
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
  waitNext(harness); // health шагает автоматически после трёхсекундной паузы.
  harness.api.onAction('heal');
  waitNext(harness);
  assert.equal(harness.api.getState().step, 5);
  assert.equal(harness.api.getState().action, 'map');
}

function reachLockOn(harness) {
  reachStep5(harness);
  harness.api.onAction('map');
  waitNext(harness);
  assert.equal(harness.api.getState().action, 'lockon');
}

function activateWaitingLockOn(harness) {
  harness.clock.advance(151);
  harness.flushMutations();
  assert.equal(harness.api.getState().action, 'lockon');
  assert.equal(harness.api.getState().active, true);
}

function fakeC(harness) {
  return harness.document.dispatch('keydown', { code: 'KeyC' });
}

function assertWaiting(harness, message = '') {
  const state = harness.api.getState();
  assert.equal(state.action, 'lockon', message);
  assert.equal(state.active, false, message);
  assert.equal(state.waitingForTarget, true, message);
  assert.equal(state.adapting, false, message);
  const overlay = harness.getElement('tutorialOverlay');
  assert.equal(overlay.classList.contains('active'), false, `${message} overlay active class`);
  assert.equal(harness.context.getComputedStyle(overlay).display, 'none', `${message} overlay display`);
  for (const action of [...ACTIONS, 'dodge']) {
    assert.equal(harness.api.isInputAllowed(action), true, `${message} input ${action}`);
  }
  assert.equal(harness.storageData.has(COMPLETION_KEY), false, `${message} completion`);
}

test('step map on an open map focuses the close cross with a compact frame, without resize', () => {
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
  assert.equal(harness.resizeCalls, 0, 'мутация карты обновляет focus без resize event');
});

test('closing the map completes the map action and continues the tutorial', () => {
  const harness = createHarness({ target: enemy() });
  reachStep5(harness);
  harness.stagePlanOverlay.classList.add('show');
  harness.flushMutations();
  harness.stagePlanOverlay.classList.remove('show');
  harness.flushMutations();

  assert.equal(harness.api.getState().active, true);
  assert.equal(harness.api.getState().adapting, true);
  waitNext(harness);
  assert.equal(harness.api.getState().active, true);
  assert.equal(harness.api.getState().action, 'lockon');
});

test('нет врага долго оставляет lock-on в waitingForTarget, скрывает overlay и не пишет completion', () => {
  const harness = createHarness();
  reachLockOn(harness);
  harness.clock.advance(1200);
  assertWaiting(harness, 'нет врага');
});

test('в ожидании lock-on move/camera/attack/dodge разрешены, но fake C и onAction lockon не завершают обучение', () => {
  const harness = createHarness();
  reachLockOn(harness);
  assertWaiting(harness);

  fakeC(harness);
  harness.api.onAction('lockon');
  harness.api.onAction('move', 1);
  harness.api.onAction('camera', 20);
  harness.api.onAction('attack');
  assertWaiting(harness, 'ожидание после действий');
});

test('враг есть, но скрытая кнопка lock-on остаётся в ожидании', () => {
  const harness = createHarness({ target: enemy() });
  harness.btnLockOn.hidden = true;
  reachLockOn(harness);
  assertWaiting(harness, 'hidden button');
});

test('видимая кнопка без врага остаётся в ожидании', () => {
  const harness = createHarness();
  reachLockOn(harness);
  assertWaiting(harness, 'visible button without target');
});

test('кнопка появляется через class mutation и активирует lock-on без updateLockOnButton', () => {
  const harness = createHarness({ target: enemy() });
  harness.btnLockOn.classList.add('hidden');
  reachLockOn(harness);
  assertWaiting(harness, 'class-hidden button');

  harness.btnLockOn.classList.remove('hidden');
  harness.flushMutations();
  assert.equal(harness.api.getState().active, true);
  assert.equal(harness.api.getState().waitingForTarget, false);
  assert.equal(harness.api.getState().action, 'lockon');
  assert.match(harness.getElement('tutorialHeadline').textContent, /Захват цели/);
  assert.equal(harness.updateLockOnButtonCalls, 0);
});

test('пропавшая кнопка переводит active в waiting, а возврат кнопки снова активирует шаг', () => {
  const harness = createHarness({ target: enemy() });
  reachLockOn(harness);
  activateWaitingLockOn(harness);
  assert.equal(harness.updateLockOnButtonCalls, 0);

  harness.btnLockOn.style.display = 'none';
  harness.flushMutations();
  assertWaiting(harness, 'button disappeared');

  harness.btnLockOn.style.display = 'block';
  harness.flushMutations();
  assert.equal(harness.api.getState().active, true);
  assert.equal(harness.api.getState().waitingForTarget, false);
  assert.equal(harness.updateLockOnButtonCalls, 0);
});

for (const scenario of [
  ['style display:none', (harness) => { harness.btnLockOn.style.display = 'none'; }],
  ['visibility:hidden', (harness) => { harness.btnLockOn.style.visibility = 'hidden'; }],
  ['pointer-events:none', (harness) => { harness.btnLockOn.style.pointerEvents = 'none'; }],
  ['zero rect', (harness) => { harness.btnLockOn.rect = makeRect(820, 440, 0, 0); }],
  ['rect outside viewport', (harness) => { harness.btnLockOn.rect = makeRect(-80, 440, 40, 40); }],
  ['opacity:0', (harness) => { harness.btnLockOn.style.opacity = '0'; }],
  ['hidden property', (harness) => { harness.btnLockOn.hidden = true; }],
  ['disabled property', (harness) => { harness.btnLockOn.disabled = true; }],
  ['невидимый предок', (harness) => { harness.lockOnParent.style.visibility = 'hidden'; }],
  ['elementFromPoint не совпадает', (harness) => { harness.setElementFromPoint(harness.document.body); }],
  ['dead target hp=0', (harness) => { harness.setNearestTarget(enemy({ hp: 0 })); }],
  ['defeated target', (harness) => { harness.setNearestTarget(enemy({ _defeated: true })); }],
]) {
  test(`условие готовности ${scenario[0]} не активирует lock-on`, () => {
    const harness = createHarness({ target: enemy() });
    scenario[1](harness);
    reachLockOn(harness);
    harness.clock.advance(600);
    assertWaiting(harness, scenario[0]);
  });
}

test('paused game не активирует lock-on даже при живой цели и видимой кнопке', () => {
  const harness = createHarness({ target: enemy(), gameMode: 'PAUSED' });
  harness.api.startIfNeeded();
  const state = harness.api.getState();
  assert.equal(state.active, false);
  assert.notEqual(state.action, 'lockon');
  assert.equal(harness.storageData.has(COMPLETION_KEY), false);
});

test('resetCompletion выключает waiting watcher и не даёт ему активироваться позже', () => {
  const harness = createHarness();
  reachLockOn(harness);
  assertWaiting(harness);

  harness.api.resetCompletion();
  harness.setNearestTarget(enemy());
  harness.clock.advance(600);

  const state = harness.api.getState();
  assert.equal(state.active, false);
  assert.equal(state.waitingForTarget, false);
  assert.equal(state.step, 0);
  assert.equal(harness.storageData.has(COMPLETION_KEY), false);
});

test('настройка show-on-start выключает waiting watcher', () => {
  const harness = createHarness();
  reachLockOn(harness);
  assertWaiting(harness);

  harness.api.setShowOnStart(false);
  harness.setNearestTarget(enemy());
  harness.clock.advance(600);

  const state = harness.api.getState();
  assert.equal(state.active, false);
  assert.equal(state.waitingForTarget, false);
  assert.equal(harness.storageData.has(COMPLETION_KEY), false);
});

test('finish через skip выключает waiting watcher', () => {
  const harness = createHarness({ target: enemy() });
  reachLockOn(harness);
  activateWaitingLockOn(harness);
  harness.getElement('tutorialSkip').click();
  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.storageData.get(COMPLETION_KEY), '1');

  harness.btnLockOn.style.display = 'none';
  harness.btnLockOn.style.display = 'block';
  harness.flushMutations();
  harness.clock.advance(600);
  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.api.getState().waitingForTarget, false);
  assert.equal(harness.storageData.get(COMPLETION_KEY), '1');
});

test('completion записывается только когда lock-on active и кнопка видима', () => {
  const harness = createHarness({ target: enemy() });
  reachLockOn(harness);
  activateWaitingLockOn(harness);

  harness.btnLockOn.style.display = 'none';
  harness.flushMutations();
  assertWaiting(harness, 'hidden before completion');
  fakeC(harness);
  harness.api.onAction('lockon');
  assert.equal(harness.storageData.has(COMPLETION_KEY), false);

  harness.btnLockOn.style.display = 'block';
  harness.flushMutations();
  assert.equal(harness.api.getState().active, true);
  fakeC(harness);
  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.storageData.get(COMPLETION_KEY), '1');
});

test('desktop target highlights btnLockOn and C completes the active action', () => {
  const harness = createHarness({ target: enemy() });
  reachLockOn(harness);
  activateWaitingLockOn(harness);
  const focus = focusBox(harness);
  const rect = harness.btnLockOn.getBoundingClientRect();

  assert.match(harness.getElement('tutorialHeadline').textContent, /Захват цели/);
  assert.equal(px(focus.style.left), rect.left + rect.width / 2);
  assert.equal(px(focus.style.top), rect.top + rect.height / 2);
  assert.equal(harness.updateLockOnButtonCalls, 0, 'tutorial не обновляет lock-on UI искусственно');

  fakeC(harness);
  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.storageData.get(COMPLETION_KEY), '1');
});

test('touch-capable desktop keeps desktop tutorial when a fine pointer is available', () => {
  const harness = createHarness({ touchPoints: 5, finePointer: true });
  harness.api.startIfNeeded();

  assert.equal(harness.api.getState().device, 'desktop');
  assert.match(harness.getElement('tutorialHeadline').textContent, /WASD/);
});

test('mobile target highlights btnLockOn and the lock-on button completes the active action', () => {
  const harness = createHarness({ mobile: true, target: enemy() });
  reachLockOn(harness);
  activateWaitingLockOn(harness);
  const focus = focusBox(harness);
  const rect = harness.btnLockOn.getBoundingClientRect();

  assert.match(harness.getElement('tutorialHeadline').textContent, /Захват цели/);
  assert.equal(px(focus.style.left), rect.left + rect.width / 2);
  assert.equal(px(focus.style.top), rect.top + rect.height / 2);
  assert.equal(harness.updateLockOnButtonCalls, 0);

  harness.btnLockOn.dispatch('click', { pointerType: 'touch' });
  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.storageData.get(COMPLETION_KEY), '1');
});

test('lock-on на первом месте STEP_ACTIONS сразу ждёт, показывает action-контент и завершается C', () => {
  const sourceOverride = sourceWithStepActions(['lockon', 'move', 'camera', 'attack', 'health', 'heal', 'map']);
  const harness = createHarness({ sourceOverride });
  harness.api.startIfNeeded();
  assertWaiting(harness, 'lock-on first action');

  harness.setNearestTarget(enemy());
  activateWaitingLockOn(harness);
  const focus = focusBox(harness);
  const rect = harness.btnLockOn.getBoundingClientRect();
  assert.equal(harness.api.getState().step, 0);
  assert.equal(harness.api.getState().action, 'lockon');
  assert.match(harness.getElement('tutorialHeadline').textContent, /Захват цели/);
  assert.equal(px(focus.style.left), rect.left + rect.width / 2);
  assert.equal(px(focus.style.top), rect.top + rect.height / 2);

  fakeC(harness);
  assert.equal(harness.storageData.get(COMPLETION_KEY), '1');
});

test('lock-on на другой позиции определяется по action, а не по номеру шага', () => {
  const sourceOverride = sourceWithStepActions(['move', 'lockon', 'camera', 'attack', 'health', 'heal', 'map']);
  const harness = createHarness({ sourceOverride });
  harness.api.startIfNeeded();
  assert.equal(harness.api.getState().action, 'move');
  harness.api.onAction('move', 1);
  waitNext(harness);
  assertWaiting(harness, 'lock-on at step 1');

  harness.setNearestTarget(enemy());
  activateWaitingLockOn(harness);
  assert.equal(harness.api.getState().step, 1);
  assert.equal(harness.api.getState().action, 'lockon');
  assert.match(harness.getElement('tutorialHeadline').textContent, /Захват цели/);
  fakeC(harness);
  assert.equal(harness.storageData.get(COMPLETION_KEY), '1');
});

test('skip, resetCompletion и showOnStart остаются доступны через public API', () => {
  const harness = createHarness();
  start(harness);
  harness.getElement('tutorialSkip').click();
  assert.equal(harness.api.getState().active, false);
  assert.equal(harness.storageData.get(COMPLETION_KEY), '1');

  harness.api.resetCompletion();
  assert.equal(harness.storageData.has(COMPLETION_KEY), false);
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
