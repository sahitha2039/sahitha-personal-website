import { useLayoutEffect, useRef } from 'react';
import { framePos, Sprite } from './bits';
import type { Chapter, HeroId, Point } from '../data/story';

const LAG = 80;
const FRAME_MS = 88;
const CYCLE = [1, 2, 3, 2];
const tall = (y: number) => 0.092 + Math.max(0, y - 25) * 0.00172; // nearer the viewer = larger
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function along(path: Point[], t: number): Point {
  const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], (p[1] - path[i][1]) * 0.56));
  let left = lens.reduce((a, b) => a + b, 0) * t;
  for (let i = 0; i < lens.length; i++) {
    if (left <= lens[i] || i === lens.length - 1) {
      const k = lens[i] ? Math.min(1, left / lens[i]) : 1;
      return [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k];
    }
    left -= lens[i];
  }
  return path[path.length - 1];
}

/** The visitor and Artemis. They follow the painted path; Artemis trails by 80ms. */
export function Walkers({ chapter, beat, hero, still }: { chapter: Chapter; beat: number; hero: HeroId; still: boolean }) {
  const els = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)];
  const now = useRef<{ pos: Point; buddy: Point; beat: number } | null>(null);

  useLayoutEffect(() => {
    const goal: Point = beat < 0 ? chapter.start : chapter.beats[beat].stand;
    const buddyGoal: Point = beat < 0 ? [-6, 1.2] : chapter.beats[beat].buddy ?? [-5.5, 1];
    const look = beat < 0 ? chapter.beats[0].at : chapter.beats[beat].at;

    const place = (i: number, p: Point, frame: number, flip: boolean) => {
      const el = els[i].current; if (!el) return;
      el.style.left = `${p[0]}%`; el.style.top = `${p[1]}%`;
      el.style.width = `${tall(p[1]) * 56.3 * (i ? 1.02 : hero === 'dragonling' ? 0.92 : 1)}%`;
      el.style.zIndex = String(Math.round(p[1] * 10));
      const s = el.firstElementChild as HTMLElement;
      s.style.backgroundPosition = framePos(i ? 'artemis' : hero, frame);
      s.style.transform = flip ? 'scaleX(-1)' : '';
      el.classList.toggle('resting', frame === 0);
    };
    const rest = () => {
      const b: Point = [goal[0] + buddyGoal[0], goal[1] + buddyGoal[1]];
      place(0, goal, 0, look[0] < goal[0]); place(1, b, 0, look[0] < b[0]);
    };

    const from = now.current;
    if (!from || still || document.hidden) { now.current = { pos: goal, buddy: buddyGoal, beat }; rest(); return; }

    const back = beat < from.beat;
    const via = back ? [...(chapter.beats[from.beat].via ?? [])].reverse() : beat < 0 ? [] : chapter.beats[beat].via ?? [];
    const path: Point[] = [from.pos, ...via, goal];
    const len = path.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - path[i][0], (p[1] - path[i][1]) * 0.56), 0);
    const ms = Math.min(700, Math.max(400, 300 + len * 9));
    const buddyFrom = from.buddy;
    now.current = { ...from, beat };
    const t0 = performance.now();
    let raf = 0;
    let face = [false, false];
    const last: Point[] = [from.pos, [from.pos[0] + buddyFrom[0], from.pos[1] + buddyFrom[1]]];
    const tick = (t: number) => {
      const e = t - t0;
      const k = ease(Math.min(1, Math.max(0, e / ms))), kb = ease(Math.min(1, Math.max(0, (e - LAG) / ms)));
      const p = along(path, k), q = along(path, kb);
      const off: Point = [buddyFrom[0] + (buddyGoal[0] - buddyFrom[0]) * kb, buddyFrom[1] + (buddyGoal[1] - buddyFrom[1]) * kb];
      const both: Point[] = [p, [q[0] + off[0], q[1] + off[1]]];
      const step = CYCLE[Math.floor(e / FRAME_MS) % 4];
      both.forEach((c, i) => {
        const dx = c[0] - last[i][0];
        if (Math.abs(dx) > 0.02) face[i] = dx < 0;
        last[i] = c;
        const done = i ? e >= ms + LAG : e >= ms;
        const target = i ? ([goal[0] + buddyGoal[0], goal[1] + buddyGoal[1]] as Point) : goal;
        place(i, c, done ? 0 : step, done ? look[0] < target[0] : face[i]);
      });
      now.current = { pos: p, buddy: off, beat };
      if (e < ms + LAG) raf = requestAnimationFrame(tick); else rest();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [chapter, beat, hero, still]);

  return (
    <div className="walkers" aria-hidden="true">
      <span ref={els[0]} className="walker" data-testid="visitor"><Sprite char={hero} /></span>
      <span ref={els[1]} className="walker" data-testid="artemis"><Sprite char="artemis" /></span>
    </div>
  );
}
