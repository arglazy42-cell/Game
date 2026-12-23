let AC = null;
export function initAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
}
export function beep(f, d, ty = 'sine', v = 0.1, sl = 0) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = ty; o.frequency.value = f;
  if (sl) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + sl), AC.currentTime + d);
  g.gain.value = v; g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d);
  o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
}
export function noise(d, v = 0.1) {
  if (!AC) return;
  const b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), da = b.getChannelData(0);
  for (let i = 0; i < da.length; i++) da[i] = (Math.random() * 2 - 1) * (1 - i / da.length);
  const s = AC.createBufferSource(); s.buffer = b;
  const g = AC.createGain(); g.gain.value = v;
  s.connect(g); g.connect(AC.destination); s.start();
}
