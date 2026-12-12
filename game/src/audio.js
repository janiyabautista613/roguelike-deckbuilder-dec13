// audio.js — tiny WebAudio synth: sonar pings, harpoon thunks, no audio files.
import { S } from './state.js';

let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
  const a = ac(); if (!a || S.muted) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(); const gain = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.1, delay = 0) {
  const a = ac(); if (!a || S.muted) return;
  const t = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const filter = a.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  const gain = a.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(a.destination);
  src.start(t);
}

export function sfx(name) {
  if (S.muted || S.shot) return;
  switch (name) {
    case 'card': tone(660, 0.09, 'triangle', 0.08, 990); break;
    case 'hit': noise(0.14, 0.16); tone(150, 0.16, 'square', 0.07, 60); break;
    case 'block': tone(320, 0.14, 'triangle', 0.1, 210); break;
    case 'hurt': tone(220, 0.22, 'sawtooth', 0.08, 90); noise(0.1, 0.08); break;
    case 'venom': tone(880, 0.2, 'sine', 0.07, 440); break;
    case 'power': tone(523, 0.16, 'triangle', 0.1); tone(784, 0.22, 'triangle', 0.1, null, 0.09); break;
    case 'coin': tone(1320, 0.09, 'square', 0.05); tone(1760, 0.14, 'square', 0.05, null, 0.07); break;
    case 'turn': tone(440, 0.12, 'sine', 0.08, 660); break;
    case 'die': tone(392, 0.3, 'triangle', 0.1, 98); noise(0.25, 0.1, 0.05); break;
    case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, null, i * 0.13)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.16)); break;
    case 'ping': tone(1568, 0.35, 'sine', 0.06, 1560); break;
    case 'select': tone(880, 0.06, 'sine', 0.05); break;
    default: break;
  }
}
