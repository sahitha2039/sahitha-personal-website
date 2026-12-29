import { useCallback, useEffect, useRef, useState, type CSSProperties, type Dispatch } from 'react';
import { CHAPTERS, FINALE, INTRO, ISLAND, NIGHT_DEER, type Point } from '../data/story';
import { badgeCount, type Action, type GameState } from '../game/state';
import { useSize } from '../lib/hooks';
import { prefetch } from '../lib/art';
import { play } from '../lib/sound';
import { Art, Btn, Plaque, Sprite, Swallow } from './bits';
import { Dialogue, Spoken } from './Dialogue';
import { Stage, Target } from './Stage';

type Phase = 'idle' | 'gather' | 'spiral' | 'flash' | 'night' | 'chest' | 'open';
const SCRIPT: [Phase, number][] = [['gather', 1100], ['spiral', 1300], ['flash', 650], ['night', 1900], ['chest', 1000], ['open', 0]];
const HEART: Point = ISLAND.heart;

interface Props { s: GameState; act: Dispatch<Action>; still: boolean; onNote: () => void; onCertificate: () => void; onReplay: () => void }

export function Island({ s, act, still, onNote, onCertificate, onReplay }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const { h } = useSize(panel);
  const [fit, setFit] = useState(false);
  const [zoomable, setZoomable] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [party, setParty] = useState(false); // chest and mega-badge overlay

  const free = s.restored;
  const home = s.chapter === CHAPTERS.length; // return to the fountain
  const goal = home ? CHAPTERS[0] : CHAPTERS[s.chapter];
  const lights = badgeCount(s);

  useEffect(() => { if (!s.arriving) panel.current?.focus({ preventScroll: true }); }, [s.arriving]);
  useEffect(() => {
    if (!s.arriving) return;
    const t = setTimeout(() => act({ type: 'arrived' }), still ? 0 : 950);
    return () => clearTimeout(t);
  }, [s.arriving, still, act]);
  // Fetch only what comes next.
  useEffect(() => { if (!free) prefetch(home ? `scenes/${ISLAND.night}.webp` : `scenes/${goal.scene}.webp`); }, [free, home, goal.scene]);

  const finish = useCallback(() => { setPhase('open'); setParty(true); act({ type: 'restored' }); }, [act]);
  useEffect(() => {
    if (!s.finale) return;
    if (still) { finish(); return; }
    const timers: number[] = [];
    let at = 0;
    for (const [p, ms] of SCRIPT) {
      timers.push(window.setTimeout(() => { if (p === 'open') finish(); else { setPhase(p); if (p === 'chest') setParty(true); if (p === 'night') play('heart'); } }, at));
      at += ms;
    }
    return () => timers.forEach(clearTimeout);
  }, [s.finale, still, finish]);

  const lit = free || ['night', 'chest', 'open'].includes(phase);
  const dark = free ? s.night : lit;
  const go = (chapter: number) => { play('tap'); setParty(false); act({ type: 'enter', chapter }); };
  const next = () => (home ? (play('tap'), act({ type: 'activate' })) : go(s.chapter));

  const last = s.chapter > 0 ? CHAPTERS[s.chapter - 1] : null;
  const here = free ? CHAPTERS[0] : last ?? CHAPTERS[0];
  const showIntro = s.chapter === 0 && !free && !s.introRead;
  const line = free ? FINALE.line : s.chapter === 0 ? (showIntro ? INTRO.first : INTRO.second) : last!.invite;
  const earned = s.reward !== null ? CHAPTERS[s.reward] : null;
  const focus: Point = free ? HEART : goal.map.at;

  return (
    <main className={`screen island ${s.arriving ? 'arriving' : ''}`}>
      <Stage scene={ISLAND.day} nightScene={home || free ? ISLAND.night : undefined} night={dark} alt="The island of the Sahitha Verse, with a village and fountain at its center" focus={focus} fit={fit} onZoomable={setZoomable} panel={h}>
        <div className={`mist ${dark ? 'dusk' : ''}`} aria-hidden="true">
          {[[-5, 12, 1, 17], [-6, 44, 3, 19], [-4, 74, 2, 18], [105, 8, 2, 18], [106, 40, 1, 17], [104, 70, 3, 19]].map(([x, y, c, w], i) => <Art key={i} src={`fx/cloud${c}.webp`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, animationDelay: `${i * -7}s` }} />)}
        </div>
        <div className="ambient" aria-hidden="true">
          <span className={`amb cloud ${dark ? 'dusk' : ''}`} style={{ left: '4%', top: '9%', width: '12%' }}><Art src="fx/cloud1.webp" /></span>
          <span className={`amb cloud ${dark ? 'dusk' : ''}`} style={{ left: '90%', top: '88%', width: '15%', animationDelay: '-9s' }}><Art src="fx/cloud3.webp" /></span>
          {!dark && <><span className="amb steam" style={{ left: '83.5%', top: '26%', width: '2.6%' }} /><span className="amb steam" style={{ left: '93.5%', top: '26%', width: '2.6%', animationDelay: '1.5s' }} />
            <Swallow className="amb cross" style={{ left: 0, top: '8%', width: '3.4%' }} /></>}
          <span className="amb glow" style={{ left: '53%', top: '82%', width: '12%', '--c': '#a65cff' } as CSSProperties} />
          {dark && [[36, 40], [64, 24], [12, 52], [70, 80], [44, 62], [90, 58]].map(([x, y], i) => <span key={i} className="amb firefly" style={{ left: `${x}%`, top: `${y}%`, width: '1.5%', animationDelay: `${i * -1.7}s` }}><Art src="fx/firefly.webp" /></span>)}
        </div>
        <div className={`deer ${dark ? 'show' : ''}`} aria-hidden="true">
          {(home || free) && NIGHT_DEER.map((d, i) => <span key={i} className="extra" style={{ left: `${d.at[0]}%`, top: `${d.at[1]}%`, width: '3.6%' }}><Sprite char="deer" frame={d.graze ? 4 : 0} flip={d.flip} /></span>)}
        </div>

        <div className={`heart ${lit ? 'lit' : ''} phase-${phase}`}>
          <i className="heart-glow" />
          {lit
            ? <Art key="gold" src="rewards/restored-heart.webp" alt="The golden Heart of the Verse, restored" className="gold" style={{ left: `${HEART[0]}%`, top: `${HEART[1]}%` }} />
            : <Art key="gray" src="ui/broken-heart.webp" alt="A broken gray crystal above the fountain" className="gray" style={{ left: `${HEART[0]}%`, top: `${HEART[1]}%` }} />}
          {!lit && Array.from({ length: lights }, (_, i) => {
            const a = -Math.PI / 2 + (i / 8) * Math.PI * 2, r = phase === 'idle' ? 1 : 0;
            return <i key={i} className={`light ${i === s.reward ? 'new' : ''}`} data-testid="light"
              style={{ left: `${HEART[0] + Math.cos(a) * ISLAND.ring.rx * r}%`, top: `${ISLAND.ring.cy - (r ? 0 : 4) + Math.sin(a) * ISLAND.ring.ry * r}%`, transitionDelay: `${i * 50}ms` }} />;
          })}
          {phase === 'spiral' && <Art src="fx/spiral.webp" className="spiral" style={{ left: `${HEART[0]}%`, top: `${HEART[1]}%` }} />}
          {(phase === 'flash') && <Art src="fx/flash.webp" className="flash" style={{ left: `${HEART[0]}%`, top: `${HEART[1] - 5}%` }} />}
        </div>

        {/* The pair waits at the last place they visited. */}
        {!s.finale && <>
          <span className="extra pair" style={{ left: `${here.map.feet[0]}%`, top: `${here.map.feet[1]}%`, width: '5.4%' }}><Sprite char={s.hero} /></span>
          <span className="extra pair" style={{ left: `${here.map.feet[0] - 3}%`, top: `${here.map.feet[1] + 0.8}%`, width: '5.6%' }}><Sprite char="artemis" frame={showIntro ? 4 : free ? 5 : 0} /></span>
        </>}
        {earned && !home && <Art key={`t${s.chapter}`} src="fx/trail.webp" className="trail" style={{ '--x0': `${here.map.at[0]}%`, '--y0': `${here.map.at[1]}%`, '--x1': `${goal.map.at[0]}%`, '--y1': `${goal.map.at[1]}%`, '--flip': goal.map.at[0] < here.map.at[0] ? -1 : 1 } as CSSProperties} />}

        {free
          ? CHAPTERS.map((c, i) => <Target key={c.id} active={false} label={`Visit ${c.name}`} plate={c.name} at={c.map.at} size={c.map.size * 0.8} onClick={() => go(i)} />)
          : !s.finale && <Target key={s.chapter} label={home ? 'Fountain in Moonstone Village' : goal.name} at={goal.map.at} size={goal.map.size} arrowBelow={goal.map.arrowBelow} onClick={next} />}
      </Stage>

      <Plaque><h1>Sahitha Verse</h1></Plaque>
      {s.arriving && <>
        <div className="banks" aria-hidden="true">{['l', 'r'].map((side) => <div key={side} className={`bank ${side}`}>{[1, 2, 3, 1, 2, 3, 2, 1, 3, 2].map((c, i) => <Art key={i} src={`fx/cloud${c}.webp`} />)}</div>)}</div>
        <Btn tone="wood" className="skip" onClick={() => act({ type: 'arrived' })}>Skip</Btn>
      </>}
      {phase === 'flash' && <div className="white-out" aria-hidden="true" />}
      {s.finale && <Btn tone="wood" className="skip" onClick={finish}>Skip</Btn>}

      {party && (
        <div className={`party ${free ? 'open' : ''}`}>
          <div className="party-in">
            {free && <><Art src="fx/lotus.webp" className="lotus" /><Art src="rewards/mega-badge.webp" alt="The winged Heart of the Verse badge" className="mega" /></>}
            <Art src={`rewards/${free ? 'open' : 'closed'}.webp`} alt={free ? 'An open treasure chest' : 'A closed treasure chest'} className="chest" />
            {free && [0, 1, 2, 3].map((i) => <Art key={i} src="fx/confetti.webp" className={`confetti c${i}`} />)}
          </div>
        </div>
      )}

      {zoomable && !party && !s.finale && !s.arriving && <div className="fit" style={{ bottom: h + 40 }}><Btn tone="wood" className="small" onClick={() => setFit(!fit)}>{fit ? 'Zoom in' : 'Fit Map'}</Btn></div>}
      {!s.finale && (
        <Dialogue ref={panel} mood={free ? FINALE.mood : earned ? 'excited' : INTRO.mood} lineKey={`${s.chapter}-${showIntro}-${free}`}
          heading={earned ? <span className="prop-name">{earned.badge} badge earned!</span> : undefined}
          aside={earned && <div key={earned.badge} className="earned"><Art src="fx/rays.webp" className="rays" /><Art src={`badges/${earned.badgeArt}.webp`} alt={`${earned.badge} badge`} className="badge" /></div>}
          actions={<>
 {free && <div className="keepsakes">
              <Btn tone="green" onClick={onNote}>Read the note</Btn>
              <Btn tone="blue" onClick={onCertificate}>Get my certificate</Btn>
              <Btn tone="wood" onClick={() => act({ type: 'night' })}>{s.night ? 'Switch to day' : 'Switch to night'}</Btn>
              {party ? <Btn tone="ivory" onClick={() => setParty(false)}>Explore the island</Btn> : <Btn tone="ivory" onClick={onReplay}>Play again</Btn>}
            </div>}
            {!free && <>
              <span className="spacer" />
              {showIntro
                ? <button key="next" type="button" className="arrow-btn" onClick={() => { play('tap'); act({ type: 'intro' }); }}><span>Next</span><Art src="ui/next.webp" /></button>
                : <Btn key="next" onClick={next}>{home ? 'Restore the heart' : `Go to ${goal.name}`}</Btn>}
            </>}
          </>}>
          <p><Spoken text={line} onPlace={next} /></p>
        </Dialogue>
      )}
    </main>
  );
}
