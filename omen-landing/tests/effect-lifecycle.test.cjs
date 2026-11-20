// Run with: node --test tests/effect-lifecycle.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Exercise the actual component effects with a deterministic browser clock.
function mount(name) {
  const effects = [];
  const states = [];
  const timers = new Map();
  const frames = new Map();
  const listeners = new Map();
  let now = 0;
  let id = 0;
  const setTimeout = (callback, delay) => {
    timers.set(++id, { callback, at: now + delay });
    return id;
  };
  const window = {
    setTimeout,
    addEventListener: (event, callback) => listeners.set(event, callback),
    removeEventListener: (event) => listeners.delete(event),
  };
  const react = {
    useEffect: (effect) => effects.push(effect),
    useRef: (current) => ({ current }),
    useCallback: (callback) => callback,
    useState: (initial) => {
      const index = states.length;
      states.push(initial);
      return [initial, (value) => {
        states[index] = typeof value === 'function' ? value(states[index]) : value;
      }];
    },
  };
  const filename = path.join(__dirname, '../src/components', `${name}.tsx`);
  const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, {
    Math: Object.assign(Object.create(Math), { random: () => 0.9 }),
    exports, window, document: { hidden: false }, performance: { now: () => now },
    setTimeout, clearTimeout: (timer) => timers.delete(timer),
    requestAnimationFrame: (callback) => { frames.set(++id, callback); return id; },
    cancelAnimationFrame: (frame) => frames.delete(frame),
    require: (module) => {
      if (module === 'react') return react;
      if (module === 'react/jsx-runtime') return { jsx: () => null, jsxs: () => null };
      if (module === 'framer-motion') return { motion: {}, AnimatePresence: () => null };
      if (module.endsWith('/fx')) return { jumpscaresAllowed: () => true };
      if (module.endsWith('/audio')) return { playCue: () => {} };
      throw new Error(`Unexpected dependency: ${module}`);
    },
  });
  exports[name]({});
  const cleanups = effects.map((effect) => effect()).filter(Boolean);
  return {
    states, timers, frames, listeners,
    advance(milliseconds) {
      const end = now + milliseconds;
      while (true) {
        const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
        if (!next || next[1].at > end) break;
        timers.delete(next[0]);
        now = next[1].at;
        next[1].callback();
      }
      now = end;
    },
    unmount() { cleanups.forEach((cleanup) => cleanup()); },
  };
}

for (const delay of [5000, 6000, 11500]) {
  test(`WatchingEyes releases nested timers and queued gaze frame at ${delay}ms`, () => {
    const component = mount('WatchingEyes');
    component.advance(delay);
    component.listeners.get('mousemove')({ clientX: 100, clientY: 100 });
    assert.equal(component.frames.size, 1);
    component.unmount();
    assert.equal(component.timers.size, 0);
    assert.equal(component.frames.size, 0);
    assert.equal(component.listeners.size, 0);
    component.advance(60000);
    assert.equal(component.timers.size, 0);
  });
}

test('DramaticSkullFreeze cancels delayed audio, restore, and recurring trigger on unmount', () => {
  const component = mount('DramaticSkullFreeze');
  component.advance(20000);
  assert.equal(component.states[0], true);
  assert.equal(component.timers.size, 2);
  component.unmount();
  assert.equal(component.timers.size, 0);
  component.advance(120000);
  assert.equal(component.timers.size, 0);
});

test('ParanormalHandprints always initializes on opposite sides', () => {
  for (let attempt = 0; attempt < 40; attempt++) {
    const component = mount('ParanormalHandprints');
    const handprints = component.states[0];
    assert.equal(handprints.length, 2);
    assert.notEqual(handprints[0].side, handprints[1].side);
    component.unmount();
    assert.equal(component.timers.size, 0);
  }
});
