<!-- Journal-Übersicht (Blog) – Aufbau übernommen aus dem Vitesse-Webshop (Vitesse: pages/blog/index.vue), Styling auf Vollgold-Tokens.
     Seitenleisten-CTA (vorher Shopify-Produktkarte) wird neu gebaut. -->
<script setup lang="ts">
const { data: posts } = await useAsyncData('journal-index-posts', () =>
  queryCollection('journal').order('date', 'DESC').all()
)

const toDate = (value?: string | Date) => {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}
const formattedDate = (value?: string | Date) => {
  const d = toDate(value)
  return d ? new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(d) : ''
}
const isoDate = (value?: string | Date) => toDate(value)?.toISOString()

const categoryLabel = (value?: string) => (value || '').trim() || 'Allgemein'

const latestPosts = computed(() => (posts.value || []).slice(0, 4))

const topCategories = computed(() => {
  const counts = new Map<string, number>()
  for (const post of posts.value || []) {
    const key = categoryLabel(post.category)
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
})

// Titel, Intro und SEO der Übersicht: content/journal.md
const { data: seite } = await useAsyncData('journal-seite', () => queryCollection('pages').path('/journal').first())
useSeiteSeo(seite)
</script>

<template>
  <div class="rr-page">
    <AppHeader />
    <main id="inhalt" tabindex="-1" class="bg-paper-100 px-[max(5vw,1rem)] pt-[calc(var(--vg-space-xl)+4rem)] pb-vg-xl text-ink">
      <div class="mx-auto max-w-[87.5rem]">
        <header class="mb-vg-l">
          <h1 class="text-[clamp(2.5rem,6vw,var(--vg-size-display-xl))] leading-none">{{ seite?.title || 'Journal' }}</h1>
          <p v-if="seite?.description" class="mt-vg-xs text-body-l">{{ seite.description }}</p>
        </header>

        <div class="grid grid-cols-1 gap-vg-l xl:grid-cols-[3fr_1fr]">
          <section class="grid grid-cols-1 content-start gap-x-vg-m gap-y-vg-l md:grid-cols-2" aria-label="Alle Beiträge">
            <NuxtLink
              v-for="post in posts || []"
              :key="post.path"
              :to="post.path"
              class="group block no-underline"
            >
              <div v-if="post.hero?.src" class="mb-vg-s overflow-hidden rounded bg-paper-200">
                <NuxtImg
                  class="block h-65 w-full object-cover transition-transform duration-600 group-hover:scale-103"
                  :src="post.hero.src"
                  :alt="post.hero.alt"
                  :style="{ objectPosition: post.hero.position }"
                  sizes="100vw md:50vw lg:520px"
                  width="520"
                  height="300"
                  loading="lazy"
                />
              </div>
              <p class="kicker text-mauve-700">{{ categoryLabel(post.category) }}</p>
              <h2 class="mt-vg-xs text-h2 leading-[1.1] text-ink transition-colors duration-300 group-hover:text-mauve-700">{{ post.title }}</h2>
              <p v-if="post.description" class="mt-vg-xs">{{ post.description }}</p>
              <time :datetime="isoDate(post.date)" class="mt-vg-xs block text-small text-muted">{{ formattedDate(post.date) }}</time>
            </NuxtLink>

            <p v-if="!(posts && posts.length)">Noch keine Beiträge.</p>
          </section>

          <aside>
            <div class="xl:sticky xl:top-35">
              <!-- Platzhalter: Seitenleisten-CTA (Termin/Produkt) wird neu gebaut -->
              <div class="rounded border border-hairline bg-white p-vg-m">
                <h2 class="kicker mb-vg-s leading-[1.4] text-muted">Neu veröffentlicht</h2>
                <NuxtLink
                  v-for="post in latestPosts"
                  :key="`latest-${post.path}`"
                  :to="post.path"
                  class="group/item mb-vg-s block border-b border-hairline pb-vg-s no-underline last-of-type:mb-0 last-of-type:border-b-0"
                >
                  <span class="block text-small font-semibold text-ink group-hover/item:text-mauve-700">{{ post.title }}</span>
                  <time :datetime="isoDate(post.date)" class="mt-1 block text-overline text-muted">{{ formattedDate(post.date) }}</time>
                </NuxtLink>

                <h2 class="kicker mt-vg-m mb-vg-s border-t border-hairline pt-vg-m leading-[1.4] text-muted">Kategorien</h2>
                <div v-for="[name, count] in topCategories" :key="`cat-${name}`" class="mb-vg-xs flex justify-between text-small text-muted">
                  <span>{{ name }}</span>
                  <span class="font-semibold text-ink">{{ count }}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
    <AppFooter />
  </div>
</template>
