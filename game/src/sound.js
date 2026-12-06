// Sound with no assets: every effect is a small WebAudio gesture, and the
// radio's keroncong is a slow pentatonic loop of triangle-wave notes. The
// context is created on the first gesture, so the page never asks for sound
// before the player has touched it. M toggles mute.

const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 D5 E5 G5 A5 C6
const RADIO_MELODY = [0, 2, 4, 3, 2, 1, 0, 2, 4, 5, 4, 2, 1, 0, 2, 3];

export function createSound() {
  let ctx = null;
  let muted = false;
  let radioTimer = null;
  let radioStep = 0;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = null) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function click() {
    tone(660, 0.07, 'sine', 0.08);
  }

  function pour() {
    tone(420, 0.5, 'sine', 0.06, 0, 180);
    tone(840, 0.3, 'sine', 0.03, 0.1, 500);
  }

  function chime() {
    tone(523.25, 0.4, 'triangle', 0.09);
    tone(659.25, 0.4, 'triangle', 0.09, 0.12);
    tone(783.99, 0.7, 'triangle', 0.09, 0.24);
  }

  function win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.6, 'triangle', 0.09, i * 0.13));
  }

  function meow() {
    tone(700, 0.35, 'sine', 0.07, 0, 980);
  }

  function radioNote() {
    const c = ensure();
    if (!c || muted) return;
    const f = NOTES[RADIO_MELODY[radioStep % RADIO_MELODY.length]];
    radioStep += 1;
    tone(f, 0.55, 'triangle', 0.05);
    tone(f / 2, 0.55, 'sine', 0.03);
  }

  function startRadio() {
    if (radioTimer !== null) return;
    radioNote();
    radioTimer = window.setInterval(radioNote, 420);
  }

  function stopRadio() {
    if (radioTimer !== null) {
      window.clearInterval(radioTimer);
      radioTimer = null;
    }
  }

  function toggleMute() {
    muted = !muted;
    if (muted) stopRadio();
    return muted;
  }

  return {
    click, pour, chime, win, meow, startRadio, stopRadio, toggleMute,
    isMuted: () => muted,
    ensure,
  };
}
