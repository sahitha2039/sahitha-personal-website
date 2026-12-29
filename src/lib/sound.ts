// Small synthesized interface sounds. Silent until the visitor turns them on.
let ctx: AudioContext | null = null;
let on = false;
export const setSound = (v: boolean) => { on = v; if (v) { ctx ??= new AudioContext(); void ctx.resume(); } };

function tone(freq: number, at: number, len: number, gain: number, type: OscillatorType = 'sine') {
  if (!ctx) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02);
}
export function play(kind: 'tap' | 'badge' | 'heart') {
  if (!on) return;
  if (kind === 'tap') { tone(660, 0, 0.12, 0.05, 'triangle'); tone(990, 0.05, 0.14, 0.035); }
  if (kind === 'badge') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.5, 0.055, 'triangle'));
  if (kind === 'heart') [392, 523, 659, 784, 988, 1175].forEach((f, i) => tone(f, i * 0.14, 1.1, 0.05));
}
