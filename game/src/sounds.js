// Three Logs Left — suara sederhana via WebAudio, tanpa file eksternal.
// (Brief §12 butir 2: audio tidak dinilai juri — suara hanya pelengkap main.)
'use strict';

let audioCtx = null;
let muted = false;

/** Buat AudioContext saat interaksi pertama (kebijakan browser). */
function ensureAudio() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = AC ? new AC() : null;
  } catch (e) {
    audioCtx = null;
  }
  return audioCtx;
}

/** Satu nada: frekuensi awal -> akhir, durasi, bentuk gelombang, volume. */
function blip(f0, f1, dur, type, vol) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), ac.currentTime + dur);
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur);
  } catch (e) { /* suara gagal = diam, bukan error game */ }
}

/** Nama suara -> pola nada. Dipanggil dari logika game; aman bila audio belum ada. */
function playSound(name) {
  if (muted || typeof window === 'undefined') return;
  switch (name) {
    case 'chop': blip(220, 90, 0.12, 'triangle', 0.25); break;
    case 'pickup': blip(520, 780, 0.1, 'sine', 0.2); blip(780, 1040, 0.12, 'sine', 0.15); break;
    case 'hit': blip(160, 60, 0.18, 'square', 0.3); break;
    case 'bite': blip(140, 70, 0.25, 'sawtooth', 0.28); break;
    case 'chew': blip(110, 80, 0.15, 'triangle', 0.18); break;
    case 'craft': blip(440, 660, 0.12, 'sine', 0.2); blip(660, 880, 0.14, 'sine', 0.18); break;
    case 'feed': blip(300, 600, 0.2, 'sine', 0.2); break;
    case 'fix': blip(180, 240, 0.15, 'triangle', 0.22); break;
    case 'eat': blip(400, 500, 0.1, 'sine', 0.18); break;
    case 'wolf': blip(90, 55, 0.6, 'sawtooth', 0.15); break;
    case 'win': [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, f, 0.25, 'sine', 0.22), i * 160)); break;
    case 'lose': blip(220, 55, 0.8, 'sawtooth', 0.2); break;
    default: break;
  }
}
