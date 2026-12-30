<script lang="ts">
  let { href, border, effect, class: extra = '', children, ...rest }: Record<string, any> = $props();
  let classes = $derived(['vn-badge', border && `vn-badge--${border}`, effect && `vn-badge--${effect}`, extra].filter(Boolean).join(' '));
</script>

<svelte:element this={href ? 'a' : 'span'} {...rest} {href} class={classes}>
  <span>{@render children?.()}</span>
</svelte:element>
