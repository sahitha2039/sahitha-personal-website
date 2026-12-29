export const MAX_NAME = 32;
export const DEFAULT_NAME = 'Fellow Adventurer';

export function graphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl)
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment);
  return Array.from(text);
}
export const limitName = (text: string) => graphemes(text.replace(/[\r\n\t]+/g, ' ')).slice(0, MAX_NAME).join('');
export const displayName = (text: string) => text.trim() || DEFAULT_NAME;

const FONT = 'Gelasio, Georgia, "Times New Roman", serif';
const INK = '#123c40';

/** Draws the certificate at the artwork's own size. The name is centred at 46% of the height. */
export async function drawCertificate(canvas: HTMLCanvasElement, name: string, art: HTMLImageElement) {
  const W = (canvas.width = art.naturalWidth);
  const H = (canvas.height = art.naturalHeight);
  const g = canvas.getContext('2d')!;
  await document.fonts?.load(`40px Gelasio`).catch(() => undefined);
  g.drawImage(art, 0, 0, W, H);
  g.fillStyle = INK;
  g.textAlign = 'center';
  const centred = (text: string, size: number, y: number) => {
    g.font = `${size}px ${FONT}`;
    g.textBaseline = 'alphabetic';
    const m = g.measureText('Hx');
    g.fillText(text, W / 2, H * y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  };
  centred('PRESENTED TO', H * 0.0255, 0.375);
  const shown = displayName(name);
  let size = H * 0.078;
  g.font = `${size}px ${FONT}`;
  const room = W * 0.74;
  const wide = g.measureText(shown).width;
  if (wide > room) size *= room / wide;
  centred(shown, size, 0.46);
  centred('For collecting all eight badges and restoring the Heart of the Verse.', H * 0.0345, 0.55);
  centred('May your next side quest be just as memorable.', H * 0.0345, 0.597);
  centred('Sahitha Chunduru  ✦  Artemis', H * 0.031, 0.668);
}

/** Wraps one JPEG in a single-page PDF. Everything happens in the browser. */
export function jpegToPdf(jpeg: Uint8Array, width: number, height: number): Uint8Array<ArrayBuffer> {
  const pageW = 792, pageH = Math.round((792 * height) / width * 100) / 100;
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let size = 0;
  const push = (d: string | Uint8Array) => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); size += b.length; };
  const obj = (n: number, body: string) => { offsets[n] = size; push(`${n} 0 obj\n${body}\nendobj\n`); };
  push('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im 4 0 R >> >> /Contents 5 0 R >>`);
  offsets[4] = size;
  push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
  push(jpeg);
  push('\nendstream\nendobj\n');
  const draw = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im Do Q`;
  obj(5, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
  obj(6, '<< /Title (Guardian of the Sahitha Verse) >>');
  const xref = size;
  push(`xref\n0 7\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`);
  push(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

export async function certificatePdf(canvas: HTMLCanvasElement): Promise<Blob> {
  const jpeg = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('No image'))), 'image/jpeg', 0.92));
  return new Blob([jpegToPdf(new Uint8Array(await jpeg.arrayBuffer()), canvas.width, canvas.height)], { type: 'application/pdf' });
}
