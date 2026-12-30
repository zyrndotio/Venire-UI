# venire-ui ✂️📼⭐

**Tape it down. Stick it on. Sign the guestbook.**

`venire-ui` is a UI kit for digital scrapbooks, zines and early-2000s web shrines: polaroids with corner tape, stickers that peel, windows you can drag around, hit counters, and sounds synthesized on the spot. It's plain CSS plus small TypeScript helpers, with **no runtime dependencies**. Your homepage is allowed to be weird.

- [Install](#install)
- [Quick start](#quick-start)
- [Components](#components)
- [Themes](#themes)
- [CSS custom properties](#css-custom-properties)
- [Animations](#animations)
- [Helpers](#typescript-helpers)
- [Sound](#sound)
- [React and Svelte](#react-and-svelte)

## Install

```bash
bun add venire-ui
# or
npm install venire-ui
```

| Import | What you get |
| --- | --- |
| `venire-ui` | DOM helpers, sound functions and types |
| `venire-ui/audio` | Sound engine only |
| `venire-ui/styles` | All the CSS: fonts, tokens, components, themes, animations |
| `venire-ui/fonts` | Fonts and `--vn-font-*` variables |
| `venire-ui/themes/<name>` | One theme's tokens and surfaces |
| `venire-ui/animations` | Keyframes and `.vn-anim-*` classes |
| `venire-ui/react` | React wrappers |
| `venire-ui/svelte` | Svelte wrappers |

## Quick start

### Vanilla HTML and CSS

No build step needed. Save this as `index.html`:

```html
<!doctype html>
<html lang="en" data-vn-theme="zine-cutout">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>my corner of the internet</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/venire-ui@0.1.0/dist/styles.css" />
</head>
<body class="vn-root">
  <figure class="vn-polaroid">
    <img src="photo.jpg" alt="Friends at the beach" />
    <figcaption class="vn-polaroid__caption">beach day</figcaption>
  </figure>

  <div class="vn-note vn-note--pinned">call me!!</div>

  <section class="vn-window">
    <div class="vn-window__bar">
      <span class="vn-window__title">about_me.txt</span>
      <span class="vn-window__controls">
        <button class="vn-window__btn" data-vn-action="min" aria-label="Minimize">_</button>
        <button class="vn-window__btn" data-vn-action="close" aria-label="Close">×</button>
      </span>
    </div>
    <div class="vn-window__body">hi! welcome!</div>
  </section>

  <span class="vn-sticker">100% HANDMADE</span>

  <script type="module">
    import { scatterElements, makeDraggable, initWindows, bindVnSounds }
      from 'https://cdn.jsdelivr.net/npm/venire-ui@0.1.0/dist/index.js';

    scatterElements();
    makeDraggable();
    initWindows();
    bindVnSounds();
  </script>
</body>
</html>
```

### TypeScript with a bundler

```ts
import 'venire-ui/styles';
import { setVnTheme, scatterElements, makeDraggable, initWindows, setVnCounter } from 'venire-ui';

document.body.classList.add('vn-root');
setVnTheme('web-shrine');
scatterElements('.vn-polaroid, .vn-note', 5);
setVnCounter('.vn-counter', 1337);

const stopDragging = makeDraggable('.vn-window, .vn-sticker');
const stopWindows = initWindows();
// Call stopDragging() and stopWindows() when you tear the page down.
```

Run the helpers after your elements are on the page.

## Components

| Component | Classes | Notes |
| --- | --- | --- |
| Page root | `.vn-root` | Opt-in base styles |
| Button | `.vn-button` | `aria-pressed="true"` shows the on state |
| Polaroid | `.vn-polaroid`, `__caption`, `__photo` | `__photo` stands in for an `<img>` |
| Sticky note | `.vn-note`, `--pinned` | Tape by default, push pin when pinned |
| Window | `.vn-window`, `__bar`, `__title`, `__controls`, `__btn`, `__body` | Buttons take `data-vn-action="min\|max\|close"` |
| Sticker | `.vn-sticker`, `--cut` | `--cut` outlines transparent art |
| 88×31 badge | `.vn-badge`, `--bevel`, `--double`, `--candy`, `--marquee`, `--blink` | Wrap text in a `<span>` for effects |
| Cassette player | `.vn-player`, `__deck`, `__reel`, `__lcd`, `__controls`, `__btn` | Add `.is-playing` to spin. Visual only: bring your own `<audio>` |
| Hit counter | `.vn-counter`, `__digit`, `--odometer` | Fill it with `setVnCounter()` |
| Guestbook | `.vn-guestbook`, `__field` | Styles a form; storage is up to you |
| Entry | `.vn-entry`, `__stamp`, `__name`, `__mood`, `__message` | One signed card |

```html
<section class="vn-player is-playing">
  <div class="vn-player__deck" aria-hidden="true">
    <span class="vn-player__reel"></span><span class="vn-player__reel"></span>
  </div>
  <div class="vn-player__lcd"><span>01. dial-up lullaby</span></div>
  <div class="vn-player__controls">
    <button class="vn-player__btn" aria-label="Pause">❚❚</button>
  </div>
</section>

<a class="vn-badge vn-badge--bevel vn-badge--marquee" href="#"><span>SIGN MY GB</span></a>
<div class="vn-counter"></div>

<article class="vn-entry">
  <span class="vn-entry__stamp">29 DEC</span>
  <span class="vn-entry__name">pixel_pal</span><span class="vn-entry__mood">cozy</span>
  <p class="vn-entry__message">love the page!!</p>
</article>
```

## Themes

Set `data-vn-theme` on `<html>`, or on any element to theme just that part. Sections can use different themes.

```html
<html data-vn-theme="diary-2003">
  <aside data-vn-theme="crt-phosphor" data-vn-crt="green">shh, secret terminal</aside>
</html>
```

```ts
setVnTheme('sticker-bomb');                               // whole page
setVnTheme('web-shrine', document.querySelector('aside')!); // one element
```

| Theme name | Vibe |
| --- | --- |
| `zine-cutout` | Construction paper, halftone dots, dashed scissor lines, hard shadows |
| `diary-2003` | Ruled notebook paper, gel-pen colors, washi tape |
| `web-shrine` | Starfield grid, beveled borders, neon links, glossy pills |
| `sticker-bomb` | Loud vinyl colors, fat white outlines, glossy highlights |
| `crt-phosphor` | Black terminal, glowing amber text, scanlines, curved bezel. `data-vn-crt="green"` for green |

## CSS custom properties

Override any of these in your own CSS. To beat a theme, target the themed element:

```css
[data-vn-theme='diary-2003'] { --vn-accent: #7b2ff7; }
```

### Color and surface

Defaults apply without a theme. Every theme redefines all of this table.

| Property | Default | Controls |
| --- | --- | --- |
| `--vn-bg` | `#f3f1ea` | Themed page background |
| `--vn-surface` | `#fffefa` | Panels, windows, buttons |
| `--vn-ink` | `#1d1b22` | Main text |
| `--vn-ink-soft` | `#55505f` | Secondary text, for your own styles |
| `--vn-accent` | `#d6246e` | Stickers, focus ring, details |
| `--vn-accent-2` | `#1f5fd1` | Second accent |
| `--vn-link` | `#1f5fd1` | Links inside `.vn-root` |
| `--vn-border-color` | `#1d1b22` | Component borders |
| `--vn-border-width` | `2px` | Border thickness |
| `--vn-border-style` | `solid` | `dashed`, `outset`, `double`… |
| `--vn-radius` | `2px` | Corners of buttons and windows |
| `--vn-shadow` | `4px 4px 0 rgb(29 27 34 / 0.85)` | Component shadow |
| `--vn-note-bg` | `#ffe66b` | Sticky notes and mood badges |
| `--vn-note-ink` | `#1d1b22` | Text on those |
| `--vn-tape` | `rgb(240 222 150 / 0.65)` | Tape strips |
| `--vn-title-bg` | `#1f5fd1` | Window title bar |
| `--vn-title-ink` | `#fff` | Title bar text |

### Type

| Property | Default stack starts with |
| --- | --- |
| `--vn-font-display` | Silkscreen |
| `--vn-font-hand` | Caveat, then Patrick Hand |
| `--vn-font-mono` | Space Mono, then VT323 |

### Motion and component knobs

| Property | Default | Controls |
| --- | --- | --- |
| `--vn-tilt` | `0deg` | Resting angle. Set it on the element itself; it does not inherit |
| `--vn-speed` | `1` | Speed multiplier for animations, badges and the player |
| `--vn-duration` | per animation | Base length for `.vn-anim-*` and badge effects |
| `--vn-fold` | `24px` | Size of a note's folded corner |
| `--vn-led` | `#ff4a3d` | Lit counter segments |
| `--vn-led-off` | `rgb(255 74 61 / 0.13)` | Unlit counter segments |
| `--vn-phosphor` | `#ffb52e` | `crt-phosphor` glow color |
| `--vn-seg-a` to `--vn-seg-g` | unlit | Internal: the seven counter segments, set by `data-vn-digit` |

## Animations

| Class | Effect | Default length | Repeats |
| --- | --- | --- | --- |
| `.vn-anim-peel` | 3D corner curl | `1.8s` | Forever |
| `.vn-anim-wiggle` | Stop-motion jitter | `0.6s` | Forever |
| `.vn-anim-stamp` | Slams down and overshoots | `0.45s` | Once |
| `.vn-anim-boing` | Squash and stretch | `0.8s` | Once |
| `.vn-anim-blink` | Hard on/off blink | `1s` | Forever |
| `.vn-anim-marquee` | Scrolls its child, pauses on hover | `12s` | Forever |

```html
<span class="vn-sticker vn-anim-wiggle" style="--vn-speed: 2; --vn-tilt: -6deg">NEW!!</span>
<div class="vn-anim-marquee"><span>★ welcome to my shrine ★</span></div>
```

Replay a one-shot with `playAnimation(element, 'stamp')`. Animations stop for visitors who prefer reduced motion. A running animation overrides the sticker's hover peel, since both use `transform`.

## TypeScript helpers

| Function | What it does |
| --- | --- |
| `setVnTheme(name, element?)` | Sets `data-vn-theme` (default `<html>`) |
| `scatterElements(target?, maxDeg = 4)` | Random tilt, for that hand-placed look |
| `makeDraggable(target?)` | Pointer and arrow-key dragging. Returns a cleanup |
| `initWindows(target?)` | Wires minimize, maximize, close. Returns a cleanup |
| `playAnimation(target, name)` | Restarts an animation |
| `triggerFeedback(target, options?)` | Animation, vibration where supported, optional sound |
| `setVnCounter(target, value, digits = 6)` | Renders a hit counter |

A `target` is a selector, an element or a list of elements. `setTheme`, `applyRandomTilt` and `initDraggables` are aliases for the first three. `VN_THEMES` lists the theme names.

## Sound

All synthesized with Web Audio. Zero audio files.

```ts
import { bindVnSounds, setVnAudioEnabled, playStampThud } from 'venire-ui/audio';

const unbind = bindVnSounds();   // wire up venire-ui elements, including later ones
setVnAudioEnabled(false);        // global mute
setVnAudioEnabled(true);
playStampThud();                 // or play one yourself
```

| Function | Sound | `bindVnSounds` plays it on |
| --- | --- | --- |
| `playPaperRustle()` | Papery noise burst | Pressing or dragging polaroids and notes |
| `playStickerPeel()` | Swept pop | Hovering stickers |
| `playRetroClick()` | Mechanical click | Buttons, window and player controls |
| `playStampThud()` | Low thump | `.vn-anim-stamp` starting |

`isVnAudioEnabled()` reads the mute state. Sound is enabled by default, so give visitors a mute switch. Browsers stay silent until a click, tap or key press. Using `triggerFeedback(..., { sound: true })` together with `bindVnSounds` plays twice.

## React and Svelte

Optional: vanilla users install neither. Import the styles once.

```tsx
import 'venire-ui/styles';
import { VnWindow, VnPolaroid, VnStickyNote, VnSticker, VnBadge } from 'venire-ui/react';

export default function Shrine() {
  return (
    <main className="vn-root" data-vn-theme="sticker-bomb">
      <VnWindow title="about_me.txt" movable>hi!</VnWindow>
      <VnPolaroid src="/cat.jpg" alt="My cat" caption="the boss" tilt={-3} />
      <VnStickyNote pinned>feed the cat</VnStickyNote>
      <VnSticker movable tilt={8}>COOL SITE</VnSticker>
      <VnBadge href="/links" border="bevel" effect="blink">LINKS</VnBadge>
    </main>
  );
}
```

```svelte
<script>
  import 'venire-ui/styles';
  import { VnWindow, VnSticker } from 'venire-ui/svelte';
</script>

<VnWindow title="about_me.txt" movable>hi!</VnWindow>
<VnSticker tilt={8}>COOL SITE</VnSticker>
```

| Wrapper | Own props (standard HTML attributes also pass through) |
| --- | --- |
| `VnWindow` | `title`, `movable`, `tilt`, `onClose` (Svelte: `onclose`) |
| `VnPolaroid` | `src`, `alt`, `caption`, `tilt` |
| `VnStickyNote` | `pinned`, `tilt` |
| `VnSticker` | `cut`, `movable`, `tilt` |
| `VnBadge` | `href`, `border`, `effect` |

React 18+ or Svelte 5+.

## Good to know

- Needs a modern browser (`rotate`/`translate` properties, `@property`, `color-mix()`).
- Fonts load from Google Fonts. For offline use or a strict content security policy, self-host them and override `--vn-font-*`.
- Working on the library itself: `bun install`, `bun run dev` for the playground, `bun run build`.

## License

MIT. Go make something interesting.
