import { useEffect, useRef } from 'react';
import { CHAPTERS, LINKS, type Chapter } from '../data/story';
import { art, file } from '../lib/art';
import { Art, Btn, Modal } from './bits';

const PLACE_ART = ['moonstone', 'summit', 'clockwork', 'workshop', 'observatory', 'guild', 'grove', 'caverns'];

/** The chapter's words as plain readable text. Shared by the book and the text route. */
export function ChapterText({ c, heading: H = 'h2' }: { c: Chapter; heading?: 'h2' | 'h3' }) {
  return (
    <article className="chapter-text">
      <H>{c.subject}</H>
      <p className="where">{c.name}</p>
      {c.beats.map((b) => (
        <div key={b.prop}>
          <p>{b.line}</p>
          {b.quiz && <p>{b.quiz.other.line}</p>}
          {b.drawer && <p className="aside">{b.drawer.text} {b.drawer.href && <a href={file(b.drawer.href)} target="_blank" rel="noopener">Read the tennis paper (PDF)</a>}</p>}
        </div>
      ))}
    </article>
  );
}

export function ContactLinks() {
  return (
    <div className="contact">
      <Btn tone="blue" href={LINKS.linkedin} newTab>LinkedIn</Btn>
      <p className="url">linkedin.com/in/sahithac</p>
      <Btn tone="green" href={LINKS.github} newTab>GitHub</Btn>
      <p className="url">github.com/sahitha2039</p>
    </div>
  );
}
export function ResumeLinks() {
  return (
    <div className="row">
      <Btn tone="blue" href={file(LINKS.resume)} newTab>Open résumé</Btn>
      <Btn tone="ivory" href={file(LINKS.resume)} download="Sahitha-Chunduru.pdf">Download résumé</Btn>
    </div>
  );
}

export function Book({ page, go, close }: { page: string; go: (p: string) => void; close: () => void }) {
  const chapter = CHAPTERS.find((c) => c.id === page);
  const top = useRef<HTMLDivElement>(null);
  const was = useRef('');
  useEffect(() => {
    // Land on the page heading; coming back, land on the entry you left.
    const el = page ? top.current : was.current ? document.getElementById(`entry-${was.current}`) : null;
    el?.focus({ preventScroll: !!page });
    if (page) was.current = page;
    top.current?.parentElement?.scrollTo(0, 0);
  }, [page]);
  const entry = (i: number) => {
    const c = CHAPTERS[i];
    return (
      <li key={c.id}><button type="button" className="entry" id={`entry-${c.id}`} onClick={() => go(c.id)}>
        <span className="medal"><Art src={`places/${PLACE_ART[i]}.webp`} /><Art src="ui/portrait-ring.webp" className="ring" /></span>
        <span><b>{c.subject}</b><em>{c.name}</em></span>
      </button></li>
    );
  };
  return (
    <Modal label="Quick Travel" onClose={close} className="book-modal">
      <div className="book" style={{ '--paper': `url(${art('ui/parchment.webp')})` } as React.CSSProperties}>
        <div className="book-title" style={{ backgroundImage: `url(${art('ui/region.webp')})` }}><h2>Quick Travel</h2></div>
        <div className="pages">
          <div className="scroller">
            <div ref={top} tabIndex={-1} className="leaf">
              {page === '' && <>
                <ul className="entries">{[0, 1, 2, 3].map(entry)}</ul>
                <ul className="entries">{[4, 5, 6, 7].map(entry)}</ul>
              </>}
              {chapter && <div className="reading"><ChapterText c={chapter} /></div>}
              {page === 'contact' && <div className="reading"><h2>Say hi</h2><ContactLinks /></div>}
              {page === 'resume' && <div className="reading"><h2>Résumé</h2><ResumeLinks /></div>}
            </div>
          </div>
          <span className="spine" aria-hidden="true"><Art src="ui/icon-compass.webp" /></span>
        </div>
        <div className="book-foot">
          {page !== '' && <Btn tone="wood" onClick={() => go('')}>Back to the book</Btn>}
          {page === '' && <>
            <Btn tone="blue" href={file(LINKS.resume)} newTab>Résumé</Btn>
            <Btn tone="ivory" href={file(LINKS.resume)} download="Sahitha-Chunduru.pdf">Download</Btn>
            <Btn tone="green" id="entry-contact" onClick={() => go('contact')}>Contact</Btn>
          </>}
        </div>
        {page === '' && <a className="as-text" href="#/text">Read everything as plain text</a>}
      </div>
    </Modal>
  );
}

export function TextRoute({ back }: { back: () => void }) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h.current?.focus(); scrollTo(0, 0); }, []);
  return (
    <main className="text-route" style={{ backgroundImage: `url(${art('ui/parchment.webp')})` }}>
      <h1 ref={h} tabIndex={-1}>The Sahitha Verse, in words</h1>
      <p>Everything Artemis says about Sahitha, on one page.</p>
      <p className="row"><Btn tone="wood" onClick={back}>Back to the island</Btn></p>
      <nav aria-label="Subjects"><ul>{CHAPTERS.map((c) => <li key={c.id}><button type="button" className="place-link" onClick={() => document.getElementById(`t-${c.id}`)?.scrollIntoView()}>{c.subject}</button></li>)}</ul></nav>
      {CHAPTERS.map((c) => <section key={c.id} id={`t-${c.id}`}><ChapterText c={c} /></section>)}
      <section><h2>Résumé</h2><ResumeLinks /></section>
      <section><h2>Contact</h2><ContactLinks /></section>
    </main>
  );
}
