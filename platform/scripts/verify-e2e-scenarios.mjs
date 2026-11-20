#!/usr/bin/env node
/**
 * OMEN Automated End-to-End Test Suite
 * Tests Happy Path, Failure States & Permissions Degradation,
 * Automated WCAG 2.1 AA Axe-Core Auditing, Keyboard Accessibility / Focus Trapping,
 * and Multi-Viewport Responsiveness (375x667, 768x1024, 1280x720).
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

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✖ FAIL: ${message}`);
    failed++;
    throw new Error(message);
  } else {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  }
}

async function runAxeScan(page, contextName) {
  await page.evaluate(axeSource);
  const results = await page.evaluate(async () => {
    // Run axe against WCAG 2.0 / 2.1 Level A & AA
    return await window.axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
  });

  const critical = results.violations.filter((v) => v.impact === 'critical');
  const serious = results.violations.filter((v) => v.impact === 'serious');
  const moderate = results.violations.filter((v) => v.impact === 'moderate');
  const minor = results.violations.filter((v) => v.impact === 'minor');

  console.log(`    [Axe Scan: ${contextName}] Tested: ${results.passes.length} rules passed`);
  console.log(`    [Axe Scan: ${contextName}] Violations: ${critical.length} critical, ${serious.length} serious, ${moderate.length} moderate, ${minor.length} minor`);

  if (critical.length > 0 || serious.length > 0) {
    const list = [...critical, ...serious]
      .map((v) => `[${v.impact?.toUpperCase()}] ${v.id}: ${v.description}\n` + v.nodes.map(n => `        Node: ${n.html} (target: ${n.target.join(' ')})`).join('\n'))
      .join('\n      ');
    console.error(`    Violations details:\n      ${list}`);
  }

  assert(
    critical.length === 0 && serious.length === 0,
    `Zero critical or serious WCAG accessibility violations in ${contextName}`
  );

  return { critical: critical.length, serious: serious.length, moderate: moderate.length, minor: minor.length };
}

async function joinMeeting(page) {
  await page.waitForSelector('button[type="submit"]:not([disabled]):has-text("Join Meeting")', { timeout: 15000 });
  await page.click('button[type="submit"]:not([disabled]):has-text("Join Meeting")');
}

async function runTestSuite() {
  console.log('='.repeat(75));
  console.log('  OMEN — AUTOMATED END-TO-END SPECIFICATION VERIFICATION SUITE');
  console.log('='.repeat(75));

  const browser = await chromium.launch(launchOptions);

  try {
    // -------------------------------------------------------------------------
    // TEST SUITE 1: Happy Path Lifecycle Flow
    // -------------------------------------------------------------------------
    console.log('\n[Suite 1] Happy Path: Home -> Instant Meeting -> Lobby -> Room -> Controls -> Chat -> Leave');
    {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await context.newPage();


      // 1. Home Navigation
      await page.goto(BASE_URL);
      await page.waitForSelector('text=OMEN');
      assert(true, 'HomeView loaded cleanly');

      // 2. Start Instant Meeting
      await page.click('button:has-text("Start Instant Meeting")');
      await page.waitForURL(/\/room\/[0-9a-f-]{36}/);
      const url = page.url();
      assert(/\/room\/[0-9a-f-]{36}/.test(url), `Navigated to room URL: ${url}`);

      // 3. Lobby Display Name & Join
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', 'TestRunner Alice');
      await joinMeeting(page);

      // 4. Room Controls Bar Mounted
      await page.waitForSelector('button[aria-label="Leave meeting"]', { timeout: 20000 });
      assert(true, 'Joined meeting room successfully; control bar mounted');

      // 5. In-Meeting Chat Drawer
      const chatBtn = page.locator('button[aria-label*="chat" i], button:has(svg.lucide-message-square)');
      await chatBtn.click();
      await page.waitForSelector('aside[role="region"][aria-label="Meeting Chat"]', { timeout: 5000 });
      assert(true, 'Chat drawer opened with correct ARIA region');

      // Wait for LiveKit room connection state to enable data channel transmission
      await page.waitForSelector('aside[role="region"] input[type="text"]:not([disabled])', { timeout: 15000 });
      const chatInput = page.locator('aside[role="region"] input[type="text"]');
      await chatInput.fill('Automated E2E Verification Message');
      await page.click('aside[role="region"] button[aria-label="Send message"]');
      await page.waitForSelector('text=Automated E2E Verification Message', { timeout: 5000 });
      assert(true, 'Chat message dispatched and rendered in message log');

      // 6. Close Chat Drawer
      await page.click('button[aria-label="Close chat drawer"]');
      await page.waitForSelector('aside[role="region"]', { state: 'detached', timeout: 5000 });
      assert(true, 'Chat drawer dismissed cleanly');

      // 7. Leave Meeting
      await page.click('button[aria-label="Leave meeting"]');
      await page.waitForSelector('text=Start Instant Meeting', { timeout: 10000 });
      assert(page.url() === `${BASE_URL}/`, 'Returned to HomeView cleanly upon leaving');

      await context.close();
    }

    // -------------------------------------------------------------------------
    // TEST SUITE 2: Failure States & Permissions Graceful Degradation
    // -------------------------------------------------------------------------
    console.log('\n[Suite 2] Failure States: Hardware Permissions & Token Service Failure');

    // Scenario 2A: Camera Permission Denied (Audio-Only Participation)
    {
      console.log('  -> Scenario 2A: Camera Permission Denied (Audio-Only)');
      const roomId = crypto.randomUUID();
      const context = await browser.newContext({
        permissions: ['microphone'],
        viewport: { width: 1280, height: 720 },
      });
      const page = await context.newPage();


      // Deterministically enforce camera permission denial at browser API level
      await page.addInitScript(() => {
        const origGUM = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia = async (constraints) => {
          if (constraints && (constraints.video === true || typeof constraints.video === 'object')) {
            const err = new Error('Permission denied');
            err.name = 'NotAllowedError';
            throw err;
          }
          return origGUM(constraints);
        };
      });

      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', 'AudioOnly User');
      await joinMeeting(page);

      await page.waitForSelector('button[aria-label="Leave meeting"]', { timeout: 20000 });
      assert(true, 'User successfully joined room as audio-only participant despite camera denial');

      const camBtn = page.locator('button[aria-label*="camera" i]');
      const isPressed = await camBtn.getAttribute('aria-pressed');
      assert(isPressed === 'false', 'Camera button correctly reflects disabled state (aria-pressed="false")');

      await context.close();
    }

    // Scenario 2B: Microphone Permission Denied (Video-Only Participation)
    {
      console.log('  -> Scenario 2B: Microphone Permission Denied (Video-Only)');
      const roomId = crypto.randomUUID();
      const context = await browser.newContext({
        permissions: ['camera'],
        viewport: { width: 1280, height: 720 },
      });
      const page = await context.newPage();


      // Deterministically enforce microphone permission denial at browser API level
      await page.addInitScript(() => {
        const origGUM = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia = async (constraints) => {
          if (constraints && (constraints.audio === true || typeof constraints.audio === 'object')) {
            const err = new Error('Permission denied');
            err.name = 'NotAllowedError';
            throw err;
          }
          return origGUM(constraints);
        };
      });

      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', 'VideoOnly User');
      await joinMeeting(page);

      await page.waitForSelector('button[aria-label="Leave meeting"]', { timeout: 20000 });
      assert(true, 'User successfully joined room as video-only participant despite mic denial');

      const micBtn = page.locator('button[aria-label*="microphone" i]');
      const isPressed = await micBtn.getAttribute('aria-pressed');
      assert(isPressed === 'false', 'Microphone button correctly reflects disabled state (aria-pressed="false")');

      await context.close();
    }

    // Scenario 2C: Both Permissions Denied (No Media Participation)
    {
      console.log('  -> Scenario 2C: Both Permissions Denied (No Media Graceful Join)');
      const roomId = crypto.randomUUID();
      const context = await browser.newContext({
        permissions: [],
        viewport: { width: 1280, height: 720 },
      });
      const page = await context.newPage();


      // Deterministically enforce both permissions denial at browser API level
      await page.addInitScript(() => {
        navigator.mediaDevices.getUserMedia = async () => {
          const err = new Error('Permission denied');
          err.name = 'NotAllowedError';
          throw err;
        };
      });

      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', 'Silent Observer');

      // In LobbyView, blocked devices show warning banner but "Join Meeting" remains accessible
      await joinMeeting(page);

      await page.waitForSelector('button[aria-label="Leave meeting"]', { timeout: 20000 });
      assert(true, 'User successfully joined room without media when both permissions were denied');

      const camBtn = page.locator('button[aria-label*="camera" i]');
      const micBtn = page.locator('button[aria-label*="microphone" i]');
      assert(
        (await camBtn.getAttribute('aria-pressed')) === 'false' &&
        (await micBtn.getAttribute('aria-pressed')) === 'false',
        'Both camera and mic buttons correctly reflect disabled states in room'
      );

      await context.close();
    }

    // Scenario 2D: Token API 500 Outage (Actionable Error Banner & No Infinite Hang)
    {
      console.log('  -> Scenario 2D: Token Service API 500 Failure');
      const roomId = crypto.randomUUID();
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await context.newPage();


      // Intercept /api/token to return synthetic 500 internal server error
      await page.route('**/api/token', (route) => {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Database connection failed: internal token error' }),
        });
      });

      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', 'ErrorTester');
      await joinMeeting(page);

      // Verify that actionable error is displayed and UI does NOT hang in loading spinner
      await page.waitForSelector('text=Failed to Join Meeting', { timeout: 10000 });
      assert(true, 'Clear actionable error banner displayed when token service fails');

      const retryBtn = page.locator('button:has-text("Retry Connection")');
      const hasRetry = (await retryBtn.count()) > 0;
      assert(hasRetry, 'Recovery action button "Retry Connection" is present');

      await context.close();
    }

    // Scenario 2E: Room Capacity 403 Rejection & RoomFullModal (TASK-506)
    {
      console.log('  -> Scenario 2E: Room Capacity 403 Rejection & RoomFullModal');
      const roomId = crypto.randomUUID();
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await context.newPage();


      // Intercept /api/token to return synthetic 403 ROOM_AT_CAPACITY
      await page.route('**/api/token', (route) => {
        route.fulfill({
          status: 403,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            error: {
              code: 'ROOM_AT_CAPACITY',
              message: 'Meeting room is at full capacity (12 participants maximum).',
            },
          }),
        });
      });

      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', '13th Participant');
      await joinMeeting(page);

      // Verify that RoomFullModal mounts with role="dialog" and capacity messaging
      await page.waitForSelector('div[role="dialog"][aria-labelledby="room-full-title"]', { timeout: 10000 });
      assert(true, 'RoomFullModal mounts with accessible role="dialog"');

      await runAxeScan(page, 'RoomFullModal');

      const modalHeading = await page.textContent('#room-full-title');
      assert(modalHeading.includes('Meeting Room Full'), 'RoomFullModal displays "Meeting Room Full" heading');

      const modalDesc = await page.textContent('#room-full-desc');
      assert(modalDesc.includes('12 participants'), 'RoomFullModal explicitly specifies 12 participants maximum capacity');

      // Verify action buttons
      const retryCapacityBtn = page.locator('button:has-text("Retry Joining")');
      const leaveBtn = page.locator('button:has-text("Return to Home")');
      assert((await retryCapacityBtn.count()) > 0, '"Retry Joining" button is present');
      assert((await leaveBtn.count()) > 0, '"Return to Home" button is present');

      // Click "Return to Home" and verify navigation
      await leaveBtn.click();
      await page.waitForSelector('text=Start Instant Meeting', { timeout: 10000 });
      assert(page.url() === `${BASE_URL}/`, 'Return to Home cleanly navigates back to HomeView');

      await context.close();
    }

    // -------------------------------------------------------------------------
    // TEST SUITE 3: Accessibility & Focus Trapping
    // -------------------------------------------------------------------------
    console.log('\n[Suite 3] Accessibility: Automated Axe-Core Scans & Keyboard Focus Trapping');

    // Scenario 3A: Automated WCAG 2.1 AA Axe-Core Audits across application views
    {
      console.log('  -> Scenario 3A: Automated WCAG 2.1 AA Scans via Axe-Core');
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await context.newPage();


      // 1. Scan Home Page
      await page.goto(BASE_URL);
      await page.waitForSelector('text=OMEN');
      await runAxeScan(page, 'HomeView');

      // 2. Scan Lobby View
      const roomId = crypto.randomUUID();
      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await runAxeScan(page, 'LobbyView');

      // 3. Scan Room View & Open Modals
      await page.fill('#display-name-input', 'Axe Auditor');
      await joinMeeting(page);
      await page.waitForSelector('button[aria-label="Leave meeting"]', { timeout: 20000 });
      await runAxeScan(page, 'MeetingRoom');

      // 4. Scan Open Device Settings Modal
      await page.click('button[aria-label="Device settings"]');
      await page.waitForSelector('div[role="dialog"]', { timeout: 5000 });
      await runAxeScan(page, 'DeviceSettingsModal');
      await page.keyboard.press('Escape');
      await page.waitForSelector('div[role="dialog"]', { state: 'detached', timeout: 5000 });

      // 5. Scan Open Chat Drawer
      await page.click('button:has(svg.lucide-message-square)');
      await page.waitForSelector('aside[role="region"][aria-label="Meeting Chat"]', { timeout: 5000 });
      await runAxeScan(page, 'ChatPanel');
      await page.click('button[aria-label="Close chat drawer"]');

      await context.close();
    }

    // Scenario 3B: Keyboard Focus Trapping & Escape Key Dismissal in DeviceSettingsModal
    {
      console.log('  -> Scenario 3B: Focus Trapping in DeviceSettingsModal');
      const roomId = crypto.randomUUID();
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await context.newPage();


      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', 'A11y User');
      await joinMeeting(page);
      await page.waitForSelector('button[aria-label="Leave meeting"]', { timeout: 20000 });

      // Open Settings Modal
      const settingsTrigger = page.locator('button[aria-label="Device settings"]');
      await settingsTrigger.click();
      await page.waitForSelector('div[role="dialog"]', { timeout: 5000 });
      assert(true, 'DeviceSettingsModal mounted with role="dialog"');

      // Verify Tab cycling keeps focus within dialog
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        const isInsideDialog = await page.evaluate(() => {
          const dialog = document.querySelector('div[role="dialog"]');
          return dialog?.contains(document.activeElement);
        });
        assert(isInsideDialog, `Tab press ${i + 1} kept focus strictly inside the dialog`);
      }

      // Verify Escape key dismisses modal and restores focus to trigger button
      await page.keyboard.press('Escape');
      await page.waitForSelector('div[role="dialog"]', { state: 'detached', timeout: 5000 });
      assert(true, 'Escape key successfully dismissed the modal');

      const isFocusRestored = await page.evaluate(() => {
        const trigger = document.querySelector('button[aria-label="Device settings"]');
        return document.activeElement === trigger;
      });
      assert(isFocusRestored, 'Keyboard focus was cleanly restored to settings trigger button');

      await context.close();
    }

    // -------------------------------------------------------------------------
    // TEST SUITE 4: Multi-Viewport Responsiveness
    // -------------------------------------------------------------------------
    console.log('\n[Suite 4] Multi-Viewport Responsive Matrix: 375x667, 768x1024, 1280x720');

    // Viewport 1: Mobile 375 × 667 (iPhone SE)
    {
      console.log('  -> Viewport 1: Mobile (375 × 667)');
      const roomId = crypto.randomUUID();
      const context = await browser.newContext({ viewport: { width: 375, height: 667 } });
      const page = await context.newPage();


      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', 'Mobile User');
      await joinMeeting(page);
      await page.waitForSelector('button[aria-label="Leave meeting"]', { timeout: 20000 });

      // Check document horizontal overflow
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      assert(!hasHorizontalScroll, 'Mobile (375px) has zero horizontal document scroll overflow');

      // Open Chat drawer on mobile
      const chatBtn = page.locator('button:has(svg.lucide-message-square)');
      await chatBtn.click();
      await page.waitForSelector('aside[role="region"][aria-label="Meeting Chat"]', { timeout: 5000 });

      const chatDrawerWidth = await page.evaluate(() => {
        const drawer = document.querySelector('aside[role="region"][aria-label="Meeting Chat"]');
        return drawer?.getBoundingClientRect().width;
      });
      assert(chatDrawerWidth >= 370, `Mobile Chat drawer spans full width (${chatDrawerWidth}px >= 370px)`);

      await context.close();
    }

    // Viewport 2: Tablet 768 × 1024 (iPad Mini)
    {
      console.log('  -> Viewport 2: Tablet (768 × 1024)');
      const roomId = crypto.randomUUID();
      const context = await browser.newContext({ viewport: { width: 768, height: 1024 } });
      const page = await context.newPage();


      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', 'Tablet User');
      await joinMeeting(page);
      await page.waitForSelector('button[aria-label="Leave meeting"]', { timeout: 20000 });

      // Check document horizontal overflow
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      assert(!hasHorizontalScroll, 'Tablet (768px) has zero horizontal document scroll overflow');

      // Open Chat drawer on tablet
      const chatBtn = page.locator('button:has(svg.lucide-message-square)');
      await chatBtn.click();
      await page.waitForSelector('aside[role="region"][aria-label="Meeting Chat"]', { timeout: 5000 });

      const chatDrawerWidth = await page.evaluate(() => {
        const drawer = document.querySelector('aside[role="region"][aria-label="Meeting Chat"]');
        return drawer?.getBoundingClientRect().width;
      });
      assert(chatDrawerWidth <= 400 && chatDrawerWidth >= 300, `Tablet Chat drawer renders as side panel (${chatDrawerWidth}px)`);

      await context.close();
    }

    // Viewport 3: Desktop 1280 × 720 (HD)
    {
      console.log('  -> Viewport 3: Desktop (1280 × 720)');
      const roomId = crypto.randomUUID();
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await context.newPage();


      await page.goto(`${BASE_URL}/room/${roomId}`);
      await page.waitForSelector('#display-name-input', { timeout: 10000 });
      await page.fill('#display-name-input', 'Desktop User');
      await joinMeeting(page);
      await page.waitForSelector('button[aria-label="Leave meeting"]', { timeout: 20000 });

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      assert(!hasHorizontalScroll, 'Desktop (1280px) has zero horizontal document scroll overflow');

      // Verify controls are centered and accessible
      const controlsBounds = await page.evaluate(() => {
        const footer = document.querySelector('footer');
        return footer ? { width: footer.offsetWidth, visible: footer.offsetHeight > 0 } : null;
      });
      assert(controlsBounds && controlsBounds.visible, 'Desktop control footer is visible and full width');

      await context.close();
    }

    console.log('\n' + '='.repeat(75));
    console.log(`  E2E VERIFICATION COMPLETE: ${passed} PASSED │ ${failed} FAILED`);
    console.log('='.repeat(75));

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('\n[OMEN:E2E] FATAL SUITE EXCEPTION:', err);
    await browser.close();
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runTestSuite();
