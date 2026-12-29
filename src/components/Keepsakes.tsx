import { useEffect, useRef, useState } from 'react';
import { CHAPTERS, LINKS, NOTE } from '../data/story';
import { art, file } from '../lib/art';
import { certificatePdf, DEFAULT_NAME, displayName, drawCertificate, limitName, MAX_NAME } from '../lib/certificate';
import { Art, Btn, Modal, Parchment } from './bits';

export function Satchel({ count, onClose }: { count: number; onClose: () => void }) {
  return (
    <Modal label="Satchel" onClose={onClose}>
      <Parchment>
        <h2>Your satchel</h2>
        <p>{count === 0 ? 'Your badges will go here.' : `${count} of ${CHAPTERS.length} badges`}</p>
        <ul className="badges">
          {CHAPTERS.map((c, i) => (
            <li key={c.id} className={i < count ? 'got' : 'missing'} data-testid={i < count ? 'badge-earned' : 'badge-missing'}>
              <Art src={`badges/${c.badgeArt}.webp`} />
              <span>{i < count ? c.badge : <><span aria-hidden="true">?</span><span className="sr">{c.name} badge, not earned yet</span></>}</span>
            </li>
          ))}
        </ul>
      </Parchment>
    </Modal>
  );
}

export function Note({ onClose, onCertificate }: { onClose: () => void; onCertificate: () => void }) {
  return (
    <Modal label="A note from Sahitha" onClose={onClose} className="note-modal">
      <div className="note">
        <Art src="letter.webp" className="note-art" alt="Artemis waves beside a small deer, with the glowing fountain behind her" />
        <div className="note-text">
          <span className="note-paper" style={{ backgroundImage: `url(${art('ui/parchment.webp')})` }} aria-hidden="true" />
          {NOTE.map((p) => <p key={p}>{p}</p>)}
        </div>
      </div>
      <div className="row note-row"><Btn tone="blue" onClick={onCertificate}>Get my certificate</Btn></div>
    </Modal>
  );
}

export function Certificate({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState('');
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState('');
  useEffect(() => {
    const i = new Image();
    i.onload = () => setImg(i); i.onerror = () => setFailed(true);
    i.src = art('certificate.jpg');
  }, []);
  useEffect(() => { if (img && canvas.current) void drawCertificate(canvas.current, name, img).catch(() => setFailed(true)); }, [img, name]);
  const save = async () => {
    try {
      await drawCertificate(canvas.current!, name, img!);
      const url = URL.createObjectURL(await certificatePdf(canvas.current!));
      const a = document.createElement('a');
      a.href = url; a.download = 'Guardian-of-the-Sahitha-Verse.pdf'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setStatus('Your certificate is downloading.');
    } catch { setFailed(true); }
  };
  return (
    <Modal label="Your certificate" onClose={onClose}>
      <Parchment className="cert">
        <h2>Your certificate</h2>
        {!failed && <canvas ref={canvas} role="img" aria-label={`Guardian of the Sahitha Verse, presented to ${displayName(name)}`} />}
        <label className="name-field">
          <span>Name on the certificate (optional)</span>
          <input type="text" value={name} placeholder={DEFAULT_NAME} autoComplete="off" onChange={(e) => {
            // Let input methods finish composing before trimming.
            setName((e.nativeEvent as InputEvent).isComposing ? e.target.value : limitName(e.target.value));
          }} onCompositionEnd={(e) => setName(limitName(e.currentTarget.value))} />
          <small>Up to {MAX_NAME} characters. It never leaves your device.</small>
        </label>
        <div className="row">
          {!failed && <Btn tone="green" onClick={() => void save()}>Download PDF</Btn>}
          {failed && <><p>The certificate could not be drawn here. This one is ready to go.</p><Btn tone="blue" href={file(LINKS.genericCertificate)} download="Guardian-of-the-Sahitha-Verse.pdf">Download certificate</Btn></>}
        </div>
        <p role="status">{status}</p>
      </Parchment>
    </Modal>
  );
}
