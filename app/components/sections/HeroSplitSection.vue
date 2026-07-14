<script setup lang="ts">
withDefaults(
  defineProps<{
    headline: string
    subline: string
    image?: string
  }>(),
  {
    image: undefined
  }
)
</script>

<template>
  <section
    class="flex flex-col gap-8 px-4 py-12 sm:flex-row sm:items-center sm:gap-12 sm:px-6 sm:py-16 md:px-8 md:py-24"
  >
    <div class="flex flex-1 flex-col gap-4 sm:gap-6">
      <h1
        class="text-3xl font-bold leading-tight text-[var(--color-foreground)] sm:text-4xl md:text-5xl"
      >
        {{ headline }}
      </h1>
      <p class="text-base text-[var(--color-neutral-600)] sm:text-lg">
        {{ subline }}
      </p>
      <div v-if="$slots.actions" class="flex flex-col gap-3 sm:flex-row">
        <slot name="actions" />
      </div>
    </div>

    <div v-if="image" class="flex-1">
      <img
        :src="image"
        :alt="headline"
        class="w-full rounded-lg object-cover"
      >
    </div>
  </section>
</template>
