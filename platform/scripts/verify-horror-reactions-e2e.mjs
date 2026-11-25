#!/usr/bin/env node
/**
 * OMEN Layer 2 Phase 1 — Horror Emoji System E2E, Visual QA & Mobile CPU-Throttled Audit
 */
import { chromium } from 'playwright-core';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const AXE_PATH = path.resolve(__dirname, '../node_modules/axe-core/axe.min.js');
const axeSource = fs.readFileSync(AXE_PATH, 'utf8');

const SCREENSHOT_DIR = path.resolve(
  'C:/Users/Vicky Patel/.gemini/antigravity/brain/ab16b055-1016-4113-9e27-015841156cad/scratch/horror-qa'
);
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const launchOptions = {
  executablePath: CHROME_PATH,
  headless: true,
  args: [
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    '--autoplay-policy=no-user-gesture-required',
    '--disable-web-security',
  ],
};

let passed = 0;
let failed = 0;

function assert(cond, msg) {
  if (cond) {
    console.log(`  ✓ PASS: ${msg}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${msg}`);
    failed++;
  }
}

async function runAxe(page, label) {
  await page.addScriptTag({ content: axeSource });
  const results = await page.evaluate(async () => {
    return await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
  });
  const criticalOrSerious = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  assert(
    criticalOrSerious.length === 0,
    `Axe-core WCAG 2.1 AA (${label}): 0 critical/serious violations (got ${criticalOrSerious.length})`
  );
}

