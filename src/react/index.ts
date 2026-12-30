import { createElement as h, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { initWindows, makeDraggable } from '../index.js';

type Div = HTMLAttributes<HTMLElement>;
interface Common extends Div {
  /** Resting angle in degrees. */
  tilt?: number;
}

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');
const tilted = (style: CSSProperties | undefined, tilt?: number) =>
  tilt === undefined ? style : ({ '--vn-tilt': `${tilt}deg`, ...style } as CSSProperties);

function useMovable(movable: boolean) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (movable && ref.current ? makeDraggable(ref.current) : undefined), [movable]);
  return ref;
}

export interface VnWindowProps extends Omit<Common, 'title'> {
  title: ReactNode;
  movable?: boolean;
  onClose?: () => void;
}
export const VnWindow = forwardRef<HTMLElement, VnWindowProps>(function VnWindow(
  { title, movable = false, onClose, tilt, style, className, children, ...rest }, forwarded,
) {
  const ref = useMovable(movable);
  useImperativeHandle(forwarded, () => ref.current!, [ref]);
  useEffect(() => (ref.current ? initWindows(ref.current) : undefined), [ref]);
  const button = (action: string, label: string, glyph: string, onClick?: () => void) =>
    h('button', { type: 'button', className: 'vn-window__btn', 'data-vn-action': action, 'aria-label': label, onClick }, glyph);
  return h('section', { ...rest, ref, className: cx('vn-window', className), style: tilted(style, tilt) },
    h('div', { className: 'vn-window__bar' },
      h('span', { className: 'vn-window__title' }, title),
      h('span', { className: 'vn-window__controls' },
        button('min', 'Minimize', '_'), button('max', 'Maximize', '□'), button('close', 'Close', '×', onClose))),
    h('div', { className: 'vn-window__body' }, children));
});

export interface VnPolaroidProps extends Common {
  src: string;
  alt: string;
  caption?: ReactNode;
}
export const VnPolaroid = forwardRef<HTMLElement, VnPolaroidProps>(function VnPolaroid(
  { src, alt, caption, tilt, style, className, children, ...rest }, ref,
) {
  return h('figure', { ...rest, ref, className: cx('vn-polaroid', className), style: tilted(style, tilt) },
    h('img', { src, alt }),
    h('figcaption', { className: 'vn-polaroid__caption' }, caption),
    children);
});

export interface VnStickyNoteProps extends Common {
  pinned?: boolean;
}
export const VnStickyNote = forwardRef<HTMLDivElement, VnStickyNoteProps>(function VnStickyNote(
  { pinned, tilt, style, className, ...rest }, ref,
) {
  return h('div', { ...rest, ref, className: cx('vn-note', pinned && 'vn-note--pinned', className), style: tilted(style, tilt) });
});

export interface VnStickerProps extends Common {
  cut?: boolean;
  movable?: boolean;
}
export const VnSticker = forwardRef<HTMLElement, VnStickerProps>(function VnSticker(
  { cut, movable = false, tilt, style, className, ...rest }, forwarded,
) {
  const ref = useMovable(movable);
  useImperativeHandle(forwarded, () => ref.current!, [ref]);
  return h('span', { ...rest, ref, className: cx('vn-sticker', cut && 'vn-sticker--cut', className), style: tilted(style, tilt) });
});

export interface VnBadgeProps extends Div {
  href?: string;
  border?: 'bevel' | 'double' | 'candy';
  effect?: 'marquee' | 'blink';
}
export const VnBadge = forwardRef<HTMLElement, VnBadgeProps>(function VnBadge(
  { href, border, effect, className, children, ...rest }, ref,
) {
  return h(href ? 'a' : 'span',
    { ...rest, ref, href, className: cx('vn-badge', border && `vn-badge--${border}`, effect && `vn-badge--${effect}`, className) },
    h('span', null, children));
});
