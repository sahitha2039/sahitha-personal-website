import { useEffect, useRef, useState, type Dispatch } from 'react';
import { HEROES } from '../data/story';
import type { Action, GameState } from '../game/state';
import { art, prefetch } from '../lib/art';
import { play } from '../lib/sound';
import { Art, Btn, Sprite, Swallow } from './bits';

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="clouds far">{[2, 3, 1, 2, 3, 1].map((c, i) => <Art key={i} src={`fx/cloud${c}.webp`} />)}</div>
      <Swallow className="s1" /><Swallow className="s2" />
      <div className="clouds near">{[1, 3, 2, 1, 3, 2].map((c, i) => <Art key={i} src={`fx/cloud${c}.webp`} />)}</div>
    </div>
  );
}

function DragOn({ onDone }: { onDone: () => void }) {
  const rail = useRef<HTMLButtonElement>(null);
  const start = useRef<number | null>(null);
  const dragged = useRef(false);
  const [x, setX] = useState(0);
  const span = () => rail.current!.clientWidth - rail.current!.clientHeight;
  const release = (finish: boolean) => {
    if (start.current === null) return;
    start.current = null;
    if (finish && x >= span() * 0.65) { setX(span()); onDone(); } else setX(0);
  };
  return (
    <button ref={rail} type="button" className={`drag-on ${start.current !== null ? 'held' : ''}`}
      onPointerDown={(e) => { start.current = e.clientX; dragged.current = false; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => {
        if (start.current === null) return;
        const dx = e.clientX - start.current;
        if (Math.abs(dx) > 6) dragged.current = true;
        if (dragged.current) setX(Math.min(span(), Math.max(0, dx)));
      }}
      onPointerUp={() => release(true)} onPointerCancel={() => { dragged.current = true; release(false); }}
      onClick={(e) => { if (e.detail !== 0 && dragged.current) { dragged.current = false; return; } onDone(); }}>
      <span className="drag-label">Drag to continue</span>
      <span className="drag-thumb" style={{ transform: `translateX(${x}px)` }}><i style={{ backgroundImage: `url(${art('ui/guide-arrow.webp')})` }} /></span>
    </button>
  );
}

export function Welcome({ act, still }: { act: Dispatch<Action>; still: boolean }) {
  const [ready, setReady] = useState(still);
  useEffect(() => { const t = setTimeout(() => setReady(true), still ? 0 : 700); return () => clearTimeout(t); }, [still]);
  return (
    <main className="screen welcome">
      <Sky />
      <h1 className="title">Welcome to the <span>Sahitha Verse!</span></h1>
      <div className="drag-spot">{ready && <DragOn onDone={() => { play('tap'); act({ type: 'begin' }); }} />}</div>
    </main>
  );
}

export function Select({ s, act }: { s: GameState; act: Dispatch<Action> }) {
  useEffect(() => prefetch('scenes/26.webp'), []);
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => h.current?.focus({ preventScroll: true }), []);
  return (
    <main className="screen select">
      <Sky />
      <form onSubmit={(e) => { e.preventDefault(); }}>
        <h1 ref={h} tabIndex={-1} className="title small-title">Choose your adventurer</h1>
        <div className="lineup">
          <fieldset className="heroes">
            <legend className="sr">Adventurer</legend>
            {HEROES.map((hero) => (
              <label key={hero.id} className="hero">
                <input type="radio" name="hero" value={hero.id} checked={s.hero === hero.id} onChange={() => { play('tap'); act({ type: 'hero', hero: hero.id }); }} />
                <span className="hero-art">
                  <i className="hero-halo" style={{ backgroundImage: `url(${art('fx/halo.webp')})` }} />
                  <Sprite char={hero.id} frame={s.hero === hero.id ? 4 : 0} />
                  <Art src="fx/cloud2.webp" className="puff" />
                </span>
                <span className="hero-name" style={{ borderImageSource: `url(${art(`ui/btn-${s.hero === hero.id ? 'green' : 'wood'}.webp`)})` }}><span>{hero.label}</span></span>
              </label>
            ))}
          </fieldset>
          <div className="greeter" aria-hidden="true"><Sprite char="artemis" frame={4} /><Art src="fx/cloud1.webp" className="puff" /></div>
        </div>
        <Btn className="go" onClick={() => { play('tap'); act({ type: 'depart' }); }}>Let’s go!</Btn>
      </form>
    </main>
  );
}
