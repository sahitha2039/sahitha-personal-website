import { describe, expect, it } from 'vitest';
import { badgeCount, initialState, reduce, type Action, type GameState } from '../../src/game/state';
import { CHAPTERS, INTRO } from '../../src/data/story';
import { displayName, graphemes, jpegToPdf, limitName } from '../../src/lib/certificate';

const run = (s: GameState, ...a: Action[]) => a.reduce(reduce, s);
const start = run(initialState, { type: 'begin' }, { type: 'depart' }, { type: 'arrived' });
const finish = (s: GameState) => {
  const c = s.chapter;
  s = run(s, { type: 'enter', chapter: c });
  CHAPTERS[c].beats.forEach((_, i) => { s = run(s, { type: 'step', chapter: c, to: i }); });
  return run(s, { type: 'collect', chapter: c });
};

describe('guided play', () => {
  it('earns every badge exactly once, in order', () => {
    let s = start;
    for (let i = 0; i < 8; i++) { expect(badgeCount(s)).toBe(i); s = finish(s); expect(s.reward).toBe(i); }
    expect(badgeCount(s)).toBe(8);
    s = run(s, { type: 'activate' }, { type: 'activate' }, { type: 'restored' }, { type: 'restored' });
    expect(s).toMatchObject({ restored: true, night: true, finale: false });
    expect(badgeCount(s)).toBe(8);
  });
  it('ignores repeated taps on Collect badge', () => {
    const s = finish(start);
    expect(run(s, { type: 'collect', chapter: 0 }, { type: 'collect', chapter: 1 })).toEqual(s);
  });
  it('cannot collect early, skip lines or enter a later chapter', () => {
    const s = run(start, { type: 'enter', chapter: 0 });
    expect(run(s, { type: 'collect', chapter: 0 })).toEqual(s);
    expect(run(s, { type: 'step', chapter: 0, to: 2 })).toEqual(s);
    expect(run(start, { type: 'enter', chapter: 4 })).toEqual(start);
    expect(run(start, { type: 'activate' })).toEqual(start);
  });
  it('reviews a prior line without farming, and keeps the target when leaving by Map', () => {
    const s = run(start, { type: 'enter', chapter: 0 }, { type: 'step', chapter: 0, to: 0 }, { type: 'step', chapter: 0, to: 1 }, { type: 'step', chapter: 0, to: 0 });
    expect(s.beat).toBe(0); expect(badgeCount(s)).toBe(0);
    expect(run(s, { type: 'map' }, { type: 'enter', chapter: 0 }).beat).toBe(0);
  });
  it('accepts one quiz answer and never needs it', () => {
    let s = start;
    for (let i = 0; i < 7; i++) s = finish(s);
    expect(badgeCount(finish(s))).toBe(8);
    s = run(s, { type: 'enter', chapter: 7 }, { type: 'step', chapter: 7, to: 0 }, { type: 'step', chapter: 7, to: 1 }, { type: 'step', chapter: 7, to: 2 }, { type: 'answer', choice: 'Dookudu' }, { type: 'answer', choice: 'Gundamma Katha' });
    expect(s.quiz).toBe('Dookudu');
  });
  it('revisits freely afterwards and replays cleanly', () => {
    let s = start;
    for (let i = 0; i < 8; i++) s = finish(s);
    s = run(s, { type: 'activate' }, { type: 'restored' }, { type: 'enter', chapter: 5 });
    expect(s).toMatchObject({ screen: 'scene', chapter: 5 }); expect(badgeCount(s)).toBe(8);
    expect(run(s, { type: 'replay' })).toEqual({ ...initialState, screen: 'select' });
  });
});

describe('story data', () => {
  it('has the brief’s chapters, anchors on the art and one place button per invitation', () => {
    expect(CHAPTERS.map((c) => [c.scene, c.badge, c.beats.length])).toEqual([[32, 'Identity', 3], [33, 'Perseverance', 4], [31, 'Ambition', 3], [30, 'Creativity', 3], [29, 'Discovery', 3], [28, 'Community', 3], [25, 'Joy', 4], [27, 'Curiosity', 3]]);
    for (const c of CHAPTERS) for (const p of [c.start, c.map.at, ...c.beats.flatMap((b) => [b.at, b.stand, ...(b.via ?? [])])]) { expect(Math.min(...p)).toBeGreaterThanOrEqual(0); expect(Math.max(...p)).toBeLessThanOrEqual(100); }
    CHAPTERS.forEach((c, i) => expect(c.invite).toContain(`{${CHAPTERS[(i + 1) % 8].name}}`));
    expect(INTRO.second).toContain('{Moonstone Village}');
  });
});

describe('certificate', () => {
  it('limits by visible characters and falls back when blank', () => {
    const family = '👩‍👩‍👧‍👦';
    expect(graphemes(limitName(family.repeat(40)))).toHaveLength(32);
    expect(limitName('a'.repeat(50))).toHaveLength(32);
    expect(displayName('   ')).toBe('Fellow Adventurer');
  });
  it('writes a PDF whose cross-reference points at its objects', () => {
    const pdf = jpegToPdf(new Uint8Array([255, 216, 0, 200, 255, 217]), 1536, 1024);
    const t = Buffer.from(pdf).toString('latin1');
    const xref = Number(t.match(/startxref\n(\d+)/)![1]);
    expect(t.slice(xref, xref + 4)).toBe('xref');
    [...t.slice(xref).matchAll(/(\d{10}) 00000 n/g)].forEach((m, i) => expect(t.slice(Number(m[1])).startsWith(`${i + 1} 0 obj`)).toBe(true));
  });
});
