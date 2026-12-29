import { useEffect, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CHAPTERS, LINKS } from './data/story';
import { badgeCount, initialState, reduce } from './game/state';
import { useReducedMotion, useRoute } from './lib/hooks';
import { file } from './lib/art';
import { play, setSound } from './lib/sound';
import { Art, Btn, IconBtn, Modal, Parchment, Sprite } from './components/bits';
import { Select, Welcome } from './components/Welcome';
import { Island } from './components/Island';
import { Scene } from './components/Scene';
import { Book, TextRoute } from './components/Book';
import { Certificate, Note, Satchel } from './components/Keepsakes';

/** Keeps the outgoing screen on top for a moment while it zooms away. */
function Crossing({ id, origin, still, children }: { id: string; origin: [number, number]; still: boolean; children: ReactNode }) {
  const [old, setOld] = useState<{ id: string; el: ReactNode; origin: [number, number] } | null>(null);
  const seen = useRef({ id, el: children, origin });
  // A second quick tap must not press whatever just appeared under the finger.
  const [settled, setSettled] = useState(id);
  useEffect(() => { const t = setTimeout(() => setSettled(id), 450); return () => clearTimeout(t); }, [id]);
  if (seen.current.id !== id) {
    const leaving = seen.current;
    seen.current = { id, el: children, origin };
    if (!still) setOld(leaving);
  } else seen.current = { id, el: children, origin };
  useEffect(() => { if (!old) return; const t = setTimeout(() => setOld(null), 520); return () => clearTimeout(t); }, [old]);
  const list = [...(old && old.id !== id ? [{ ...old, out: true }] : []), { id, el: children, origin, out: false }].sort((a, b) => a.id.localeCompare(b.id));
  return <>{list.map((l) => (
    <div key={l.id} className={`layer ${l.out ? 'out' : 'in'} ${!l.out && settled !== id ? 'fresh' : ''} to-${id.split('-')[0]}`} inert={l.out} aria-hidden={l.out || undefined}
      style={{ '--ox': `${(l.out ? l.origin : origin)[0]}%`, '--oy': `${(l.out ? l.origin : origin)[1]}%` } as CSSProperties}>{l.el}</div>
  ))}</>;
}

type Sheet = 'satchel' | 'note' | 'certificate' | 'replay' | null;

export default function App() {
  const [s, act] = useReducer(reduce, initialState);
  const [route, go] = useRoute();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [sound, setS] = useState(false);
  const still = useReducedMotion();
  const [head, page = ''] = route.split('/');
  const quick = head === 'quick';
  const count = badgeCount(s);

  // Pause every looping animation when nobody can see it.
  useEffect(() => {
    const on = () => document.documentElement.classList.toggle('paused', document.hidden);
    on(); document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  const [say, setSay] = useState('');
  useEffect(() => {
    // One polite announcement per spoken line.
    const t = setTimeout(() => setSay(document.querySelector('.layer.in .dialogue .speech .line > p')?.textContent ?? ''), 60);
    return () => clearTimeout(t);
  }, [s.screen, s.chapter, s.beat, s.quiz, s.introRead, s.restored]);

  if (head === 'text') return <TextRoute back={() => go('')} />;

  const id = s.screen === 'scene' ? `scene-${s.chapter}` : s.screen;
  const spot = CHAPTERS[Math.min(s.chapter, 7)].map.at;
  const playing = s.screen === 'map' || s.screen === 'scene';

  return (
    <div className={`verse ${quick || sheet ? 'covered' : ''} ${playing ? 'playing' : ''}`}>
      <a className="skip-link" href="#/text">Read this site as text</a>
      <Crossing id={id} origin={spot} still={still}>
        {s.screen === 'welcome' ? <Welcome act={act} still={still} />
          : s.screen === 'select' ? <Select s={s} act={act} />
          : s.screen === 'map' ? <Island s={s} act={act} still={still} onNote={() => setSheet('note')} onCertificate={() => setSheet('certificate')} onReplay={() => setSheet('replay')} />
          : <Scene s={s} act={act} still={still} />}
      </Crossing>
      <nav className="hud" aria-label="Main">
        {playing && <button type="button" className="hud-me" onClick={() => setSheet('satchel')} aria-label={`${count} of ${CHAPTERS.length} badges. Open satchel`}>
          <span className="me"><span><Sprite char={s.hero} /></span><Art src="ui/portrait-ring.webp" className="ring" /></span>
          <span className="tally"><Art src="ui/counter.webp" /><b>{count}/{CHAPTERS.length}</b></span>
        </button>}
        <div className="hud-a">
          {playing && <IconBtn icon="satchel" label="Satchel" onClick={() => setSheet('satchel')} />}
          <IconBtn icon={sound ? 'sound' : 'mute'} label="Sound" pressed={sound} onClick={() => { setSound(!sound); setS(!sound); if (!sound) play('tap'); }} />
        </div>
        <div className="hud-b"><IconBtn icon="compass" label="Quick Travel" onClick={() => go('quick')} /></div>
        <div className="hud-c">
          <IconBtn icon="resume" label="Résumé" href={file(LINKS.resume)} />
          <IconBtn icon="contact" label="Contact" onClick={() => go('quick/contact')} />
        </div>
      </nav>
      {quick && <Book page={page} go={(p) => go(p ? `quick/${p}` : 'quick')} close={() => go('')} />}
      {sheet === 'satchel' && <Satchel count={count} onClose={() => setSheet(null)} />}
      {sheet === 'note' && <Note onClose={() => setSheet(null)} onCertificate={() => setSheet('certificate')} />}
      {sheet === 'certificate' && <Certificate onClose={() => setSheet(null)} />}
      {sheet === 'replay' && <Modal label="Play again" onClose={() => setSheet(null)} className="narrow"><Parchment>
        <h2>Start a new adventure?</h2><p className="big">The heart turns gray again and your satchel empties.</p>
        <div className="row"><Btn tone="green" onClick={() => { setSheet(null); act({ type: 'replay' }); }}>Play again</Btn><Btn tone="wood" onClick={() => setSheet(null)}>Stay here</Btn></div>
      </Parchment></Modal>}
      <div className="sr" role="status" aria-live="polite">{say && `Artemis: ${say}`}</div>
    </div>
  );
}
