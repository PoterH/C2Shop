// Sounds of the December promotion, made in the browser (no audio file to download).
// Browsers only let a page play sound after the visitor has clicked or typed something,
// so every call returns false when the sound was not allowed to play.

const MUTE_KEY = 'c2_promo_sound_off';
let context: AudioContext | undefined;
let output: AudioNode | undefined;

export function promoSoundMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setPromoSoundMuted(muted: boolean) {
  try {
    if (muted) localStorage.setItem(MUTE_KEY, '1');
    else localStorage.removeItem(MUTE_KEY);
  } catch {
    /* private window: the choice lasts this visit only */
  }
}

function audio() {
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return undefined;
  if (!context) {
    context = new Ctor();
    // Master: soft limiter, then a short bright echo that makes the bells sparkle.
    const master = context.createGain();
    master.gain.value = 0.42;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 6;
    const echo = context.createDelay();
    echo.delayTime.value = 0.13;
    const feedback = context.createGain();
    feedback.gain.value = 0.28;
    const tone = context.createBiquadFilter();
    tone.type = 'highpass';
    tone.frequency.value = 900;
    master.connect(limiter);
    master.connect(echo);
    echo.connect(tone);
    tone.connect(feedback);
    feedback.connect(echo);
    tone.connect(limiter);
    limiter.connect(context.destination);
    output = master;
  }
  return context;
}

/** Resolves true when the page may play sound right now. */
async function ready() {
  if (promoSoundMuted()) return false;
  const ctx = audio();
  if (!ctx) return false;
  if (ctx.state !== 'running') {
    try {
      await Promise.race([ctx.resume(), new Promise((resolve) => setTimeout(resolve, 120))]);
    } catch {
      return false;
    }
  }
  return ctx.state === 'running';
}

function bell(ctx: AudioContext, at: number, freq: number, level: number, length = 1.1) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(output!);
  // A bell: the note, a bright partial and a soft glassy one.
  for (const [ratio, amount, type] of [[1, 1, 'sine'], [2.01, 0.32, 'sine'], [3.98, 0.12, 'triangle']] as const) {
    const osc = ctx.createOscillator();
    const partial = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq * ratio;
    partial.gain.value = amount;
    osc.connect(partial).connect(gain);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }
}

function pop(ctx: AudioContext, at: number) {
  const length = 0.22;
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 1.4;
  band.frequency.setValueAtTime(700, at);
  band.frequency.exponentialRampToValueAtTime(4200, at + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.55, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  src.connect(band).connect(gain).connect(output!);
  src.start(at);
  // The thump of the lid leaving the box.
  const thump = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thump.frequency.setValueAtTime(220, at);
  thump.frequency.exponentialRampToValueAtTime(70, at + 0.12);
  thumpGain.gain.setValueAtTime(0.5, at);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
  thump.connect(thumpGain).connect(output!);
  thump.start(at);
  thump.stop(at + 0.16);
}

function sparkles(ctx: AudioContext, at: number, count: number, spread: number) {
  for (let i = 0; i < count; i++) {
    const t = at + (i / count) * spread + Math.random() * 0.03;
    bell(ctx, t, 2400 + Math.random() * 2600, 0.05 + Math.random() * 0.04, 0.22);
  }
}

/** The gift opens: a pop, a rising major arpeggio, a held chord and falling sparkles. */
export async function playGiftOpen() {
  if (!(await ready())) return false;
  const ctx = context!;
  const t = ctx.currentTime + 0.02;
  pop(ctx, t);
  // C major rising to the octave, then a G on top: the "you won" figure.
  [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((freq, i) => bell(ctx, t + 0.1 + i * 0.068, freq, 0.34 - i * 0.025, 1.3));
  [1046.5, 1318.51, 1567.98, 2093].forEach((freq) => bell(ctx, t + 0.56, freq, 0.13, 2.1));
  sparkles(ctx, t + 0.5, 14, 1.1);
  return true;
}

/** The gift tab arrives: a light three-note bell and a few sparkles, quieter than the pop-up. */
export async function playTabChime() {
  if (!(await ready())) return false;
  const ctx = context!;
  const t = ctx.currentTime + 0.02;
  [1174.66, 1567.98, 2349.32].forEach((freq, i) => bell(ctx, t + i * 0.09, freq, 0.2 - i * 0.03, 0.9));
  sparkles(ctx, t + 0.22, 6, 0.45);
  return true;
}

/** A short two-note coin for the main button. */
export async function playCoin() {
  if (!(await ready())) return false;
  const ctx = context!;
  const t = ctx.currentTime + 0.01;
  [[987.77, 0], [1318.51, 0.075]].forEach(([freq, delay]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const soft = ctx.createBiquadFilter();
    osc.type = 'square';
    osc.frequency.value = freq;
    soft.type = 'lowpass';
    soft.frequency.value = 3800;
    gain.gain.setValueAtTime(0.0001, t + delay);
    gain.gain.exponentialRampToValueAtTime(0.16, t + delay + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + (delay ? 0.42 : 0.09));
    osc.connect(soft).connect(gain).connect(output!);
    osc.start(t + delay);
    osc.stop(t + delay + 0.45);
  });
  sparkles(ctx, t + 0.12, 5, 0.3);
  return true;
}
