<!-- Button laut docs/styleguide/components/Button.md: primär = Schiefer, sekundär (`ghost`) = Kontur. `hell`: Kontur in Weiß für dunkle Untergründe (Hero-Video). Mit `href` ein <a>, sonst ein <button>. -->
<script setup lang="ts">
defineProps<{ href?: string, ghost?: boolean, hell?: boolean }>()
</script>

<template>
  <component
    :is="href ? linkTag(href) : 'button'" :href="href" :type="href ? undefined : 'button'"
    class="inline-flex min-h-11 items-center justify-self-start rounded px-6 py-3 font-semibold no-underline transition-[background-color,color] duration-300 focus-visible:shadow-[0_0_0_2px_var(--vg-paper-100)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    :class="ghost ? (hell ? 'border border-white bg-transparent text-white hover:bg-white hover:text-ink' : 'border border-ink bg-transparent text-ink hover:bg-ink hover:text-paper-100') : 'bg-ink text-paper-100 hover:bg-mauve-300 hover:text-ink'"
  >
    <slot />
  </component>
</template>
