// Lexicon Tower: sound. Tiny WebAudio synth blips, no audio files: a soft
// tick while typing, a bright two-note chime for a good word, a low buzz
// for a rejected word, and a little rising arpeggio for a GRAND WORD.
// Nothing plays until the player first interacts (the browser's rule),
// and M mutes everything.
let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function context() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

// One short oscillator note: frequency, start delay, length, volume.
function note(frequency, delay, duration, volume, wave) {
  const ctx = context();
  if (!ctx || muted) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = wave ?? 'sine';
  oscillator.frequency.value = frequency;
  const start = ctx.currentTime + delay;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

export function playSound(kind) {
  if (muted) return;
  if (kind === 'type') note(660, 0, 0.06, 0.05, 'triangle');
  else if (kind === 'submit') note(440, 0, 0.08, 0.06, 'triangle');
  else if (kind === 'good') {
    note(523, 0, 0.12, 0.09, 'sine');
    note(784, 0.09, 0.18, 0.09, 'sine');
  } else if (kind === 'bad') {
    note(160, 0, 0.18, 0.08, 'sawtooth');
    note(120, 0.1, 0.22, 0.08, 'sawtooth');
  } else if (kind === 'grand') {
    note(523, 0, 0.14, 0.1, 'sine');
    note(659, 0.1, 0.14, 0.1, 'sine');
    note(784, 0.2, 0.14, 0.1, 'sine');
    note(1047, 0.3, 0.3, 0.11, 'sine');
  } else if (kind === 'end') {
    note(392, 0, 0.16, 0.09, 'sine');
    note(523, 0.14, 0.16, 0.09, 'sine');
    note(659, 0.28, 0.3, 0.09, 'sine');
  }
}
