import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { art } from '../lib/art';
import type { Ambient } from '../data/story';

/** Artwork that steps aside quietly if it cannot load. Controls never depend on it. */
export function Art({ src, alt = '', className = '', style }: { src: string; alt?: string; className?: string; style?: CSSProperties }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  if (bad) return alt ? <span className="art-missing">{alt}</span> : null;
  return <img className={className} style={style} src={art(src)} alt={alt} draggable={false} decoding="async" onError={() => setBad(true)} />;
}

const FRAMES: Record<string, number> = { artemis: 6, knight: 5, elf: 5, fairy: 5, dragonling: 5, gremlin: 6, deer: 6, vendor: 2, guest: 2, student: 2, teacher: 2 };
export const framePos = (char: string, frame: number) => `${(frame / (FRAMES[char] - 1)) * 100}% 0`;
export function Sprite({ char, frame = 0, flip, className = '' }: { char: string; frame?: number; flip?: boolean; className?: string }) {
  return (
    <span className={`sprite ${className}`} aria-hidden="true"
      style={{ backgroundImage: `url(${art(`chars/${char}.webp`)})`, backgroundSize: `${FRAMES[char] * 100}% 100%`, backgroundPosition: framePos(char, frame), transform: flip ? 'scaleX(-1)' : undefined }} />
  );
}

export type Tone = 'green' | 'blue' | 'ivory' | 'red' | 'wood';
type BtnProps = { tone?: Tone; children: ReactNode; className?: string; onClick?: () => void; disabled?: boolean; href?: string; download?: string | boolean; newTab?: boolean; id?: string };
export function Btn({ tone = 'green', children, className = '', href, download, newTab, ...rest }: BtnProps) {
  const cls = `btn btn-${tone} ${className}`;
  const style = { borderImageSource: `url(${art(`ui/btn-${tone}.webp`)})` };
  return href
    ? <a className={cls} style={style} href={href} download={download} {...(newTab ? { target: '_blank', rel: 'noopener' } : {})}><span>{children}</span></a>
    : <button type="button" className={cls} style={style} {...rest}><span>{children}</span></button>;
}

export function IconBtn({ icon, label, onClick, href, badge, pressed }: { icon: string; label: string; onClick?: () => void; href?: string; badge?: string; pressed?: boolean }) {
  const inner = <><Art src={`ui/icon-${icon}.webp`} /><span>{label}</span>{badge && <b aria-hidden="true">{badge}</b>}</>;
  return href
    ? <a className="icon-btn" href={href} target="_blank" rel="noopener">{inner}</a>
    : <button type="button" className="icon-btn" onClick={onClick} aria-pressed={pressed}>{inner}</button>;
}

/** Modal built on <dialog>: focus trap, Escape and focus return come from the platform. */
export function Modal({ label, onClose, children, className = '' }: { label: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    const d = ref.current!;
    const from = document.activeElement as HTMLElement | null;
    d.showModal();
    return () => { d.close(); if (from?.isConnected) from.focus({ preventScroll: true }); };
  }, []);
  return (
    <dialog ref={ref} className={`modal ${className}`} aria-label={label}
      onCancel={(e) => { e.preventDefault(); close.current(); }}
      onMouseDown={(e) => { if (e.target === ref.current) close.current(); }}>
      <div className="modal-body">
        <button type="button" className="close" onClick={onClose} aria-label={`Close ${label}`}><Art src="ui/icon-close.webp" /></button>
        {children}
      </div>
    </dialog>
  );
}

/** Carved parchment frame. Corners stay crisp and the crests never stretch. */
export function Parchment({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`parchment ${className}`} style={{ borderImageSource: `url(${art('ui/discovery-frame.webp')})` }}>
      <Art src="ui/discovery-top.webp" className="crest crest-top" />
      <Art src="ui/discovery-bottom.webp" className="crest crest-bottom" />
      <div className="parchment-in">{children}</div>
    </div>
  );
}

export function Plaque({ children }: { children: ReactNode }) {
  return <div className="plaque" style={{ backgroundImage: `url(${art('ui/region.webp')})` }}>{children}</div>;
}

export function Swallow({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return <span className={`swallow ${className}`} style={style} aria-hidden="true"><i style={{ backgroundImage: `url(${art('fx/swallow.webp')})` }} /></span>;
}

export function AmbientLayer({ items }: { items: Ambient[] }) {
  return (
    <div className="ambient" aria-hidden="true">
      {items.map((a, i) => {
        const style = { left: `${a.at[0]}%`, top: `${a.at[1]}%`, width: `${a.size}%`, animationDelay: `${a.delay ?? 0}s`, '--c': a.color } as CSSProperties;
        if (a.kind === 'glow' || a.kind === 'steam') return <span key={i} className={`amb ${a.kind}`} style={style} />;
        if (a.kind === 'swallow') return <Swallow key={i} className="amb cross" style={style} />;
        const src = { twinkle: 'glints', cloud: 'cloud2', butterfly: 'butterfly', petal: 'petal', firefly: 'firefly' }[a.kind];
        return <span key={i} className={`amb ${a.kind}`} style={style}><Art src={`fx/${src}.webp`} /></span>;
      })}
    </div>
  );
}