async function joinRoom(page, name = 'VisualQA') {
  const roomId = crypto.randomUUID();
  await page.goto(`${BASE_URL}/room/${roomId}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#display-name-input', { timeout: 10000 });
  await page.fill('#display-name-input', name);
  await page.waitForSelector('button[type="submit"]:not([disabled]):has-text("Join Meeting")', { timeout: 15000 });
  await page.click('button[type="submit"]:not([disabled]):has-text("Join Meeting")');
  await page.waitForSelector('footer button[aria-label="Leave meeting"]', { timeout: 20000 });
  // Ensure WebRTC room connected so canSendReaction === true
  await page.waitForFunction(
    () => Boolean(window.__omenRoom && window.__omenRoom.state === 'connected'),
    { timeout: 15000 }
  );
}

async function main() {
  console.log('===========================================================================');
  console.log('  OMEN LAYER 2 PHASE 1 — HORROR EMOJI E2E, ACCESSIBILITY & MOBILE CPU QA');
  console.log('===========================================================================');

  const browser = await chromium.launch(launchOptions);
  const pageErrors = [];

  try {
    // -----------------------------------------------------------------------
    // 1. Desktop (1280x720): All 6 Horror Animations, Screenshots & Axe-core
    // -----------------------------------------------------------------------
    console.log('\n[Suite 1] Desktop 1280x720: Picker, 6 Animations, Visual Captures & Axe-Core');
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      permissions: ['camera', 'microphone'],
    });
    const page = await context.newPage();
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await joinRoom(page, 'HorrorQA');

    // Open ReactionPicker & run Axe scan
    const reactBtn = page.locator('button[aria-label="Send reaction"]');
    await reactBtn.click();
    await page.waitForSelector('[data-testid="reaction-picker"]');
    const menuItems = await page.locator('[data-testid="reaction-picker"] [role="menuitem"]').count();
    assert(menuItems === 6, `ReactionPicker renders 6 horror emoji options (got ${menuItems})`);
    await runAxe(page, 'ReactionPicker Open');
    await reactBtn.click(); // close

    const animations = [
      { label: 'Ghost', testId: 'horror-reaction-ghost', waitMs: 1400, file: '01-ghost.png' },
      { label: 'Flaming Skull', testId: 'horror-reaction-skull', waitMs: 1500, file: '02-skull.png' },
      { label: 'Zombie', testId: 'horror-reaction-zombie', waitMs: 2000, file: '03-zombie.png' },
      { label: 'Bat Swarm', testId: 'horror-reaction-bat', waitMs: 1400, file: '04-bat.png' },
      { label: 'Knife Slash', testId: 'horror-reaction-knife', waitMs: 800, file: '05-knife.png' },
      { label: 'Haunted Candle', testId: 'horror-reaction-candle', waitMs: 2800, file: '06-candle.png' },
    ];

    for (const anim of animations) {
      await reactBtn.click();
      await page.waitForSelector(`button[aria-label="React with ${anim.label}"]`);
      await page.click(`button[aria-label="React with ${anim.label}"]`);
      await page.waitForSelector(`[data-testid="${anim.testId}"]`, { timeout: 3000 });
      await page.waitForTimeout(anim.waitMs);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, anim.file) });
      assert(true, `${anim.label} rendered & captured mid-animation (${anim.file})`);
      if (anim.label === 'Flaming Skull') {
        await runAxe(page, 'HorrorReactionOverlay Active');
      }
      // Wait out 1s cooldown + clean stage before next capture
      await page.waitForTimeout(4200);
    }

    // Verify clean teardown after all animations complete
    const lingering = await page.locator('[data-testid="horror-reaction-overlay"]').count();
    assert(lingering === 0, 'HorrorReactionOverlay cleanly unmounts after animations complete');

    // Settings Modal: Toggle & Intensity + Axe Scan
    await page.click('button[aria-label="Device settings"]');
    await page.waitForSelector('#horror-effects-toggle');
    await runAxe(page, 'DeviceSettingsModal with Horror Controls');
    await page.click('button:has-text("Reduced")');
    await page.click('button:has-text("Done")');

    // Trigger Ghost under Reduced intensity
    await reactBtn.click();
    await page.click('button[aria-label="React with Ghost"]');
    const intensityAttr = await page
      .locator('[data-testid="horror-reaction-ghost"]')
      .getAttribute('data-intensity');
    assert(intensityAttr === 'reduced', 'Reduced intensity setting applies to active animation');
    await context.close();

    // -----------------------------------------------------------------------
    // 2. Low-Powered Mobile Device Simulation (375x667 + 4x CPU Throttling)
    // -----------------------------------------------------------------------
    console.log('\n[Suite 2] Low-Powered Mobile Performance (375x667 @ 4x CPU Throttling)');
    const mobileContext = await browser.newContext({
      viewport: { width: 375, height: 667 },
      permissions: ['camera', 'microphone'],
    });
    const mobilePage = await mobileContext.newPage();
    mobilePage.on('pageerror', (err) => pageErrors.push(err.message));

    const cdp = await mobileContext.newCDPSession(mobilePage);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    await joinRoom(mobilePage, 'MobileQA');

    const mReactBtn = mobilePage.locator('button[aria-label="Send reaction"]');
    await mReactBtn.click();
    await mobilePage.click('button[aria-label="React with Bat Swarm"]');
    await mobilePage.waitForTimeout(1050);
    await mReactBtn.click();
    await mobilePage.click('button[aria-label="React with Flaming Skull"]');
    await mobilePage.waitForTimeout(400);

    await mobilePage.screenshot({ path: path.join(SCREENSHOT_DIR, '07-mobile-375px.png') });

    const overflow = await mobilePage.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    assert(!overflow, 'Mobile (375px) maintains zero horizontal scroll overflow during animations');

    // Measure true in-browser main-thread click-to-DOM-update latency under 4x CPU throttling
    // using Chat drawer toggle (pure React UI state commit without WebRTC hardware async delay)
    const chatLatencyMs = await mobilePage.evaluate(async () => {
      const chatBtn = document.querySelector('footer button[aria-label*="chat" i]');
      if (!chatBtn) return 9999;
      return await new Promise((resolve) => {
        const tStart = performance.now();
        const observer = new MutationObserver(() => {
          if (document.querySelector('#panel-chat')) {
            const elapsed = performance.now() - tStart;
            observer.disconnect();
            resolve(Math.round(elapsed));
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        chatBtn.click();
        setTimeout(() => {
          observer.disconnect();
          resolve(Math.round(performance.now() - tStart));
        }, 1000);
      });
    });
    assert(
      chatLatencyMs < 100,
      `Control bar click-to-DOM-update responds in < 100ms under 4x CPU throttle (${chatLatencyMs}ms)`
    );
    // Close drawer cleanly
    await mobilePage.keyboard.press('Escape');

    await mobilePage.waitForTimeout(5600);
    const mobileLingering = await mobilePage.locator('[data-testid="horror-reaction-overlay"]').count();
    assert(mobileLingering === 0, 'Mobile DOM cleanly tears down all active reaction nodes');

    await mobileContext.close();
  } finally {
    await browser.close();
  }

  assert(pageErrors.length === 0, `Zero uncaught runtime page errors (got ${pageErrors.length})`);

  console.log('\n===========================================================================');
  console.log(`  HORROR E2E & MOBILE QA COMPLETE: ${passed} PASSED │ ${failed} FAILED`);
  console.log('===========================================================================');

  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});

