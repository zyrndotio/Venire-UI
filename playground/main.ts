import '../src/index.css';
import {
  VN_THEMES, bindVnSounds, initWindows, setVnAudioEnabled, setVnCounter, makeDraggable, playAnimation, scatterElements, setVnTheme, triggerFeedback,
} from '../src/index';

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

function button(parent: HTMLElement, label: string, onClick: (el: HTMLButtonElement) => void) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'vn-button';
  el.textContent = label;
  el.addEventListener('click', () => onClick(el));
  parent.append(el);
  return el;
}

// Capture clean markup before the helpers add inline styles.
const snippets = Array.from(document.querySelectorAll<HTMLElement>('[data-snippet]'), (el) => {
  const clone = el.cloneNode(true) as HTMLElement;
  clone.removeAttribute('data-snippet');
  return { name: el.dataset.snippet!, html: clone.outerHTML.replace(/\n {6}/g, '\n') };
});

const themeButtons = VN_THEMES.map((theme) =>
  button($('#themes'), theme, () => select(theme)),
);
function select(theme: string) {
  setVnTheme(theme);
  themeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === theme)));
}
select('zine-cutout');

initWindows();
makeDraggable('.vn-demo-desk :is(.vn-window, .vn-sticker, .vn-polaroid, .vn-note)');
scatterElements('.vn-demo-desk > *', 3);

const target = $('#target');
const animations = ['peel', 'wiggle', 'stamp', 'boing', 'blink'] as const;
for (const name of animations) {
  button($('#anims'), name, () => {
    target.classList.remove(...animations.map((a) => `vn-anim-${a}`));
    if (name === 'stamp' || name === 'boing') {
      triggerFeedback(target, { animation: name });
    } else {
      playAnimation(target, name);
    }
  });
}
button($('#anims'), 'stop', () => target.classList.remove(...animations.map((a) => `vn-anim-${a}`)));

$<HTMLInputElement>('#speed').addEventListener('input', (e) => {
  target.style.setProperty('--vn-speed', (e.target as HTMLInputElement).value);
});
$<HTMLInputElement>('#tilt').addEventListener('input', (e) => {
  target.style.setProperty('--vn-tilt', `${(e.target as HTMLInputElement).value}deg`);
});
$('#scatter').addEventListener('click', () => scatterElements('.vn-demo-desk > *', 8));
$('#restore').addEventListener('click', () => { $('.vn-window').hidden = false; });

setVnAudioEnabled(false);
bindVnSounds();
$<HTMLInputElement>('#sound').addEventListener('change', (e) => {
  setVnAudioEnabled((e.target as HTMLInputElement).checked);
});
$<HTMLInputElement>('#green').addEventListener('change', (e) => {
  document.documentElement.toggleAttribute('data-vn-crt', false);
  if ((e.target as HTMLInputElement).checked) document.documentElement.setAttribute('data-vn-crt', 'green');
});

const tracks = ['01. dial-up lullaby', '02. glitter gel pen', '03. burned CD for you'];
let track = 0;
const player = $('.vn-player');
player.addEventListener('click', (e) => {
  const control = (e.target as Element).closest<HTMLButtonElement>('.vn-player__btn');
  if (!control) return;
  if (control.dataset.track) {
    track = (track + Number(control.dataset.track) + tracks.length) % tracks.length;
    $('.vn-player__lcd > span').textContent = tracks[track]!;
    return;
  }
  const playing = player.classList.toggle('is-playing');
  control.setAttribute('aria-pressed', String(playing));
  control.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  control.textContent = playing ? '❚❚' : '▶';
});

let visitors = 1337;
const count = () => setVnCounter('.vn-counter', visitors);
count();

$<HTMLFormElement>('#guestbook').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  const data = new FormData(form);
  const entry = $('.vn-entry').cloneNode(true) as HTMLElement;
  entry.removeAttribute('data-snippet');
  const fill = (part: string, text: string) => { entry.querySelector(`.vn-entry__${part}`)!.textContent = text; };
  fill('stamp', new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase());
  fill('name', String(data.get('who')));
  fill('mood', String(data.get('mood')));
  fill('message', String(data.get('message')));
  entry.classList.add('vn-anim-stamp');
  $('#entries').prepend(entry);
  visitors += 1;
  count();
  form.reset();
});

for (const { name, html } of snippets) {
  button($('#snippets'), name, async () => {
    $('#code').textContent = html;
    try {
      await navigator.clipboard.writeText(html);
      $('#status').textContent = `${name} HTML copied.`;
    } catch {
      $('#status').textContent = 'Copy was blocked. Select the code above and copy it manually.';
    }
  });
}
