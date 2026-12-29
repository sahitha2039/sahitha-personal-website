import { useEffect, useRef, useState, type Dispatch } from 'react';
import { CHAPTERS, type Point } from '../data/story';
import type { Action, GameState } from '../game/state';
import { useSize } from '../lib/hooks';
import { play } from '../lib/sound';
import { file, art } from '../lib/art';
import { AmbientLayer, Art, Btn, Modal, Parchment, Plaque, Sprite } from './bits';
import { Dialogue } from './Dialogue';
import { Stage, Target } from './Stage';
import { Walkers } from './Walkers';

export function Scene({ s, act, still }: { s: GameState; act: Dispatch<Action>; still: boolean }) {
  const c = CHAPTERS[s.chapter];
  const n = c.beats.length;
  const beat = c.beats[s.beat];
  const next = c.beats[s.beat + 1];
  const panel = useRef<HTMLDivElement>(null);
  const { h } = useSize(panel);
  const [fit, setFit] = useState(false);
  const [zoomable, setZoomable] = useState(false);
  const [drawer, setDrawer] = useState(false);
  useEffect(() => { panel.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => setFit(false), [s.beat]);

  const go = (to: number) => { play('tap'); act({ type: 'step', chapter: s.chapter, to }); };
  const lead = beat ?? c.beats[0];
  const from = beat ? beat.stand : c.start;
  const focus: Point = [beat ? (lead.at[0] * 0.6 + from[0] * 0.4) : lead.at[0], 50];

  const answered = beat?.quiz && s.quiz ? (s.quiz === beat.quiz.correct ? beat.quiz.right : beat.quiz.other) : null;
  const text = answered ? answered.line : beat ? beat.line : `Here we are! Tap the glowing ${c.beats[0].prop.toLowerCase()}.`;
  const last = s.beat === n - 1;

  return (
    <main className="screen scene">
      <Stage scene={c.scene} alt={`${c.name}, an illustrated part of the island`} focus={focus} fit={fit} onZoomable={setZoomable} panel={h} beacon={next && { at: next.at, label: next.prop, onClick: () => go(s.beat + 1) }}>
        <AmbientLayer items={c.ambient ?? []} />
        {c.extras?.map((x, i) => (
          <span key={i} className={`extra ${x.beat === s.beat ? 'greet' : ''}`} style={{ left: `${x.at[0]}%`, top: `${x.at[1]}%`, width: `${(0.092 + Math.max(0, x.at[1] - 25) * 0.00172) * 56.3 * (x.scale ?? 1)}%`, zIndex: Math.round(x.at[1] * 10) }}>
            <Sprite char={x.char} flip={x.flip} frame={x.beat === s.beat ? x.activeFrame ?? 1 : x.frame ?? 0} />
          </span>
        ))}
        <Walkers chapter={c} beat={s.beat} hero={s.hero} still={still} />
        {beat && <span key={`spark${s.beat}`} className="found" style={{ left: `${beat.at[0]}%`, top: `${beat.at[1]}%`, backgroundImage: `url(${art('fx/spark.webp')})` }} aria-hidden="true" />}
        {next && <Target label={next.prop} at={next.at} size={next.size} star={next.star} arrowBelow={next.arrowBelow} onClick={() => go(s.beat + 1)} />}
      </Stage>
      <Plaque><h1>{c.name}</h1></Plaque>
      {zoomable && <div className="fit" style={{ bottom: h + 40 }}><Btn tone="wood" className="small" onClick={() => setFit(!fit)}>{fit ? 'Zoom in' : 'See all'}</Btn></div>}
      <Dialogue ref={panel} mood={answered ? answered.mood : beat ? beat.mood : 'friendly'} lineKey={`${s.chapter}-${s.beat}-${answered ? 'a' : ''}`}
        counter={`${Math.max(0, s.beat + 1)}/${n}`} steps={[s.beat + 1, n]}
        heading={<span className="prop-name">{beat?.prop ?? c.subject}</span>}
        actions={<>
          <Btn tone="wood" className="small" onClick={() => { play('tap'); act({ type: 'map' }); }}>Map</Btn>
          {beat?.drawer && <Btn tone="ivory" onClick={() => setDrawer(true)}>{beat.drawer.label}</Btn>}
          <span className="spacer" />
          {s.beat > 0 && <button type="button" className="arrow-btn back" onClick={() => go(s.beat - 1)} aria-label="Back to the previous line"><Art src="ui/next.webp" /></button>}
          {last
            ? <Btn key="main" onClick={() => { play('badge'); act({ type: 'collect', chapter: s.chapter }); }}>{s.restored ? 'Back to the island' : 'Collect badge'}</Btn>
            : <button key="main" type="button" className="arrow-btn" onClick={() => go(s.beat + 1)}><span>{next.prop}</span><Art src="ui/next.webp" /></button>}
        </>}>
        <p>{text}</p>
        {beat?.quiz && !answered && <div className="choices" role="group" aria-label="Pick a movie">
          {beat.quiz.options.map((o) => <Btn key={o} tone={o === 'Tell me' ? 'ivory' : 'blue'} className="small" onClick={() => { play('tap'); act({ type: 'answer', choice: o }); panel.current?.focus({ preventScroll: true }); }}>{o}</Btn>)}
        </div>}
      </Dialogue>
      {drawer && beat?.drawer && (
        <Modal label={beat.drawer.label} onClose={() => setDrawer(false)} className="narrow">
          <Parchment>
            <h2>{beat.drawer.href ? 'The tennis paper' : 'A postcard'}</h2>
            <p className="big">{beat.drawer.text}</p>
            {beat.drawer.href && <div className="row"><Btn tone="blue" href={file(beat.drawer.href)} newTab>{beat.drawer.linkLabel}</Btn></div>}
          </Parchment>
        </Modal>
      )}
    </main>
  );
}
