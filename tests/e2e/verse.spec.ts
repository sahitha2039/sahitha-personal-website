import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { CHAPTERS, FINALE, HEROES } from '../../src/data/story';

const live = (p: Page) => p.locator('.layer.in');
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const list: string[] = [];
  errors.set(page, list);
  page.on('pageerror', (e) => list.push(e.message));
  // A missing file falls back to the page itself, so check what images really contain.
  page.on('response', (r) => { if (r.status() !== 304 && /\.(webp|png|jpg)$/.test(r.url()) && !(r.headers()['content-type'] ?? '').startsWith('image')) list.push(`broken image ${r.url()}`); });
  page.on('request', (r) => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) list.push(`outside request ${r.url()}`); });
});
test.afterEach(({ page }) => { expect(errors.get(page)).toEqual([]); });

async function begin(p: Page, hero = 'knight') {
  await p.goto('/');
  await p.getByRole('button', { name: 'Drag to continue' }).click();
  await p.locator(`input[value=${hero}]`).check();
  await p.getByRole('button', { name: 'Let’s go!' }).click();
  await p.getByRole('button', { name: 'Skip' }).click({ timeout: 700 }).catch(() => undefined);
  await expect(live(p).locator('[data-target]')).toBeVisible();
}
const main = (p: Page) => live(p).locator('.arrow-btn:not(.back)');
const tally = (p: Page) => p.locator('.tally b');
/** Uses the panel buttons. */
async function chapter(p: Page, i: number, quiz?: string) {
  await live(p).getByRole('button', { name: `Go to ${CHAPTERS[i].name}` }).or(live(p).locator('.place-link')).first().click();
  for (const b of CHAPTERS[i].beats) { await main(p).click(); await expect(live(p).locator('.prop-name')).toHaveText(b.prop); }
  if (quiz) await live(p).getByRole('button', { name: quiz, exact: true }).click();
}
const collect = (p: Page) => live(p).getByRole('button', { name: 'Collect badge' }).click();
async function toEnd(p: Page, quiz?: string) {
  if (await main(p).count()) await main(p).click();
  for (let i = 0; i < 8; i++) { await chapter(p, i, i === 7 ? quiz : undefined); await collect(p); await expect(tally(p)).toHaveText(`${i + 1}/8`); }
}
async function restore(p: Page) {
  await live(p).locator('[data-target]').click();
  await p.getByRole('button', { name: 'Skip' }).click();
  await expect(live(p).getByText(FINALE.line)).toBeVisible();
}

