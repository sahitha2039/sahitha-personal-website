// Turns the original artwork into small web files in public/. Originals are only read.
// Run with `npm run assets` after changing any artwork.
import sharp from 'sharp';
import { mkdir, rm, copyFile } from 'node:fs/promises';
import path from 'node:path';

const OUT = 'public/art';
await rm(OUT, { recursive: true, force: true });
await mkdir('public/files', { recursive: true });

const jobs = [];
const run = (p) => jobs.push(p);
const save = async (img, name, quality = 84) => {
  const file = path.join(OUT, name);
  await mkdir(path.dirname(file), { recursive: true });
  await img.webp({ quality, alphaQuality: 90, effort: 3 }).toFile(file);
};

/** Raw RGBA with the faint matte noise around cut-outs removed. */
async function raw(src, region) {
  let img = sharp(src).ensureAlpha();
  if (region) img = img.extract(region);
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) if (data[i] < 18) data[i] = 0;
  return { data, w: info.width, h: info.height };
}
const toSharp = (r) => sharp(r.data, { raw: { width: r.w, height: r.h, channels: 4 } });

function bounds(r, minAlpha = 40, minRun = 3, y0 = 0, y1 = r.h) {
  const cols = new Uint32Array(r.w), rows = new Uint32Array(r.h);
  for (let y = y0; y < y1; y++) for (let x = 0; x < r.w; x++)
    if (r.data[(y * r.w + x) * 4 + 3] > minAlpha) { cols[x]++; rows[y]++; }
  const first = (a) => a.findIndex((v) => v >= minRun);
  const last = (a) => a.length - 1 - [...a].reverse().findIndex((v) => v >= minRun);
  return { left: first(cols), right: last(cols), top: first(rows), bottom: last(rows) };
}
async function trimmed(src, region) {
  const r = await raw(src, region);
  const b = bounds(r, 18, 1);
  return toSharp(r).extract({ left: b.left, top: b.top, width: b.right - b.left + 1, height: b.bottom - b.top + 1 }).png().toBuffer();
}

/* ---------- Scenes ---------- */
for (const id of [24, 25, 26, 27, 28, 29, 30, 31, 32, 33]) {
  run(save(sharp(`Scenes/${id}.png`), `scenes/${id}.webp`, 84));
  run(save(sharp(`Scenes/${id}.png`).resize({ width: 836 }).blur(1.4), `scenes/${id}-edge.webp`, 58));
}
run(save(sharp('Extras/letter.png'), 'letter.webp', 84));
run(sharp('Extras/certificate.png').jpeg({ quality: 88 }).toBuffer().then(async (b) => {
  await mkdir(OUT, { recursive: true });
  await sharp(b).toFile(`${OUT}/certificate.jpg`);
}));

/* ---------- Character strips ----------
   Every idle.png (plus vendor.png and portraits/friendly.png) was exported at the wrong
   offset and shows parts of four neighbouring poses. The right pose is the first cell of
   the matching sheet, so those frames come from the sheet. Each strip aligns feet on one
   baseline and keeps the head still so the walk cycle does not jitter. */
const CELL = 443, OUTCELL = 300, BASE = 432;
async function strip(name, frames, sheetFirst = true) {
  const parts = [];
  for (const [i, f] of frames.entries()) {
    const r = sheetFirst && i === 0
      ? await raw(`Characters/sheets/${name}.png`, { left: 0, top: 0, width: CELL, height: CELL })
      : await raw(`Characters/${name}/${f}.png`);
    const b = bounds(r);
    // Head centre: average column of opaque pixels in the top 40% of the figure.
    let sum = 0, n = 0;
    for (let y = b.top; y < b.top + (b.bottom - b.top) * 0.4; y++) for (let x = 0; x < r.w; x++)
      if (r.data[(y * r.w + x) * 4 + 3] > 40) { sum += x; n++; }
    parts.push({ r, b, head: sum / n });
  }
  const layers = [];
  for (const [i, p] of parts.entries()) {
    const walk = i < 4;
    const dx = Math.round(walk ? parts[0].head - p.head : (CELL - (p.b.left + p.b.right)) / 2);
    const cx = Math.round((CELL - (parts[0].b.left + parts[0].b.right)) / 2);
    const x = p.b.left + dx + (walk ? cx : 0);
    const w = p.b.right - p.b.left + 1, h = p.b.bottom - p.b.top + 1;
    const cut = await toSharp(p.r).extract({ left: p.b.left, top: p.b.top, width: w, height: h }).png().toBuffer();
    layers.push({ input: cut, left: i * CELL + Math.min(CELL - w, Math.max(0, x)), top: BASE - h });
  }
  const sheet = await sharp({ create: { width: CELL * frames.length, height: CELL, channels: 4, background: '#0000' } })
    .composite(layers).png().toBuffer();
  await save(sharp(sheet).resize({ height: OUTCELL }), `chars/${name}.webp`, 86);
}
const walk = ['idle', 'stride-a', 'passing', 'stride-b'];
run(strip('artemis', [...walk, 'wave', 'cheer']));
run(strip('knight', [...walk, 'victory']));
run(strip('elf', [...walk, 'victory']));
run(strip('fairy', [...walk, 'victory']));
run(strip('dragonling', [...walk, 'fly-b']));
run(strip('gremlin', [...walk, 'crouch', 'dizzy']));
run(strip('deer', [...walk, 'graze', 'alert']));

