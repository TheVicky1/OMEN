#!/usr/bin/env node
/**
 * OMEN — Real LiveKit Cloud Admission Coordinator Concurrency Verification
 * 
 * Executes focused live integration verification against:
 * - Real Node.js backend (http://localhost:3001/api/token)
 * - Production LiveKit Cloud SFU (wss://omen-wk3i0o71.livekit.cloud)
 * 
 * Steps:
 * 1. Verify admission at the 11-participant boundary.
 * 2. Submit concurrent admission requests through the real backend.
 * 3. Confirm exactly one admission is granted (12th seat) and excess requests receive HTTP 403 ROOM_AT_CAPACITY.
 * 4. Confirm existing participants remain connected without disruption.
 * 5. Verify that a participant departure allows a new participant to join.
 * 6. Record all empirical observations and timings.
 */

import { RoomServiceClient } from '../backend/node_modules/livekit-server-sdk/dist/index.js';
import { chromium } from 'playwright-core';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const lkScriptPath = path.resolve(__dirname, '../node_modules/livekit-client/dist/livekit-client.umd.js');

// Load environment from backend/.env if needed
const envPath = path.resolve(__dirname, '../backend/.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [k, ...v] = trimmed.split('=');
      const val = v.join('=').trim();
      if (!process.env[k.trim()]) {
        process.env[k.trim()] = val;
      }
    }
  }
}

const LIVEKIT_URL = process.env.LIVEKIT_URL || 'wss://omen-wk3i0o71.livekit.cloud';
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET;

if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
  console.error('[OMEN:Error] Missing LIVEKIT_API_KEY or LIVEKIT_API_SECRET in environment.');
  process.exit(1);
}

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BACKEND_URL = 'http://localhost:3001';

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