test('welcome: exact title, short drag springs back, long drag continues', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome to the Sahitha Verse!');
  await expect(page.getByRole('button', { name: 'Quick Travel' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Résumé' })).toBeVisible();
  const rail = page.getByRole('button', { name: 'Drag to continue' });
  await page.waitForTimeout(1500);
  const b = (await rail.boundingBox())!;
  const drag = async (f: number) => { await page.mouse.move(b.x + 30, b.y + 30); await page.mouse.down(); await page.mouse.move(b.x + 30 + (b.width - b.height) * f, b.y + 32, { steps: 8 }); await page.mouse.up(); };
  await drag(0.45);
  await page.waitForTimeout(600);
  await expect(rail).toBeVisible();
  expect(await page.locator('.drag-thumb').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e)).toBeLessThan(1);
  await drag(0.72);
  await expect(page.getByRole('heading', { name: 'Choose your adventurer' })).toBeVisible();
});

for (const hero of HEROES) test(`character: ${hero.label} walks the path`, async ({ page }) => {
  await begin(page, hero.id);
  await live(page).locator('[data-target]').click();
  const v = live(page).getByTestId('visitor');
  await expect(v.locator('.sprite')).toHaveAttribute('style', new RegExp(`chars/${hero.id}`));
  await page.waitForTimeout(700);
  const x0 = await v.evaluate((e) => parseFloat(e.style.left));
  await live(page).locator('[data-target]').click();
  await expect(live(page).locator('.line')).toContainText('Meet Sahitha!'); // line opens at once
  await page.waitForTimeout(900);
  expect(await v.evaluate((e) => parseFloat(e.style.left))).toBeCloseTo(CHAPTERS[0].beats[0].stand[0], 1);
  expect(x0).toBeCloseTo(CHAPTERS[0].start[0], 1);
});

for (const [name, size] of Object.entries({ desktop: [1440, 900], tablet: [768, 1024] }))
  test(`full adventure by clicking the glowing art, ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: size[0], height: size[1] });
    await begin(page);
    const seen = new Set<string>();
    for (const [i, c] of CHAPTERS.entries()) {
      await live(page).locator('[data-target]').click();
      for (const b of c.beats) { await page.waitForTimeout(560); await live(page).locator('.beacon').or(live(page).locator('[data-target]')).last().click(); await expect(live(page).locator('.line')).toContainText(b.line); }
      await live(page).getByRole('button', { name: 'Collect badge' }).dblclick(); // rapid taps
      await expect(tally(page)).toHaveText(`${i + 1}/8`);
      await expect(live(page).locator('[data-target]')).toHaveAttribute('aria-label', i < 7 ? CHAPTERS[i + 1].name : /Fountain/); // still on the map
      seen.add(await live(page).locator('.earned .badge').getAttribute('alt') ?? '');
    }
    expect(seen.size).toBe(8);
    await expect(live(page).locator('.gray')).toHaveCount(1);
    await live(page).locator('[data-target]').click();
    await expect(live(page).locator('.gold')).toBeVisible({ timeout: 6000 });
    await expect(live(page).locator('.gray')).toHaveCount(0);
    await expect(live(page).getByText(FINALE.line)).toBeVisible({ timeout: 8000 });
    await expect(live(page).locator('.mega')).toBeVisible();
  });

test.describe('phone', () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true });
  test('full adventure by touch, with every target on screen', async ({ page }) => {
    await begin(page, 'elf');
    for (const [i, c] of CHAPTERS.entries()) {
      await page.waitForTimeout(550);
      await live(page).locator('[data-target]').tap();
      for (const b of c.beats) { await main(page).tap(); await expect(live(page).locator('.line')).toContainText(b.line); }
      await live(page).getByRole('button', { name: 'Collect badge' }).tap();
      await expect(tally(page)).toHaveText(`${i + 1}/8`);
    }
    await page.waitForTimeout(550);
    await restore(page);
    await live(page).getByRole('button', { name: 'Explore the island' }).tap();
    await live(page).getByRole('button', { name: 'Fit Map' }).tap();
    await page.waitForTimeout(600);
    const pic = (await live(page).getByTestId('picture').boundingBox())!;
    expect(pic.width).toBeLessThanOrEqual(361);
    await live(page).getByRole('button', { name: 'Visit Grand Guild' }).tap();
    await expect(page.getByRole('heading', { level: 1, name: 'Grand Guild' })).toBeVisible();
  });
  test('panning looks around without triggering the target', async ({ page }) => {
    await begin(page);
    await page.waitForTimeout(500);
    const pic = live(page).getByTestId('picture');
    const a = (await pic.boundingBox())!.x;
    await page.mouse.move(180, 300); await page.mouse.down(); await page.mouse.move(80, 300, { steps: 6 }); await page.mouse.up();
    await page.waitForTimeout(650);
    expect((await pic.boundingBox())!.x).toBeLessThan(a - 60);
    await expect(live(page).locator('.island')).toHaveCount(1);
  });
});

for (const [choice, line] of [['Gundamma Katha', 'You get her.'], ['Jab We Met', 'defend that pick forever'], ['Tell me', 'defend that pick forever'], ['', 'crystal gremlin']])
  test(`quiz: ${choice || 'skipped'} still earns Curiosity`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await begin(page);
    await main(page).click();
    for (let i = 0; i < 7; i++) { await chapter(page, i); await collect(page); }
    await chapter(page, 7, choice || undefined);
    await expect(live(page).locator('.line')).toContainText(line);
    if (choice) await expect(live(page).locator('.choices')).toHaveCount(0);
    await collect(page);
    await expect(live(page).getByText('Curiosity badge earned!')).toBeVisible();
  });

test('Quick Travel mid-quest: no badges, position kept, Back and Escape work', async ({ page }) => {
  await begin(page);
  await live(page).locator('[data-target]').click();
  await main(page).click(); await main(page).click();
  await page.getByRole('button', { name: 'Quick Travel' }).click();
  const book = page.getByRole('dialog', { name: 'Quick Travel' });
  for (const c of CHAPTERS) {
    await book.getByRole('button', { name: c.subject }).click();
    for (const b of c.beats) await expect(book).toContainText(b.line);
    await book.getByRole('button', { name: 'Back to the book' }).click();
    await expect(page.locator(`#entry-${c.id}`)).toBeFocused();
  }
  await book.getByRole('button', { name: 'Contact' }).click();
  await expect(book.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/sahithac/');
  await expect(book.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/sahitha2039');
  await page.goBack(); await expect(book.getByRole('button', { name: 'Projects' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(book).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Quick Travel' })).toBeFocused();
  await expect(live(page).locator('.prop-name')).toHaveText('Well');
  await expect(tally(page)).toHaveText('0/8');
});

test('Map keeps the current target, Back reviews without farming, refresh starts fresh', async ({ page }) => {
  await begin(page);
  await live(page).locator('[data-target]').click();
  await main(page).click(); await main(page).click();
  await live(page).getByRole('button', { name: 'Back to the previous line' }).click();
  await expect(live(page).locator('.prop-name')).toHaveText('Mirror');
  await live(page).getByRole('button', { name: 'Map' }).click();
  await expect(live(page).locator('[data-target]')).toHaveAttribute('aria-label', 'Moonstone Village');
  await live(page).locator('.place-link').click();
  await expect(live(page).locator('.prop-name')).toHaveText('Mirror');
  await expect(tally(page)).toHaveText('0/8');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome to the Sahitha Verse!');
});

test('after the finale: night switch, satchel, note, certificate and replay', async ({ page }) => {
  await begin(page, 'fairy');
  await toEnd(page);
  await expect(live(page).getByTestId('light')).toHaveCount(8);
  await restore(page);
  const night = live(page).locator('.scene-img').nth(1);
  await expect(night).toHaveCSS('opacity', '1', { timeout: 4000 });
  await live(page).getByRole('button', { name: 'Switch to day' }).click();
  await expect(night).toHaveCSS('opacity', '0', { timeout: 4000 });
  await expect(live(page).locator('.gold')).toBeVisible();
  await live(page).getByRole('button', { name: 'Switch to night' }).click();
  await page.getByRole('button', { name: 'Satchel', exact: true }).click();
  await expect(page.getByTestId('badge-earned')).toHaveCount(8);
  await page.keyboard.press('Escape');
  await live(page).getByRole('button', { name: 'Read the note' }).click();
  await expect(page.getByRole('dialog')).toContainText('You made it all the way through my little universe!');
  await page.keyboard.press('Escape');
  await live(page).getByRole('button', { name: 'Get my certificate' }).click();
  const field = page.getByLabel('Name on the certificate (optional)');
  for (const name of ['', 'W'.repeat(60), 'సాహిత 👩‍👩‍👧‍👦 Åsa']) {
    await field.fill(name);
    if (name.startsWith('W')) await expect(field).toHaveValue('W'.repeat(32));
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF' }).click()]);
    const pdf = readFileSync(await dl.path());
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-'); expect(pdf.length).toBeGreaterThan(100_000);
  }
  await page.keyboard.press('Escape');
  await live(page).getByRole('button', { name: 'Explore the island' }).click();
  await live(page).getByRole('button', { name: 'Play again' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Play again', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Choose your adventurer' })).toBeVisible();
  await page.getByRole('button', { name: 'Let’s go!' }).click();
  await expect(tally(page)).toHaveText('0/8');
  await expect(live(page).locator('.gray')).toHaveCount(1);
});

test('keyboard only: start, pick a hero, finish a chapter', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Drag to continue' }).focus();
  await page.keyboard.press('Space');
  await page.locator('input[value=knight]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('input[value=elf]')).toBeChecked();
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  await expect(live(page).locator('.dialogue')).toBeFocused({ timeout: 4000 });
  await page.keyboard.press('Tab'); await expect(main(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await live(page).locator('.place-link').focus(); await page.keyboard.press('Enter');
  await expect(live(page).locator('.dialogue')).toBeFocused();
  await main(page).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Enter');
  await live(page).getByRole('button', { name: 'Collect badge' }).focus(); await page.keyboard.press('Enter');
  await expect(tally(page)).toHaveText('1/8');
  await expect(page.locator('[aria-live=polite]').last()).toContainText('It worked!');
});

test('reduced motion: nothing animates and the finale is immediate', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await begin(page);
  await toEnd(page);
  await live(page).locator('[data-target]').click();
  await expect(live(page).getByText(FINALE.line)).toBeVisible({ timeout: 1000 });
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('missing images: the whole story still works', async ({ page }) => {
  await page.route('**/art/**', (r) => r.abort());
  await begin(page);
  await toEnd(page);
  await restore(page);
  await live(page).getByRole('button', { name: 'Get my certificate' }).click();
  await expect(page.getByRole('link', { name: 'Download certificate' })).toHaveAttribute('href', /Guardian\.pdf$/);
});

test('résumé, paper and certificate files open; résumé offers a download', async ({ page, request }) => {
  await page.goto('/#/quick');
  for (const f of ['Sahitha-Chunduru', 'tennis', 'Guardian']) {
    const r = await request.get(`/files/${f}.pdf`);
    expect(r.headers()['content-type']).toContain('pdf');
    expect((await r.body()).equals(readFileSync(`Extras/${f}.pdf`))).toBe(true);
  }
  await expect(page.getByRole('dialog').getByRole('link', { name: 'Download' })).toHaveAttribute('download', 'Sahitha-Chunduru.pdf');
  await page.getByRole('link', { name: 'Read everything as plain text' }).click();
  for (const c of CHAPTERS) for (const b of c.beats) await expect(page.locator('main')).toContainText(b.line);
});

test('loads only the scenes it needs', async ({ page }) => {
  const got: string[] = [];
  page.on('request', (r) => { const m = r.url().match(/scenes\/(\d+)\.webp/); if (m && !got.includes(m[1])) got.push(m[1]); });
  await begin(page);
  await page.waitForTimeout(300);
  expect(got).toEqual(['26', '32']);
  await toEnd(page);
  expect(got).toEqual(['26', '32', '33', '31', '30', '29', '28', '25', '27', '24']);
});

for (const [w, h] of [[360, 800], [768, 1024], [1440, 900]])
  test(`targets are 44px and 200% text still fits, ${w}×${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    await page.getByRole('button', { name: 'Drag to continue' }).click();
    await expect(page.getByRole('button', { name: 'Let’s go!' })).toBeInViewport({ ratio: 1 });
    await begin(page);
    const small = () => page.evaluate(() => [...document.querySelectorAll('.layer.in button, .hud a, .hud button')].map((e) => [e.textContent || e.getAttribute('aria-label'), e.getBoundingClientRect()] as const).filter(([, r]) => r.width < 44 || r.height < 44).map(([t, r]) => `${t} ${r.width.toFixed()}×${r.height.toFixed()}`));
    await live(page).locator('.place-link').count();
    expect(await small()).toEqual([]);
    await live(page).locator('[data-target]').click();
    await main(page).click();
    await page.waitForTimeout(700);
    expect(await small()).toEqual([]);
    await page.addStyleTag({ content: 'html{font-size:200% !important}' });
    await page.waitForTimeout(700);
    await main(page).scrollIntoViewIfNeeded();
    const r = (await main(page).boundingBox())!;
    expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(w); expect(r.y + r.height).toBeLessThanOrEqual(h);
    await page.screenshot({ path: `test-results/zoom-${w}.jpg`, type: 'jpeg' });
    await main(page).click();
    await expect(live(page).locator('.prop-name')).toHaveText('Well');
  });
