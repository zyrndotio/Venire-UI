<script lang="ts">
  let { pinned = false, tilt, class: extra = '', style = '', children, ...rest }: Record<string, any> = $props();
</script>

<div {...rest} class="vn-note {extra}" class:vn-note--pinned={pinned} style="{tilt === undefined ? '' : `--vn-tilt:${tilt}deg;`}{style}">
  {@render children?.()}
</div>