async function requestToken(meetingId, participantName, participantIdentity) {
  const payload = { meetingId, participantName };
  if (participantIdentity) {
    payload.participantIdentity = participantIdentity;
  }
  const res = await fetch(`${BACKEND_URL}/api/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  return { status: res.status, ok: res.ok, body: data };
}

async function runLiveAdmissionCoordinatorVerification() {
  console.log('='.repeat(75));
  console.log('  OMEN — LIVE ADMISSION COORDINATOR INTEGRATION VERIFICATION');
  console.log(`  Target Backend: ${BACKEND_URL}`);
  console.log(`  LiveKit SFU:    ${LIVEKIT_URL}`);
  console.log('='.repeat(75));

  const roomClient = new RoomServiceClient(LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
  const meetingId = crypto.randomUUID();
  console.log(`\nCreated live test meeting: ${meetingId}`);

  const browser = await chromium.launch(launchOptions);
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('http://localhost:5173/');
  await page.addScriptTag({ path: lkScriptPath });

  try {
    // -------------------------------------------------------------------------
    // STEP 1: Connect 11 participants to reach the boundary
    // -------------------------------------------------------------------------
    console.log('\n[Step 1] Connecting 11 participants over WebRTC to reach the admission boundary...');

    for (let i = 1; i <= 11; i++) {
      const name = `Member ${i}`;
      const tokenRes = await requestToken(meetingId, name);
      assert(tokenRes.status === 200, `Token request ${i}/11 granted (expiresIn: ${tokenRes.body.expiresIn}s)`);

      const connectResult = await page.evaluate(async ({ url, token, name }) => {
        window.__omenRooms = window.__omenRooms || [];
        const LK = window.LivekitClient;
        const room = new LK.Room();
        await room.connect(url, token);
        window.__omenRooms.push({ name, room });
        return { connected: room.state === 'connected', sid: room.sid };
      }, { url: LIVEKIT_URL, token: tokenRes.body.token, name });

      assert(connectResult.connected, `Participant ${i} (${name}) connected to LiveKit Cloud`);
    }

    // Verify LiveKit Cloud SFU ground truth reports 11 active participants
    const sfuParticipantsBefore = await roomClient.listParticipants(meetingId);
    assert(sfuParticipantsBefore.length === 11, `LiveKit Cloud SFU listParticipants confirmed exactly 11 active participants`);

    // -------------------------------------------------------------------------
    // STEP 2 & 3: Submit 5 concurrent admission requests at the 11-participant boundary
    // -------------------------------------------------------------------------
    console.log('\n[Step 2 & 3] Dispatching 5 simultaneous admission requests via Promise.all() at count 11...');

    const burstRequests = Array.from({ length: 5 }, (_, i) =>
      requestToken(meetingId, `Burst Candidate ${i + 1}`)
    );

    const burstResults = await Promise.all(burstRequests);

    const admissions = burstResults.filter((r) => r.status === 200);
    const rejections = burstResults.filter((r) => r.status === 403);

    console.log(`  -> Observed Admissions: ${admissions.length}`);
    console.log(`  -> Observed Rejections: ${rejections.length}`);

    assert(admissions.length === 1, `Exactly ONE admission was granted at the 11-participant boundary (12th seat)`);
    assert(rejections.length === 4, `Exactly FOUR excess concurrent requests were rejected with HTTP 403`);

    for (const rej of rejections) {
      assert(rej.body.error?.code === 'ROOM_AT_CAPACITY', `Rejection returned structured code ROOM_AT_CAPACITY`);
    }

    // -------------------------------------------------------------------------
    // STEP 4: Connect the 12th admitted participant & confirm zero disruption
    // -------------------------------------------------------------------------
    console.log('\n[Step 4] Connecting 12th participant & verifying zero disruption to existing participants...');

    const token12 = admissions[0].body.token;
    const connect12Result = await page.evaluate(async ({ url, token }) => {
      window.__omenRooms = window.__omenRooms || [];
      const LK = window.LivekitClient;
      const room = new LK.Room();
      await room.connect(url, token);
      window.__omenRooms.push({ name: 'Member 12 (Admitted Burst)', room });
      return { connected: room.state === 'connected', sid: room.sid };
    }, { url: LIVEKIT_URL, token: token12 });

    assert(connect12Result.connected, `Admitted 12th participant successfully connected over WebRTC to LiveKit Cloud`);

    // Verify LiveKit Cloud SFU ground truth reports 12 active participants
    const sfuParticipantsFull = await roomClient.listParticipants(meetingId);
    assert(sfuParticipantsFull.length === 12, `LiveKit Cloud SFU confirmed exactly 12 active participants (maximum capacity)`);

    // Confirm all existing participants remain connected and healthy
    const allConnected = await page.evaluate(() => {
      const rooms = window.__omenRooms || [];
      return rooms.every((r) => r.room && r.room.state === 'connected');
    });
    assert(allConnected, `All 12 participants remain actively connected with zero disruption or disconnections`);

    // Verify 13th participant is rejected when room is full
    const fullCheckRes = await requestToken(meetingId, 'Candidate 13 (Blocked)');
    assert(fullCheckRes.status === 403 && fullCheckRes.body.error?.code === 'ROOM_AT_CAPACITY', `Subsequent 13th request strictly rejected with HTTP 403 ROOM_AT_CAPACITY`);

    // -------------------------------------------------------------------------
    // STEP 5: Participant departure allows a new participant to join
    // -------------------------------------------------------------------------
    console.log('\n[Step 5] Disconnecting 1 participant & verifying capacity release...');

    await page.evaluate(async () => {
      const rooms = window.__omenRooms;
      if (rooms && rooms.length > 0) {
        const leaving = rooms.pop();
        await leaving.room.disconnect();
      }
    });

    // Allow LiveKit SFU signaling to process the departure
    await new Promise((r) => setTimeout(r, 2000));

    const sfuParticipantsAfterLeave = await roomClient.listParticipants(meetingId);
    assert(sfuParticipantsAfterLeave.length === 11, `LiveKit Cloud SFU accurately decremented participant count to 11`);

    // Now request token for a new replacement participant
    console.log('  -> Requesting token for replacement participant...');
    const replacementTokenRes = await requestToken(meetingId, 'Replacement Participant');
    assert(replacementTokenRes.status === 200, `Replacement participant successfully admitted with HTTP 200 following departure`);

    const connectReplacement = await page.evaluate(async ({ url, token }) => {
      const LK = window.LivekitClient;
      const room = new LK.Room();
      await room.connect(url, token);
      window.__omenRooms.push({ name: 'Replacement Participant', room });
      return { connected: room.state === 'connected', sid: room.sid };
    }, { url: LIVEKIT_URL, token: replacementTokenRes.body.token });

    assert(connectReplacement.connected, `Replacement participant connected cleanly over WebRTC to LiveKit Cloud`);

    const sfuParticipantsFinal = await roomClient.listParticipants(meetingId);
    assert(sfuParticipantsFinal.length === 12, `LiveKit Cloud SFU confirmed exactly 12 active participants after replacement join`);

    console.log('\n' + '='.repeat(75));
    console.log(`  LIVE ADMISSION COORDINATOR VERIFICATION COMPLETE: ${passed} PASSED │ ${failed} FAILED`);
    console.log('='.repeat(75));
  } finally {
    // Teardown: Disconnect all browser connections and delete room on LiveKit Cloud
    console.log('\n[Teardown] Disconnecting all live clients and deleting room on LiveKit Cloud...');
    try {
      await page.evaluate(async () => {
        if (window.__omenRooms) {
          for (const item of window.__omenRooms) {
            try {
              await item.room.disconnect();
            } catch {}
          }
        }
      });
    } catch {}

    try {
      await roomClient.deleteRoom(meetingId);
      console.log(`  -> Deleted live test room ${meetingId} on LiveKit Cloud.`);
    } catch (e) {
      console.warn(`  -> Note on deleting room ${meetingId}:`, e.message);
    }

    await browser.close();
  }
}

runLiveAdmissionCoordinatorVerification().catch((err) => {
  console.error('\n[OMEN:Verification] Fatal error:', err);
  process.exit(1);
});

