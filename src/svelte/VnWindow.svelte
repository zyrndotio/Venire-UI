<script lang="ts">
  import { initWindows, makeDraggable } from '../index.js';
  let { title, movable = false, tilt, onclose, class: extra = '', style = '', children, ...rest }: Record<string, any> = $props();
  let el: HTMLElement;
  $effect(() => initWindows(el));
  $effect(() => (movable ? makeDraggable(el) : undefined));
</script>

<section {...rest} bind:this={el} class="vn-window {extra}" style="{tilt === undefined ? '' : `--vn-tilt:${tilt}deg;`}{style}">
  <div class="vn-window__bar">
    <span class="vn-window__title">{title}</span>
    <span class="vn-window__controls">
      <button type="button" class="vn-window__btn" data-vn-action="min" aria-label="Minimize">_</button>
      <button type="button" class="vn-window__btn" data-vn-action="max" aria-label="Maximize">□</button>
      <button type="button" class="vn-window__btn" data-vn-action="close" aria-label="Close" onclick={onclose}>×</button>
    </span>
  </div>
  <div class="vn-window__body">{@render children?.()}</div>
</section>