const villager = { vendor: 0, guest: 1, student: 2, teacher: 3 };
for (const [name, col] of Object.entries(villager)) run((async () => {
  const layers = [];
  for (const row of [0, 1]) {
    const left = Math.round(col * 443.5);
    const r = await raw('Characters/sheets/villagers.png', { left, top: Math.round(row * 443.5), width: CELL, height: CELL });
    const b = bounds(r);
    const w = b.right - b.left + 1, h = b.bottom - b.top + 1;
    const cut = await toSharp(r).extract({ left: b.left, top: b.top, width: w, height: h }).png().toBuffer();
    layers.push({ input: cut, left: row * CELL + Math.round((CELL - w) / 2), top: BASE - h });
  }
  const sheet = await sharp({ create: { width: CELL * 2, height: CELL, channels: 4, background: '#0000' } }).composite(layers).png().toBuffer();
  await save(sharp(sheet).resize({ height: 260 }), `chars/${name}.webp`, 86);
})());

for (const p of ['annoyed', 'excited', 'laughing', 'proud', 'shocked', 'smug', 'suspicious', 'thinking', 'friendly']) run((async () => {
  const r = p === 'friendly'
    ? await raw('Characters/sheets/portraits.png', { left: 0, top: 0, width: 392, height: 396 })
    : await raw(`Characters/portraits/${p}.png`);
  const b = bounds(r);
  const w = b.right - b.left + 1, h = b.bottom - b.top + 1;
  const cut = await toSharp(r).extract({ left: b.left, top: b.top, width: w, height: h }).png().toBuffer();
  const S = 400;
  const sq = await sharp({ create: { width: S, height: S, channels: 4, background: '#0000' } })
    .composite([{ input: cut, left: Math.round((S - w) / 2), top: S - h }]).png().toBuffer();
  await save(sharp(sq).resize(300), `portraits/${p}.webp`, 86);
})());

/* ---------- Interface ---------- */
const trimTo = (src, name, width, q) => run(trimmed(src).then((b) => save(sharp(b).resize({ width, withoutEnlargement: true }), name, q)));
['01-identity', '02-perseverance', '03-ambition', '04-creativity', '05-discovery', '06-community', '07-joy', '08-curiosity']
  .forEach((b) => trimTo(`Interface/badges/${b}.png`, `badges/${b}.webp`, 300));
['blue', 'green', 'ivory', 'red', 'wood'].forEach((b) => trimTo(`Interface/buttons/${b}.png`, `ui/btn-${b}.webp`, 604));
['broken-heart', 'discovery-star', 'guide-arrow', 'next', 'portrait-ring', 'progress-empty', 'progress-full']
  .forEach((b) => trimTo(`Interface/hud/${b}.png`, `ui/${b}.webp`, b === 'portrait-ring' ? 320 : 160));
['close', 'compass', 'contact', 'mute', 'resume', 'satchel', 'sound'].forEach((b) => trimTo(`Interface/icons/${b}.png`, `ui/icon-${b}.webp`, 180));
trimTo('Interface/panels/counter.png', 'ui/counter.webp', 420);
trimTo('Interface/panels/region.png', 'ui/region.webp', 900);
['closed', 'open', 'mega-badge', 'restored-heart'].forEach((b) => trimTo(`Interface/rewards/${b}.png`, `rewards/${b}.webp`, 480));

