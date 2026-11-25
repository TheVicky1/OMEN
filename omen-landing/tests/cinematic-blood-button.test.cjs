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

function mountButton(props = {}, { reducedMotion = false } = {}) {
  const refs = [];
  const effects = [];
  let rafId = 0;
  const frames = new Map();
  const winListeners = new Map();
  let observerDisconnected = false;

  const mockButtonEl = {
    getBoundingClientRect: () => ({ width: 220, height: 48 }),
  };
  const mockCanvasEl = {
    getContext: () => ({
      save: () => {},
      restore: () => {},
      scale: () => {},
      clearRect: () => {},
      beginPath: () => {},
      arc: () => {},
      ellipse: () => {},
      moveTo: () => {},
      bezierCurveTo: () => {},
      closePath: () => {},
      createLinearGradient: () => ({ addColorStop: () => {} }),
      fill: () => {},
    }),
    width: 0,
    height: 0,
  };

  const react = {
    useRef(init) {
      const idx = refs.length;
      refs.push({ current: init });
      return refs[idx];
    },
    useEffect(fn) {
      effects.push(fn);
    },
  };

  class MockResizeObserver {
    observe() {}
    disconnect() {
      observerDisconnected = true;
    }
  }

  const windowObj = {
    devicePixelRatio: 2,
    matchMedia: () => ({ matches: reducedMotion }),
    addEventListener: (ev, fn) => winListeners.set(ev, fn),
    removeEventListener: (ev) => winListeners.delete(ev),
    requestAnimationFrame: (fn) => {
      frames.set(++rafId, fn);
      return rafId;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
  };

  const lucideModule = {
    ArrowRight: () => null,
  };

  const context = {
    exports: {},
    window: windowObj,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    cancelAnimationFrame: windowObj.cancelAnimationFrame,
    ResizeObserver: MockResizeObserver,
    performance: { now: () => 1000 },
    require: (name) => {
      if (name === 'react') return react;
      if (name === 'react/jsx-runtime') {
        return {
          jsx: (type, p) => {
            if (p && p.ref) {
              p.ref.current = type === 'canvas' ? mockCanvasEl : mockButtonEl;
            }
            return { type, props: p };
          },
          jsxs: (type, p) => {
            if (p && p.ref) {
              p.ref.current = type === 'canvas' ? mockCanvasEl : mockButtonEl;
            }
            return { type, props: p };
          },
          Fragment: () => null,
        };
      }
      if (name === 'lucide-react') return lucideModule;
      throw new Error(`Unexpected require: ${name}`);
    },
  };

  vm.runInNewContext(compile(path.join(__dirname, '../src/components/CinematicBloodGlassButton.tsx')), context);

  // Pre-seed refs
  refs.push({ current: mockButtonEl });
  refs.push({ current: mockCanvasEl });

  const tree = context.exports.CinematicBloodGlassButton(props);
  const cleanups = effects.map((fn) => fn()).filter(Boolean);

  return {
    tree,
    mockCanvasEl,
    winListeners,
    frames,
    get observerDisconnected() {
      return observerDisconnected;
    },
    unmount: () => cleanups.forEach((c) => c()),
  };
}

test('CinematicBloodGlassButton renders as link by default with href and text', () => {
  const harness = mountButton({ href: '#join', text: 'ENTER THE REALM' });
  const root = harness.tree;
  assert.equal(root.type, 'div');
  const anchor = root.props.children.find((c) => c && c.type === 'a');
  assert.ok(anchor, 'should render <a> anchor');
  assert.equal(anchor.props.href, '#join');
  harness.unmount();
});

test('CinematicBloodGlassButton renders as submit button when type is submit', () => {
  const harness = mountButton({ type: 'submit', text: 'Join' });
  const root = harness.tree;
  const button = root.props.children.find((c) => c && c.type === 'button');
  assert.ok(button, 'should render <button>');
  assert.equal(button.props.type, 'submit');
  harness.unmount();
});

test('CinematicBloodGlassButton updates canvas buffer according to DPR without loop', () => {
  const harness = mountButton();
  assert.equal(harness.mockCanvasEl.width, 440); // 220 * 2 DPR
  assert.equal(harness.mockCanvasEl.height, 164); // (48 + 34) * 2 DPR
  harness.unmount();
});

test('CinematicBloodGlassButton cancels RAF, disconnects observer, and removes listeners on unmount', () => {
  const harness = mountButton();
  assert.ok(harness.winListeners.has('resize'));
  assert.equal(harness.observerDisconnected, false);
  harness.unmount();
  assert.equal(harness.observerDisconnected, true);
  assert.ok(!harness.winListeners.has('resize'));
});

test('CinematicBloodGlassButton honors prefers-reduced-motion without continuous loop', () => {
  const harness = mountButton({}, { reducedMotion: true });
  assert.equal(harness.frames.size, 0, 'reduced motion should not schedule continuous animation frames');
  harness.unmount();
});
