<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description?: string
    image?: string
  }>(),
  {
    description: undefined,
    image: undefined
  }
)
</script>

<template>
  <article
    class="flex flex-col gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:gap-4 sm:p-6"
  >
    <img
      v-if="image"
      :src="image"
      :alt="title"
      class="aspect-video w-full rounded-md object-cover"
    >
    <div class="flex flex-col gap-1 sm:gap-2">
      <h3 class="text-lg font-semibold text-[var(--color-foreground)] sm:text-xl">
        {{ title }}
      </h3>
      <p v-if="description" class="text-sm text-[var(--color-neutral-600)] sm:text-base">
        {{ description }}
      </p>
    </div>
    <div v-if="$slots.default" class="mt-1">
      <slot />
    </div>
  </article>
</template>
