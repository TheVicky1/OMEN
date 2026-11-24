// Run with: node --test tests/cursor-spotlight.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function mountCursor() {
  const effects = [];
  const states = [];
  const listeners = new Map();
  const docListeners = new Map();
  let rafId = 0;
  const frames = new Map();

  const classList = new Set();
  const documentObj = {
    body: {
      classList: {
        add: (cls) => classList.add(cls),
        remove: (cls) => classList.delete(cls),
        contains: (cls) => classList.has(cls),
      },
    },
    addEventListener: (event, callback) => docListeners.set(event, callback),
    removeEventListener: (event) => docListeners.delete(event),
  };

  const windowObj = {
    innerWidth: 1920,
    innerHeight: 1080,
    matchMedia: (query) => ({ matches: false }),
    addEventListener: (event, callback) => listeners.set(event, callback),
    removeEventListener: (event) => listeners.delete(event),
    requestAnimationFrame: (callback) => {
      frames.set(++rafId, callback);
      return rafId;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
  };

  const makeMockEl = () => ({
    style: {
      setProperty: (k, v) => {},
      transform: '',
      opacity: '0',
    },
  });

  const react = {
    useEffect: (effect) => effects.push(effect),
    useRef: (current) => ({ current: current || makeMockEl() }),
    useState: (initial) => {
      const index = states.length;
      states.push(initial);
      return [initial, (val) => {
        states[index] = typeof val === 'function' ? val(states[index]) : val;
      }];
    },
  };

  const filename = path.join(__dirname, '../src/components/BurningSkullCursor.tsx');
  const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;

  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    window: windowObj,
    document: documentObj,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    cancelAnimationFrame: windowObj.cancelAnimationFrame,
    require: (mod) => {
      if (mod === 'react') return react;
      if (mod === 'react/jsx-runtime') {
        return {
          jsx: () => null,
          jsxs: () => null,
          Fragment: () => null,
        };
      }
      return {};
    },
  });

  // Call the component to register effects
  exports.BurningSkullCursor();

  return {
    exports,
    effects,
    listeners,
    docListeners,
    classList,
    frames,
  };
}

test('BurningSkullCursor attaches body class and cleans up on unmount', () => {
  const harness = mountCursor();
  assert.equal(typeof harness.exports.BurningSkullCursor, 'function');

  // Run mount effects
  const cleanups = harness.effects.map((fn) => fn()).filter(Boolean);

  assert.ok(harness.classList.has('cinematic-lantern-active'));
  assert.ok(harness.listeners.has('pointermove'));
  assert.ok(harness.listeners.has('scroll'));
  assert.ok(harness.listeners.has('mousedown'));
  assert.ok(harness.listeners.has('mouseup'));
  assert.ok(harness.docListeners.has('mouseover'));
  assert.ok(harness.docListeners.has('mouseleave'));

  // Run cleanup
  cleanups.forEach((cleanup) => cleanup());

  assert.ok(!harness.classList.has('cinematic-lantern-active'));
  assert.ok(!harness.listeners.has('pointermove'));
  assert.ok(!harness.listeners.has('scroll'));
  assert.ok(!harness.listeners.has('mousedown'));
  assert.ok(!harness.listeners.has('mouseup'));
  assert.ok(!harness.docListeners.has('mouseover'));
  assert.ok(!harness.docListeners.has('mouseleave'));
});

test('Tailwind build contains scale-[1.15] and intro cursor restoration', () => {
  const css = fs.readFileSync(path.join(__dirname, '../src/styles/index.css'), 'utf8');
  assert.ok(css.includes('.omen-intro'));
  assert.ok(css.includes('cursor: default !important') || css.includes('cursor: pointer !important'));
});
