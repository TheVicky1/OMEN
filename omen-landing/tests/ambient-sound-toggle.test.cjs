const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function compile(file) {
  return ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
}

function mountToggle({ initialAmbience = false } = {}) {
  let ambience = initialAmbience;
  const states = [];
  const effects = [];
  const winListeners = new Map();

  const react = {
    useState(init) {
      const idx = states.length;
      states.push(typeof init === 'function' ? init() : init);
      return [
        states[idx],
        (val) => {
          states[idx] = typeof val === 'function' ? val(states[idx]) : val;
        },
      ];
    },
    useEffect(fn) {
      effects.push(fn);
    },
  };

  const windowObj = {
    addEventListener: (ev, fn) => winListeners.set(ev, fn),
    removeEventListener: (ev) => winListeners.delete(ev),
    dispatchEvent: (ev) => {
      const fn = winListeners.get(ev.type || ev);
      if (fn) fn();
    },
  };

  const audioModule = {
    isAmbienceOn: () => ambience,
    setAmbience: (on) => {
      ambience = on;
      windowObj.dispatchEvent({ type: 'omen-sound-change' });
      return true;
    },
  };

  const lucideModule = {
    Volume2: () => null,
    VolumeX: () => null,
  };

  const context = {
    exports: {},
    window: windowObj,
    require: (name) => {
      if (name === 'react') return react;
      if (name === 'react/jsx-runtime') {
        return {
          jsx: (type, props) => ({ type, props }),
          jsxs: (type, props) => ({ type, props }),
        };
      }
      if (name === 'lucide-react') return lucideModule;
      if (name.endsWith('/audio') || name.includes('audio')) return audioModule;
      throw new Error(`Unexpected require: ${name}`);
    },
  };

  vm.runInNewContext(compile(path.join(__dirname, '../src/components/AmbientSoundToggle.tsx')), context);

  let cleanups = [];
  function render() {
    states.length = 0;
    const tree = context.exports.AmbientSoundToggle({});
    cleanups = effects.map((fn) => fn()).filter(Boolean);
    return tree;
  }

  render();

  return {
    getTree: () => render(),
    audioModule,
    winListeners,
    windowObj,
    unmount: () => cleanups.forEach((c) => c()),
  };
}

test('AmbientSoundToggle defaults to muted with accessible attributes', () => {
  const harness = mountToggle({ initialAmbience: false });
  const tree = harness.getTree();
  assert.equal(tree.type, 'button');
  assert.equal(tree.props['aria-pressed'], false);
  assert.equal(tree.props['aria-label'], 'Enable ambient audio');
  assert.equal(tree.props.title, 'Ambient Audio: Muted');
  harness.unmount();
});

test('AmbientSoundToggle clicking toggles sound and calls setAmbience', () => {
  const harness = mountToggle({ initialAmbience: false });
  let tree = harness.getTree();
  assert.equal(tree.props['aria-pressed'], false);

  // Click to enable
  tree.props.onClick();
  assert.equal(harness.audioModule.isAmbienceOn(), true);
  tree = harness.getTree();
  assert.equal(tree.props['aria-pressed'], true);
  assert.equal(tree.props['aria-label'], 'Mute ambient audio');

  // Click to mute
  tree.props.onClick();
  assert.equal(harness.audioModule.isAmbienceOn(), false);
  tree = harness.getTree();
  assert.equal(tree.props['aria-pressed'], false);
  assert.equal(tree.props['aria-label'], 'Enable ambient audio');

  harness.unmount();
});

test('AmbientSoundToggle synchronizes when omen-sound-change is dispatched externally', () => {
  const harness = mountToggle({ initialAmbience: false });
  let tree = harness.getTree();
  assert.equal(tree.props['aria-pressed'], false);

  // External trigger (e.g. possession sequence finishes with sound enabled)
  harness.audioModule.setAmbience(true);
  tree = harness.getTree();
  assert.equal(tree.props['aria-pressed'], true);
  assert.equal(tree.props['aria-label'], 'Mute ambient audio');

  // External mute
  harness.audioModule.setAmbience(false);
  tree = harness.getTree();
  assert.equal(tree.props['aria-pressed'], false);
  assert.equal(tree.props['aria-label'], 'Enable ambient audio');

  harness.unmount();
});

test('AmbientSoundToggle cleans up event listeners on unmount', () => {
  const harness = mountToggle({ initialAmbience: false });
  assert.ok(harness.winListeners.has('omen-sound-change'));
  harness.unmount();
  assert.ok(!harness.winListeners.has('omen-sound-change'));
});
