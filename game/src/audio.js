// Tiny WebAudio chimes: no assets, no network.
let ctx = null;
function tone(freq, dur, type = "sine", gain = 0.08, when = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + when); o.stop(ctx.currentTime + when + dur);
  } catch (e) { /* sound is optional */ }
}
export const sfx = {
  play() { tone(660, 0.12, "triangle"); tone(990, 0.16, "sine", 0.06, 0.05); },
  hit() { tone(180, 0.18, "sawtooth", 0.07); },
  shield() { tone(440, 0.2, "sine"); tone(554, 0.24, "sine", 0.05, 0.06); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, "triangle", 0.09, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "sine", 0.08, i * 0.16)); },
  click() { tone(880, 0.06, "triangle", 0.04); },
};
