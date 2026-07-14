<script setup lang="ts">
const { data: home } = await useAsyncData('home', () =>
  queryCollection('home').first()
)
</script>

<template>
  <div v-if="home">
    <HeroSplitSection
      :headline="home.hero.headline"
      :subline="home.hero.subline"
      :image="home.hero.image"
    />
  </div>
</template>
