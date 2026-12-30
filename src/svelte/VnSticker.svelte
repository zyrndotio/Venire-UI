<script lang="ts">
  import { makeDraggable } from '../index.js';
  let { cut = false, movable = false, tilt, class: extra = '', style = '', children, ...rest }: Record<string, any> = $props();
  let el: HTMLElement;
  $effect(() => (movable ? makeDraggable(el) : undefined));
</script>

<span {...rest} bind:this={el} class="vn-sticker {extra}" class:vn-sticker--cut={cut} style="{tilt === undefined ? '' : `--vn-tilt:${tilt}deg;`}{style}">
  {@render children?.()}
</span>
