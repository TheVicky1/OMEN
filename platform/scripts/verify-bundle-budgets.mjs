#!/usr/bin/env node
/**
 * OMEN Production Bundle Budget Enforcement Script
 * Reads frontend dist/assets, calculates raw & gzip sizes,
 * and enforces strict performance budgets per Milestone 4 specifications.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_ASSETS_DIR = path.resolve(__dirname, '../frontend/dist/assets');

if (!fs.existsSync(DIST_ASSETS_DIR)) {
  console.error(`[OMEN:Budget] FATAL: Dist assets directory not found at: ${DIST_ASSETS_DIR}`);
  console.error(`[OMEN:Budget] Run 'npm run build --prefix platform/frontend' first.`);
  process.exit(1);
}

// Budget rules (sizes in Kilobytes, 1 kB = 1024 bytes)
const BUDGETS = [
  {
    name: 'vendor-livekit',
    match: /^vendor-livekit-.*\.js$/,
    maxRawKb: 650,
    maxGzipKb: 200,
    description: 'LiveKit WebRTC core + React components (kept co-located per Caution C)',
  },
  {
    name: 'vendor-react',
    match: /^vendor-react-.*\.js$/,
    maxRawKb: 250,
    maxGzipKb: 80,
    description: 'React, ReactDOM and Scheduler runtime',
  },
  {
    name: 'vendor-validation',
    match: /^vendor-validation-.*\.js$/,
    maxRawKb: 100,
    maxGzipKb: 30,
    description: 'Zod runtime schema validator',
  },
  {
    name: 'vendor-ui',
    match: /^vendor-ui-.*\.js$/,
    maxRawKb: 50,
    maxGzipKb: 15,
    description: 'Lucide SVG icon tree',
  },
  {
    name: 'app-entry',
    match: /^index-.*\.js$/,
    maxRawKb: 100,
    maxGzipKb: 25,
    description: 'Core application entrypoint & routing logic',
  },
  {
    name: 'lazy-device-settings',
    match: /^DeviceSettingsModal-.*\.js$/,
    maxRawKb: 25,
    maxGzipKb: 10,
    description: 'Code-split DeviceSettingsModal chunk',
  },
  {
    name: 'lazy-schedule-meeting',
    match: /^ScheduleMeetingModal-.*\.js$/,
    maxRawKb: 25,
    maxGzipKb: 10,
    description: 'Code-split ScheduleMeetingModal chunk',
  },
  {
    name: 'lazy-sound-bar',
    match: /^SoundBarPanel-.*\.js$/,
    maxRawKb: 30,
    maxGzipKb: 10,
    description: 'Code-split Horror SoundBarPanel chunk',
  },
  {
    name: 'lazy-horror-reactions',
    match: /^HorrorReactionOverlay-.*\.js$/,
    maxRawKb: 40,
    maxGzipKb: 15,
    description: 'Code-split HorrorReactionOverlay & 6 SVG animations',
  },
  {
    name: 'lazy-meeting-route',
    match: /^MeetingRoute-.*\.js$/,
    maxRawKb: 100,
    maxGzipKb: 25,
    description: 'Code-split MeetingRoute chunk (lobby & room router)',
  },
  {
    name: 'app-stylesheet',
    match: /^index-.*\.css$/,
    maxRawKb: 50,
    maxGzipKb: 10,
    description: 'Pruned Tailwind CSS stylesheet',
  },
];

console.log('='.repeat(75));
console.log('  OMEN — PRODUCTION ASSET PERFORMANCE BUDGET AUDIT');
console.log('='.repeat(75));

const files = fs.readdirSync(DIST_ASSETS_DIR);
let totalFailures = 0;
let totalRawBytes = 0;
let totalGzipBytes = 0;

const rows = [];

for (const file of files) {
  const filePath = path.join(DIST_ASSETS_DIR, file);
  const stats = fs.statSync(filePath);
  if (!stats.isFile()) continue;

  const content = fs.readFileSync(filePath);
  const rawKb = (content.length / 1024).toFixed(2);
  const gzipBytes = zlib.gzipSync(content).length;
  const gzipKb = (gzipBytes / 1024).toFixed(2);

  totalRawBytes += content.length;
  totalGzipBytes += gzipBytes;

  const budget = BUDGETS.find((b) => b.match.test(file));
  let status = 'PASS';
  let budgetNotes = 'Default (< 500 kB)';

  if (budget) {
    budgetNotes = budget.description;
    const rawPassed = parseFloat(rawKb) <= budget.maxRawKb;
    const gzipPassed = parseFloat(gzipKb) <= budget.maxGzipKb;

    if (!rawPassed || !gzipPassed) {
      status = 'FAIL';
      totalFailures++;
    }
  } else if (file.endsWith('.js') && parseFloat(rawKb) > 500) {
    status = 'FAIL';
    totalFailures++;
  }

  rows.push({
    file,
    rawKb: `${rawKb} kB`,
    gzipKb: `${gzipKb} kB`,
    status,
    budgetNotes,
  });
}

console.log(
  'File'.padEnd(38) +
    'Raw Size'.padEnd(12) +
    'Gzip Size'.padEnd(12) +
    'Status'.padEnd(8)
);
console.log('-'.repeat(75));

for (const row of rows) {
  const statusIcon = row.status === 'PASS' ? '✓' : '✖';
  console.log(
    row.file.padEnd(38) +
      row.rawKb.padEnd(12) +
      row.gzipKb.padEnd(12) +
      `${statusIcon} ${row.status}`
  );
}

console.log('-'.repeat(75));
const totalRawKb = (totalRawBytes / 1024).toFixed(2);
const totalGzipKb = (totalGzipBytes / 1024).toFixed(2);
console.log(
  `Total Asset Payload: ${totalRawKb} kB raw │ ${totalGzipKb} kB gzip across ${rows.length} files`
);
console.log('='.repeat(75));

if (totalFailures > 0) {
  console.error(`\n[OMEN:Budget] FAILED: ${totalFailures} asset(s) exceeded budget thresholds!`);
  process.exit(1);
} else {
  console.log('\n[OMEN:Budget] SUCCESS: All production assets strictly meet performance budgets.');
  process.exit(0);
}

