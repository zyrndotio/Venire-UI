import type { Component, Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

type Base = HTMLAttributes<HTMLElement> & { children?: Snippet };
type Tilted = Base & { tilt?: number };

export declare const VnWindow: Component<Omit<Tilted, 'title'> & { title: string; movable?: boolean; onclose?: () => void }>;
export declare const VnPolaroid: Component<Tilted & { src: string; alt: string; caption?: string }>;
export declare const VnStickyNote: Component<Tilted & { pinned?: boolean }>;
export declare const VnSticker: Component<Tilted & { cut?: boolean; movable?: boolean }>;
export declare const VnBadge: Component<Base & { href?: string; border?: 'bevel' | 'double' | 'candy'; effect?: 'marquee' | 'blink' }>;
