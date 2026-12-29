// Plays the whole adventure at each size and saves screenshots. Usage: node scripts/shots.mjs <outDir> [size]
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const out = process.argv[2] ?? 'docs/screenshots';
const only = process.argv[3];
const url = process.env.URL ?? 'http://127.0.0.1:4173/';
await mkdir(out, { recursive: true });
const sizes = { desktop: [1440, 900], tablet: [768, 1024], phone: [360, 800] };
const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all(Object.entries(sizes).filter(([k]) => !only || k === only).map(async ([name, [width, height]]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'desktop', isMobile: name !== 'desktop' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => console.log(name, 'PAGE ERROR', e.message));
  p.on('console', (m) => m.type() === 'error' && console.log(name, 'console', m.text()));
  const keep = process.env.ALL ? null : /^(01|02|04|05|06|1\d-1|31|33|35|36|37|38|39|40|41|42)/;
  const shot = async (n) => (!keep || keep.test(n)) && p.screenshot({ path: `${out}/${name}-${n}.jpg`, type: 'jpeg', quality: 78 });
  const wait = (ms) => p.waitForTimeout(ms);
  await p.goto(url); await wait(1500); await shot('01-welcome');
  await p.getByRole('button', { name: 'Drag to continue' }).click(); await wait(900); await shot('02-select');
  await p.locator('input[value=fairy]').check(); await p.getByRole('button', { name: 'Let’s go!' }).click();
  await wait(420); await shot('03-parting'); await wait(1400); await shot('04-map');
  for (let c = 0; c < 8; c++) {
    await p.locator('.layer.in .place-link').or(p.locator('.layer.in').getByRole('button', { name: 'Next' })).first().click(); if (c === 0) { await wait(200); await p.locator('.layer.in .place-link').click(); } await wait(700);
    if (c === 0) await shot('05-arrive');
    const beats = [3, 4, 3, 3, 3, 3, 4, 3][c];
    for (let b = 0; b < beats; b++) {
      await p.locator('.layer.in .arrow-btn:not(.back)').click(); await wait(860); await shot(`1${c}-${b}`);
    }
    if (c === 7) { await p.getByRole('button', { name: 'Gundamma Katha' }).click(); await wait(500); await shot('17-quiz'); }
    await p.getByRole('button', { name: 'Collect badge' }).click();
    if (c === 0) { await wait(700); await shot('06-award'); }
    await wait(c === 0 ? 1300 : 700); await shot(`2${c}-badge`);
  }
  await p.locator('[data-target]').click();
  await wait(700); await shot('30-gather'); await wait(1400); await shot('31-spiral'); await wait(700); await shot('32-flash'); await wait(1500); await shot('33-night');
  await wait(1900); await shot('34-chest'); await wait(2600); await shot('35-party');
  await p.getByRole('button', { name: 'Explore the island' }).click(); await wait(500); await shot('36-free');
  await p.getByRole('button', { name: 'Read the note' }).click(); await wait(700); await shot('37-note');
  await p.getByRole('dialog').getByRole('button', { name: 'Get my certificate' }).click(); await wait(900); await shot('38-cert');
  await p.keyboard.press('Escape'); await p.locator('.hud-me').click(); await wait(500); await shot('39-satchel'); await p.keyboard.press('Escape');
  await p.getByRole('button', { name: 'Quick Travel' }).click(); await wait(600); await shot('40-book');
  await p.getByRole('button', { name: /Projects/ }).click(); await wait(400); await shot('41-page');
  await p.goto(url + '#/quick/contact'); await wait(500); await shot('42-contact');
  console.log(name, 'done');
}));
await browser.close();
