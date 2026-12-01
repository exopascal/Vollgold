<!-- Textlink mit Goldlinie (`goldlinie` in main.css). Mit `href` ein <a>, sonst ein <button>. -->
<script setup lang="ts">
defineProps<{ href?: string }>()
</script>

<template>
  <component
    :is="href ? 'a' : 'button'" :href="href" :type="href ? undefined : 'button'"
    class="goldlinie cursor-pointer justify-self-start pb-[3px] font-semibold text-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
  >
    <slot />
  </component>
</template>
