import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { art } from '../lib/art';
import { useSize } from '../lib/hooks';
import type { Point } from '../data/story';

const RATIO = 1672 / 941;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

interface Props {
  scene: number; nightScene?: number; night?: boolean; alt: string;
  /** Percent of the artwork to keep in view when zoomed in. */
  focus: Point;
  fit: boolean; onZoomable?: (z: boolean) => void;
  /** The next target. If it is out of view, an edge arrow stands in for it. */
  beacon?: { at: Point; label: string; onClick: () => void };
  panel: number; children: ReactNode; className?: string; style?: CSSProperties;
}

/** Shows the whole picture (object-fit: contain) and places children on that same rectangle.
 *  On portrait screens it zooms to the active spot. Drag to look around, or use Fit. */
export function Stage({ scene, nightScene, night, alt, focus, fit, onZoomable, beacon, panel, children, className = '', style }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const { w: vw, h: vh } = useSize(box);
  const [pan, setPan] = useState(0);
  const [failed, setFailed] = useState(false);
  const drag = useRef<{ x: number; from: number; moved: boolean; id: number } | null>(null);
  const swallow = useRef(false);

  const portrait = vw / vh < 1.05;
  const short = vh < 480;
  const top = portrait ? (vw < 600 ? 128 : 150) : 0;
  const bottom = portrait ? Math.max(0, panel - 26) : short ? 0 : clamp(panel - 34, 0, vh * 0.32);
  const room = Math.max(vh - top - bottom, vh * 0.3);
  const containW = Math.min(vw, room * RATIO);
  const zoomW = Math.max(containW, room * RATIO);
  const zoomable = portrait && zoomW > vw * 1.15;
  const w = zoomable && !fit ? zoomW : containW;
  const h = w / RATIO;
  const over = w - vw;
  const base = over > 0 ? clamp(vw / 2 - (focus[0] / 100) * w, -over, 0) : (vw - w) / 2;
  const left = over > 0 ? clamp(base + pan, -over, 0) : base;
  const y = top + (room - h) / 2;

  const spot = beacon ? left + (beacon.at[0] / 100) * w : 0;
  const side = beacon && over > 0 ? (spot < 24 ? 'l' : spot > vw - 24 ? 'r' : null) : null;

  useEffect(() => { onZoomable?.(zoomable); }, [zoomable, onZoomable]);
  useEffect(() => setPan(0), [focus[0], focus[1], fit, scene]);
  useEffect(() => setFailed(false), [scene]);

  return (
    <div ref={box} className={`stage ${className}`} style={style}
      onPointerDown={(e) => { if (over > 0) drag.current = { x: e.clientX, from: pan, moved: false, id: e.pointerId }; swallow.current = false; }}
      onPointerMove={(e) => {
        const d = drag.current; if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        if (!d.moved && Math.abs(dx) > 8) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add('dragging'); }
        if (d.moved) setPan(clamp(base + d.from + dx, -over, 0) - base);
      }}
      onPointerUp={(e) => { swallow.current = !!drag.current?.moved; drag.current = null; e.currentTarget.classList.remove('dragging'); }}
      onPointerCancel={(e) => { drag.current = null; e.currentTarget.classList.remove('dragging'); }}
      onClickCapture={(e) => { if (swallow.current) { e.stopPropagation(); e.preventDefault(); swallow.current = false; } }}>
      {vw > 0 && (
        <div className="picture" data-testid="picture" style={{ left, top: y, width: w, height: h, '--w': `${w}px` } as CSSProperties}>
          <Edges scene={scene} />
          {nightScene && <Edges scene={nightScene} opacity={night ? 1 : 0} />}
          {failed ? <p className="scene-missing">{alt}</p>
            : <img className="scene-img" src={art(`scenes/${scene}.webp`)} alt={alt} draggable={false} onError={() => setFailed(true)} />}
          {nightScene && <img className="scene-img fade" src={art(`scenes/${nightScene}.webp`)} alt="" draggable={false} style={{ opacity: night ? 1 : 0 }} onError={(e) => { e.currentTarget.hidden = true; }} />}
          {children}
        </div>
      )}
      {side && beacon && (
        <button type="button" className={`beacon ${side}`} style={{ top: Math.min(Math.max(y + (beacon.at[1] / 100) * h, top + 40), vh - panel - 110) }} onClick={beacon.onClick} aria-label={`${beacon.label}, further along the path`}>
          <i style={{ backgroundImage: `url(${art('ui/guide-arrow.webp')})` }} /><span>{beacon.label}</span>
        </button>
      )}
    </div>
  );
}

/** Mirrored copies continue the painting past its frame, so the world fills any window shape. */
function Edges({ scene, opacity = 1 }: { scene: number; opacity?: number }) {
  return (
    <div className="edges fade" style={{ opacity }} aria-hidden="true">
      {['t', 'b', 'l', 'r', 'bl', 'br'].map((e) => <span key={e} className={`edge-${e}`} style={{ backgroundImage: `url(${art(`scenes/${scene}-edge.webp`)})` }} />)}
    </div>
  );
}

export function Target({ label, at, size, onClick, star, arrowBelow, active = true, plate }: { label: string; at: Point; size: number; onClick: () => void; star?: boolean; arrowBelow?: boolean; active?: boolean; plate?: string }) {
  return (
    <button type="button" className={`target ${active ? 'active' : ''} ${arrowBelow ? 'below' : ''}`} data-target={active || undefined}
      style={{ left: `${at[0]}%`, top: `${at[1]}%`, width: `${size}%` }} onClick={onClick} aria-label={label}>
      {active && <>
        <i className="halo" style={{ backgroundImage: `url(${art('fx/halo.webp')})` }} />
        <i className="glint" style={{ backgroundImage: `url(${art('fx/glints.webp')})` }} />
        {star && <i className="star" style={{ backgroundImage: `url(${art('ui/discovery-star.webp')})` }} />}
        <i className="arrow" style={{ backgroundImage: `url(${art('ui/guide-arrow.webp')})` }} />
      </>}
      {plate && <span className="plate">{plate}</span>}
    </button>
  );
}
