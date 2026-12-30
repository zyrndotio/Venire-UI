<script lang="ts">
  let { src, alt, caption = '', tilt, class: extra = '', style = '', children, ...rest }: Record<string, any> = $props();
</script>

<figure {...rest} class="vn-polaroid {extra}" style="{tilt === undefined ? '' : `--vn-tilt:${tilt}deg;`}{style}">
  <img {src} {alt} />
  <figcaption class="vn-polaroid__caption">{caption}</figcaption>
  {@render children?.()}
</figure>
