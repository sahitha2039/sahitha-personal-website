import { forwardRef, type ReactNode } from 'react';
import { art } from '../lib/art';
import { Art } from './bits';
import type { Mood } from '../data/story';

export const plain = (t: string) => t.replace(/[{}]/g, '');

/** Turns {Place Name} into a second working button inside the spoken line. */
export function Spoken({ text, onPlace }: { text: string; onPlace?: () => void }) {
  return <>{text.split(/(\{[^}]+\})/).map((p, i) => p.startsWith('{')
    ? <button key={i} type="button" className="place-link" onClick={onPlace}>{p.slice(1, -1)}</button> : p)}</>;
}

interface Props { mood: Mood; counter?: string; steps?: [done: number, total: number]; heading?: ReactNode; children: ReactNode; actions: ReactNode; aside?: ReactNode; lineKey: string }
export const Dialogue = forwardRef<HTMLDivElement, Props>(function Dialogue({ mood, counter, steps, heading, children, actions, aside, lineKey }, ref) {
  return (
    <section ref={ref} className="dialogue" aria-label="Artemis says" tabIndex={-1}>
      <div className="dialogue-frame" style={{ borderImageSource: `url(${art('ui/dialogue-frame.webp')})` }} aria-hidden="true" />
      <Art src="ui/dialogue-top.webp" className="d-crest d-top" />
      <Art src="ui/dialogue-bottom.webp" className="d-crest d-bottom" />
      <div className="portrait" aria-hidden="true">
        <div><Art key={mood} src={`portraits/${mood}.webp`} /></div>
        <Art src="ui/portrait-ring.webp" className="ring" />
      </div>
      <h2 className="name-tab" style={{ borderImageSource: `url(${art('ui/btn-wood.webp')})` }}><span>Artemis</span></h2>
      <div className="speech">
        <div className={`speech-top ${heading || counter ? '' : 'bare'}`}>
          {heading}
          {steps && <span className="diamonds" aria-hidden="true">{Array.from({ length: steps[1] }, (_, i) => <Art key={i} src={`ui/progress-${i < steps[0] ? 'full' : 'empty'}.webp`} />)}</span>}
          {counter && <span className="counter">{counter}</span>}
        </div>
        <div className="line" key={lineKey}>{children}</div>
        <div className="actions">{actions}</div>
      </div>
      {aside}
    </section>
  );
});
