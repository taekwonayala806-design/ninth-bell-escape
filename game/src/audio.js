// Synthesized room sounds: clicks, chimes, locks and the ninth bell. No audio files.
let ctx = null;
export let soundOn = true;
export function toggleSound() { soundOn = !soundOn; return soundOn; }
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.18, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (!soundOn) return;
  try {
    const a = ac(), t = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  } catch (e) { /* audio is decoration */ }
}
function noise(dur = 0.08, gain = 0.08, freq = 1800, when = 0) {
  if (!soundOn) return;
  try {
    const a = ac(), t = a.currentTime + when;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(a.destination); src.start(t);
  } catch (e) { /* ignore */ }
}
export const sfx = {
  click: () => { noise(0.05, 0.06, 2400); tone(660, 0.06, 'triangle', 0.05); },
  pickup: () => { tone(880, 0.12, 'sine', 0.1); tone(1320, 0.16, 'sine', 0.08, 0.07); },
  unlock: () => { noise(0.07, 0.12, 900); tone(220, 0.14, 'square', 0.05, 0.05); tone(523, 0.25, 'sine', 0.1, 0.12); },
  denied: () => { tone(160, 0.22, 'sawtooth', 0.06, 0, -60); noise(0.1, 0.05, 500); },
  dial: () => { noise(0.04, 0.09, 3000); tone(1046, 0.07, 'triangle', 0.06); },
  book: () => noise(0.16, 0.07, 700),
  creak: () => tone(90, 0.5, 'sawtooth', 0.035, 0, 70),
  chime: () => { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.7, 'sine', 0.09, i * 0.16)); },
  bell: () => { for (let i = 0; i < 3; i++) { tone(392, 1.6, 'sine', 0.16, i * 0.55); tone(587, 1.2, 'sine', 0.07, i * 0.55); tone(1175, 0.7, 'sine', 0.04, i * 0.55); } },
  safe: () => { noise(0.2, 0.1, 400); tone(330, 0.3, 'triangle', 0.09, 0.15); tone(990, 0.4, 'sine', 0.09, 0.3); },
};
