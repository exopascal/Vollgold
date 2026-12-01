<!-- Blog-Artikel – Aufbau und Rendering übernommen aus dem Vitesse-Webshop (pages/blog/[slug].vue),
     Styling mit Tailwind; der Markdown-Text bekommt die Utility `artikel` (main.css). Neu zu bauen: Schema (nuxt-schema-org), interne Verlinkung (related), Seitenleisten-CTA. -->
<script setup lang="ts">
const route = useRoute()
const slug = route.params.slug as string

const { data: post } = await useAsyncData(`blog-${slug}`, () =>
  queryCollection('blog').path(`/blog/${slug}`).first()
)

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Beitrag nicht gefunden', fatal: true })
}

// Übergangslösung bis zur internen Verlinkung: die neuesten Beiträge
const { data: relatedPosts } = await useAsyncData(`blog-related-${slug}`, async () => {
  const all = await queryCollection('blog').order('date', 'DESC').all()
  return all.filter((entry) => entry.path !== `/blog/${slug}`).slice(0, 4)
})

const toDate = (value?: string | Date) => {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}
const publishedDate = computed(() => {
  const date = toDate(post.value?.date)
  return date ? new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(date) : null
})
const publishedDateISO = computed(() => toDate(post.value?.date)?.toISOString())

const tocLinks = computed(() => (post.value?.body?.toc?.links || []) as Array<{ id: string; text: string }>)

useSeoMeta({
  title: post.value.title,
  description: post.value.description,
  ogTitle: post.value.title,
  ogDescription: post.value.description,
  ogType: 'article',
  ogImage: post.value.hero?.src
})
</script>

<template>
  <div class="rr-page">
    <AppHeader />
    <!-- pt: Platz für die fixierte Kopfzeile -->
    <main id="inhalt" class="bg-paper-100 px-[max(5vw,1rem)] pt-[calc(var(--vg-space-xl)+4rem)] pb-vg-xl text-ink">
      <article class="mx-auto max-w-[68.75rem]">
        <nav class="flex items-center gap-vg-xs text-small text-muted" aria-label="Brotkrumen">
          <NuxtLink to="/blog" class="no-underline hover:text-mauve-700">Journal</NuxtLink>
          <span aria-hidden="true">›</span>
          <span class="truncate text-ink">{{ post?.title }}</span>
        </nav>

        <header class="mt-vg-m border-b border-hairline pb-vg-l">
          <p v-if="post?.subhead" class="kicker text-mauve-700">{{ post.subhead }}</p>
          <h1 class="mt-vg-xs text-[clamp(2.25rem,5vw,var(--vg-size-display-l))] leading-[1.05] text-ink">{{ post?.title }}</h1>
          <p v-if="post?.description" class="mt-vg-s max-w-[48rem] text-body-l">{{ post.description }}</p>
          <p v-if="post?.headerHighlight" class="mt-vg-s max-w-[48rem] text-body-l">
            <strong>{{ post.headerHighlight }}</strong>
          </p>
          <div class="mt-vg-m flex flex-wrap gap-vg-m text-small text-muted">
            <span class="font-semibold text-ink">Goldschmiede Vollgold</span>
            <time v-if="publishedDate" :datetime="publishedDateISO">{{ publishedDate }}</time>
          </div>
        </header>

        <figure v-if="post?.hero?.src" class="mt-vg-l overflow-hidden rounded bg-paper-200">
          <NuxtImg
            class="block h-auto max-h-[33.75rem] w-full object-cover"
            :src="post.hero.src"
            :alt="post.hero.alt"
            :style="{ objectPosition: post.hero.position }"
            sizes="100vw lg:1100px"
            width="1100"
            height="540"
          />
          <figcaption v-if="post.hero.credit" class="py-vg-xs text-right text-small text-muted">{{ post.hero.credit }}</figcaption>
        </figure>

        <section v-if="tocLinks.length" class="mt-vg-m rounded border border-hairline bg-white p-vg-m" aria-label="Kapitelübersicht">
          <h2 class="kicker leading-[1.4] text-muted">In diesem Artikel</h2>
          <ul class="mt-vg-s grid gap-vg-xs">
            <li v-for="link in tocLinks" :key="link.id">
              <a :href="`#${link.id}`" class="text-ink no-underline underline-offset-4 hover:text-mauve-700 hover:underline">{{ link.text }}</a>
            </li>
          </ul>
        </section>

        <div class="mt-vg-l grid grid-cols-1 gap-vg-l xl:grid-cols-[3fr_2fr]">
          <ContentRenderer v-if="post" :value="post" class="artikel" />

          <aside>
            <div class="xl:sticky xl:top-35">
              <!-- Platzhalter: Seitenleisten-CTA (Termin/Produkt) wird neu gebaut -->
              <div v-if="relatedPosts?.length" class="border-t border-ink">
                <p class="kicker py-vg-s text-muted">Weitere Beiträge</p>
                <NuxtLink
                  v-for="entry in relatedPosts"
                  :key="entry.path"
                  :to="entry.path"
                  class="block border-t border-hairline py-vg-s font-display text-[1.5rem] leading-[1.15] text-ink no-underline hover:text-mauve-700"
                >
                  {{ entry.title }}
                </NuxtLink>
              </div>
            </div>
          </aside>
        </div>
      </article>
    </main>
    <AppFooter />
  </div>
</template>
