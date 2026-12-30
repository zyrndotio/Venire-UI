import { playRetroClick, playStampThud } from './audio.js';

export * from './audio.js';

export const VN_THEMES = ['zine-cutout', 'diary-2003', 'web-shrine', 'sticker-bomb', 'crt-phosphor'] as const;
export type VnTheme = (typeof VN_THEMES)[number];
export type VnCleanup = () => void;
/** A CSS selector, one element, or a list of elements. */
export type VnTarget = string | Element | Iterable<Element>;

function resolve(target: VnTarget): HTMLElement[] {
  if (typeof document === 'undefined') return [];
  if (typeof target === 'string') return Array.from(document.querySelectorAll<HTMLElement>(target));
  return (target instanceof Element ? [target] : Array.from(target)) as HTMLElement[];
}

/** Sets `data-vn-theme` on the target (default: <html>). Custom theme names are allowed. */
export function setVnTheme(theme: VnTheme | (string & {}), target?: Element): void {
  const el = target ?? (typeof document === 'undefined' ? undefined : document.documentElement);
  el?.setAttribute('data-vn-theme', theme);
}

/** Gives each match a random `--vn-tilt` between -maxDeg and +maxDeg. */
export function scatterElements(target: VnTarget = '.vn-polaroid, .vn-note, .vn-sticker', maxDeg = 4): void {
  for (const el of resolve(target)) {
    el.style.setProperty('--vn-tilt', `${((Math.random() * 2 - 1) * maxDeg).toFixed(2)}deg`);
  }
}

let topLayer = 10;

/**
 * Pointer and arrow-key dragging. Windows drag by their title bar.
 * Returns a function that removes every listener it added.
 */
export function makeDraggable(target: VnTarget = '.vn-window, .vn-sticker'): VnCleanup {
  const cleanups = resolve(target).map((el) => {
    const handle = el.querySelector<HTMLElement>(':scope > .vn-window__bar') ?? el;
    const previous = { touchAction: handle.style.touchAction, cursor: handle.style.cursor, tab: el.getAttribute('tabindex') };
    let drag: { id: number; dx: number; dy: number } | null = null;

    const position = () => ({ x: Number(el.dataset.vnX ?? 0), y: Number(el.dataset.vnY ?? 0) });
    const moveTo = (x: number, y: number) => {
      el.dataset.vnX = String(x);
      el.dataset.vnY = String(y);
      el.style.translate = `${x}px ${y}px`;
    };
    const raise = () => {
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.style.zIndex = String(++topLayer);
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest('button, a, input, select, textarea')) return;
      const { x, y } = position();
      drag = { id: e.pointerId, dx: e.clientX - x, dy: e.clientY - y };
      handle.setPointerCapture(e.pointerId);
      handle.style.cursor = 'grabbing';
      raise();
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (drag?.id === e.pointerId) moveTo(e.clientX - drag.dx, e.clientY - drag.dy);
    };
    const up = () => {
      drag = null;
      handle.style.cursor = 'grab';
    };
    const key = (e: KeyboardEvent) => {
      if (e.target !== el) return;
      const step = e.shiftKey ? 40 : 10;
      const delta: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
      };
      const d = delta[e.key];
      if (!d) return;
      e.preventDefault();
      raise();
      moveTo(position().x + d[0], position().y + d[1]);
    };

    handle.style.touchAction = 'none';
    handle.style.cursor = 'grab';
    if (previous.tab === null) el.tabIndex = 0;
    handle.addEventListener('pointerdown', down);
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
    el.addEventListener('keydown', key);

    return () => {
      handle.removeEventListener('pointerdown', down);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      el.removeEventListener('keydown', key);
      handle.style.touchAction = previous.touchAction;
      handle.style.cursor = previous.cursor;
      if (previous.tab === null) el.removeAttribute('tabindex');
    };
  });
  return () => cleanups.forEach((fn) => fn());
}

/** Wires `data-vn-action="min|max|close"` buttons inside each window. */
export function initWindows(target: VnTarget = '.vn-window'): VnCleanup {
  const cleanups = resolve(target).map((win) => {
    const click = (e: Event) => {
      const action = (e.target as Element).closest<HTMLElement>('[data-vn-action]')?.dataset.vnAction;
      if (action === 'min') win.toggleAttribute('data-vn-minimized');
      if (action === 'max') win.toggleAttribute('data-vn-maximized');
      if (action === 'close') win.hidden = true;
    };
    win.addEventListener('click', click);
    return () => win.removeEventListener('click', click);
  });
  return () => cleanups.forEach((fn) => fn());
}

/** Restarts a one-shot animation, such as 'stamp' or 'boing'. */
export function playAnimation(target: VnTarget, name: 'peel' | 'wiggle' | 'stamp' | 'boing' | 'blink'): void {
  for (const el of resolve(target)) {
    el.classList.remove(`vn-anim-${name}`);
    void el.offsetWidth; // force reflow so the animation starts again
    el.classList.add(`vn-anim-${name}`);
  }
}

export interface VnFeedbackOptions {
  animation?: 'stamp' | 'boing';
  /** Vibration length in ms, where the device supports it. 0 disables. */
  haptic?: number;
  /** Play a short synthesized click. Off by default. */
  sound?: boolean;
}

/** Visual, haptic and optional sound response. Call it from a user gesture. */
export function triggerFeedback(target: VnTarget, options: VnFeedbackOptions = {}): void {
  const { animation = 'stamp', haptic = 12, sound = false } = options;
  playAnimation(target, animation);
  if (typeof window === 'undefined') return;
  if (haptic > 0) navigator.vibrate?.(haptic);
  if (sound) (animation === 'stamp' ? playStampThud : playRetroClick)();
}

/** Renders a number into a `.vn-counter`, zero-padded to `digits` places. */
export function setVnCounter(target: VnTarget, value: number, digits = 6): void {
  const text = String(Math.max(0, Math.floor(value))).padStart(digits, '0');
  for (const el of resolve(target)) {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `${Number(text)} visitors`);
    el.replaceChildren(
      ...Array.from(text, (digit) => {
        const cell = document.createElement('span');
        cell.className = 'vn-counter__digit';
        cell.setAttribute('aria-hidden', 'true');
        cell.dataset.vnDigit = digit;
        return cell;
      }),
    );
  }
}

/* Aliases matching the shorter names. */
export const setTheme = setVnTheme;
export const applyRandomTilt = scatterElements;
export const initDraggables = makeDraggable;