/* Panels become a clean nine-slice frame plus separate crests, so ornaments never stretch. */
async function frame(src, name, corner, plainX, crests, height, scale) {
  const b = await trimmed(src);
  const { width: W, height: H } = await sharp(b).metadata();
  const mid = 40;
  const left = await sharp(b).extract({ left: 0, top: 0, width: corner, height: H }).png().toBuffer();
  const right = await sharp(b).extract({ left: W - corner, top: 0, width: corner, height: H }).png().toBuffer();
  const plain = await sharp(b).extract({ left: plainX, top: 0, width: mid, height: H }).png().toBuffer();
  const whole = await sharp({ create: { width: corner * 2 + mid, height: H, channels: 4, background: '#0000' } })
    .composite([{ input: left, left: 0, top: 0 }, { input: plain, left: corner, top: 0 }, { input: right, left: corner + mid, top: 0 }]).png().toBuffer();
  await save(sharp(whole).resize({ height: Math.round(H * scale) }), `ui/${name}-frame.webp`, 88);
  for (const [k, c] of Object.entries(crests)) {
    const cut = await sharp(b).extract({ left: c[0], top: c[1] < 0 ? H + c[1] : c[1], width: c[2], height: c[3] }).png().toBuffer();
    await save(sharp(cut).resize({ width: Math.round(c[2] * scale) }), `ui/${name}-${k}.webp`, 88);
  }
  console.log(name, 'trimmed', W, H);
}
run(frame('Interface/panels/dialogue.png', 'dialogue', 215, 250, { top: [425, 0, 350, 78], bottom: [425, -78, 350, 78] }, 0, 1));
run(frame('Interface/panels/discovery.png', 'discovery', 230, 240, { top: [300, 0, 940, 135], bottom: [540, -120, 470, 120] }, 0, 0.7));
run(save(sharp('Interface/panels/discovery.png').extract({ left: 200, top: 220, width: 1200, height: 520 }).flatten({ background: '#f6dcae' }).resize({ width: 800 }), 'ui/parchment.webp', 80));
run(save(sharp('Interface/panels/region.png').extract({ left: 300, top: 130, width: 560, height: 150 }).flatten({ background: '#3c2010' }), 'ui/wood.webp', 80));

/* ---------- Effects ---------- */
['butterfly', 'cloud1', 'cloud2', 'cloud3', 'confetti', 'firefly', 'flash', 'glints', 'halo', 'lotus', 'petal', 'rays', 'spark', 'spiral', 'trail']
  .forEach((e) => trimTo(`Effects/parts/${e}.png`, `fx/${e}.webp`, ['butterfly', 'firefly', 'petal', 'spark'].includes(e) ? 160 : 420));

/* Swallow strip: up, glide, down, glide with the beak tip on one point. */
run((async () => {
  const beaks = { up: [353, 219], glide: [374, 193], down: [328, 199] };
  const S = 440, BX = 420, BY = 230;
  const layers = [];
  for (const [i, f] of ['up', 'glide', 'down', 'glide'].entries()) {
    const r = await raw(`Effects/parts/${f}.png`);
    let bx = 0, by = beaks[f][1];
    for (let y = beaks[f][1] - 14; y <= beaks[f][1] + 14; y++) for (let x = beaks[f][0] - 30; x < Math.min(r.w, beaks[f][0] + 14); x++)
      if (r.data[(y * r.w + x) * 4 + 3] > 90 && x > bx) { bx = x; by = y; }
    const b = bounds(r, 18, 1);
    const w = b.right - b.left + 1, h = b.bottom - b.top + 1;
    const cut = await toSharp(r).extract({ left: b.left, top: b.top, width: w, height: h }).png().toBuffer();
    layers.push({ input: cut, left: i * S + BX - (bx - b.left), top: BY - (by - b.top) });
  }
  const sheet = await sharp({ create: { width: S * 4, height: S, channels: 4, background: '#0000' } }).composite(layers).png().toBuffer();
  await save(sharp(sheet).resize({ height: 160 }), 'fx/swallow.webp', 86);
})());

/* ---------- Quick Travel medallions, cut from the island ---------- */
const spots = { moonstone: [51, 43, 15], summit: [32.5, 15, 13], clockwork: [86, 32, 13], workshop: [80, 67, 13], observatory: [76, 11, 10.5], guild: [23, 70, 13], grove: [15, 38, 14], caverns: [52.5, 81, 11] };
for (const [k, [x, y, rad]] of Object.entries(spots)) run((async () => {
  const W = 1672, H = 941, d = Math.round(rad / 100 * W * 1.1);
  const left = Math.min(W - d, Math.max(0, Math.round(x / 100 * W - d / 2)));
  const top = Math.min(H - d, Math.max(0, Math.round(y / 100 * H - d / 2)));
  await save(sharp('Scenes/26.png').extract({ left, top, width: d, height: d }).resize(180), `places/${k}.webp`, 82);
})());

/* ---------- Files and icon ---------- */
for (const f of ['Sahitha-Chunduru.pdf', 'tennis.pdf', 'Guardian.pdf']) run(copyFile(`Extras/${f}`, `public/files/${f}`));
run(trimmed('Interface/rewards/mega-badge.png').then((b) => sharp(b).resize(128, 128, { fit: 'contain', background: '#0000' }).png().toFile('public/favicon.png')));

await Promise.all(jobs);
console.log('Artwork ready in', OUT);
