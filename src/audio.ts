/** Procedural tactile sounds. Everything is synthesized; no audio files. */
let enabled = true;
let ctx: AudioContext | undefined;
let noise: AudioBuffer | undefined;
let lastRustle = 0;

function context(): AudioContext | undefined {
  if (typeof window === 'undefined' || !window.AudioContext) return undefined;
  ctx ??= new AudioContext();
  return ctx;
}

// Browsers keep audio suspended until a user gesture, so resume on the first one.
if (typeof document !== 'undefined') {
  const events = ['pointerdown', 'keydown', 'touchend'];
  const unlock = () => {
    void context()?.resume();
    events.forEach((type) => document.removeEventListener(type, unlock, true));
  };
  events.forEach((type) => document.addEventListener(type, unlock, true));
}

export function setVnAudioEnabled(value: boolean): void {
  enabled = value;
  if (!value) void ctx?.suspend();
  else void ctx?.resume();
}
export const isVnAudioEnabled = (): boolean => enabled;

/** Returns a context only when a sound can play now, so blocked sounds never pile up. */
function ready(): AudioContext | undefined {
  if (!enabled) return undefined;
  const ac = context();
  if (!ac) return undefined;
  if (ac.state !== 'running') {
    if (!navigator.userActivation?.hasBeenActive) return undefined;
    void ac.resume();
  }
  return ac;
}

function envelope(ac: AudioContext, peak: number, start: number, length: number): GainNode {
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  gain.connect(ac.destination);
  return gain;
}

function tone(ac: AudioContext, type: OscillatorType, from: number, to: number, peak: number, length: number, delay = 0): void {
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  osc.connect(envelope(ac, peak, start, length));
  osc.start(start);
  osc.stop(start + length + 0.02);
}

function hiss(ac: AudioContext, type: BiquadFilterType, from: number, to: number, q: number, peak: number, length: number): void {
  if (!noise) {
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const start = ac.currentTime;
  const source = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  source.buffer = noise;
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + length);
  source.connect(filter).connect(envelope(ac, peak, start, length));
  source.start(start, Math.random() * 0.5);
  source.stop(start + length + 0.02);
}

/** Safe to call on every pointer move: limited to one burst per 90ms. */
export function playPaperRustle(): void {
  const ac = ready();
  if (!ac || ac.currentTime - lastRustle < 0.09) return;
  lastRustle = ac.currentTime;
  const pitch = 2500 + Math.random() * 2500;
  hiss(ac, 'bandpass', pitch, pitch * 0.6, 0.8, 0.05 + Math.random() * 0.05, 0.11);
}

export function playStickerPeel(): void {
  const ac = ready();
  if (!ac) return;
  hiss(ac, 'bandpass', 700, 4200, 9, 0.18, 0.13);
  tone(ac, 'sine', 260, 880, 0.12, 0.07, 0.09);
}

export function playRetroClick(): void {
  const ac = ready();
  if (!ac) return;
  tone(ac, 'square', 2100, 1400, 0.06, 0.018);
  tone(ac, 'triangle', 900, 500, 0.09, 0.025, 0.022);
}

export function playStampThud(): void {
  const ac = ready();
  if (!ac) return;
  tone(ac, 'sine', 160, 42, 0.5, 0.22);
  hiss(ac, 'lowpass', 900, 150, 0.7, 0.25, 0.08);
}

/**
 * Wires the sounds to venire-ui elements by event delegation, including
 * elements added later. Returns a cleanup function.
 */
export function bindVnSounds(root?: Document | HTMLElement): () => void {
  const host = root ?? (typeof document === 'undefined' ? undefined : document);
  if (!host) return () => {};
  const abort = new AbortController();
  const on = (type: string, fn: (e: PointerEvent & AnimationEvent) => void) =>
    host.addEventListener(type, fn as unknown as EventListener, { capture: true, signal: abort.signal });
  const closest = (e: Event, selector: string) => (e.target as Element).closest?.(selector);
  let held: { x: number; y: number } | null = null;
  const release = () => { held = null; };

  on('pointerdown', (e) => {
    if (closest(e, '.vn-polaroid, .vn-note')) {
      held = { x: e.clientX, y: e.clientY };
      playPaperRustle();
    }
  });
  on('pointermove', (e) => {
    if (held && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 14) {
      held = { x: e.clientX, y: e.clientY };
      playPaperRustle();
    }
  });
  on('pointerup', release);
  on('pointercancel', release);
  // `click` also covers keyboard activation.
  on('click', (e) => {
    if (closest(e, '.vn-button, .vn-window__btn, .vn-player__btn')) playRetroClick();
  });
  on('pointerover', (e) => {
    const sticker = closest(e, '.vn-sticker');
    if (sticker && !sticker.contains(e.relatedTarget as Node | null)) playStickerPeel();
  });
  on('animationstart', (e) => {
    if (e.animationName === 'vn-stamp') playStampThud();
  });
  return () => abort.abort();
}
