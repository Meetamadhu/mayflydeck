import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('output');
const MP4_PATH = path.join(OUT_DIR, 'mayfly-deck.mp4');
const URL = process.env.DECK_URL || 'http://localhost:3001/';

fs.mkdirSync(OUT_DIR, { recursive: true });

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required'],
});

const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1,
  recordVideo: {
    dir: OUT_DIR,
    size: { width: 1920, height: 1080 },
  },
});

const page = await context.newPage();
await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(800);

const enableSound = page.getByRole('button', { name: /enable sound|click for sound/i });
if (await enableSound.count()) {
  await enableSound.first().click({ force: true }).catch(() => {});
}

const speedBtn = page.getByRole('button', { name: /\d\s*x/i }).first();
for (let i = 0; i < 4; i++) {
  const label = ((await speedBtn.textContent()) || '').replace(/\s+/g, '');
  if (label === '1x') break;
  await speedBtn.click();
  await page.waitForTimeout(150);
}

const restart = page.getByRole('button', { name: 'Restart video' });
if (await restart.count()) {
  await restart.click();
}

await page.waitForTimeout(25000);

const sections = ['designs-sketches', 'economics', 'roadmap'];
for (const id of sections) {
  await page.evaluate((sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, id);
  await page.waitForTimeout(4500);
}

await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
await page.waitForTimeout(1500);

const video = page.video();
await context.close();
await browser.close();

if (!video) {
  throw new Error('Playwright did not produce a video file.');
}

const webmPath = await video.path();
const convert = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-i',
    webmPath,
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-an',
    MP4_PATH,
  ],
  { stdio: 'inherit' }
);

if (convert.status !== 0) {
  throw new Error('ffmpeg failed to convert the recording to MP4.');
}

fs.copyFileSync(webmPath, path.join(OUT_DIR, 'mayfly-deck.webm'));
console.log(`Saved ${MP4_PATH}`);
