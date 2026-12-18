// Tiny WebAudio synth — no audio files, no network.
let ctx = null;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
export function blip(freq = 520, dur = 0.09) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(); const gain = ac.createGain();
  osc.type = "triangle"; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}
export function fanfare(win) {
  const notes = win ? [523, 659, 784, 1046] : [392, 330, 262, 196];
  notes.forEach((n, i) => setTimeout(() => blip(n, 0.22), i * 140));
}
