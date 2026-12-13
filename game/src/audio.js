// Tiny WebAudio synth: no audio files, just oscillators shaped into
// card snaps, hits, and a low caldera rumble under the title screen.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.1, 880),
  hit: () => { tone(160, 0.16, 'sawtooth', 0.14, 70); tone(90, 0.2, 'sine', 0.16, 50); },
  block: () => tone(240, 0.12, 'square', 0.06, 180),
  burn: () => tone(340, 0.28, 'sawtooth', 0.05, 90),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.12, 110),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.12), i * 120)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.12), i * 160)),
  coin: () => { tone(988, 0.08, 'square', 0.06); setTimeout(() => tone(1319, 0.14, 'square', 0.06), 70); },
  turn: () => tone(440, 0.1, 'triangle', 0.08, 560),
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
