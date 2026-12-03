<!-- Rahmen des Admin-Backends: helle Seitenleiste + Arbeitsfläche. Nur lokal (modules/admin.ts).
     Bewusst Werkzeug-Optik (eine Schrift, dicht, neutral) statt Marken-Look. Statusfarben sind interne Werkzeugfarben, nur hier definiert. -->
<script setup lang="ts">
defineProps<{ titel: string, unter?: string }>()
useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
const nav = [
  { to: '/admin', label: 'Übersicht', icon: '◫' },
  { to: '/admin/seo', label: 'Seiten & SEO', icon: '⌕' },
  { to: '/admin/medien', label: 'Medien', icon: '▦' },
  { to: '/admin/bewertungen', label: 'Bewertungen', icon: '★' }
]
</script>

<template>
  <div class="admin min-h-dvh bg-[#f4f3f1] text-[.875rem] leading-normal text-ink md:grid md:grid-cols-[14.5rem_1fr]">
    <aside class="flex flex-col border-b border-hairline bg-white px-3 py-4 md:sticky md:top-0 md:h-dvh md:border-r md:border-b-0">
      <div class="flex items-center gap-2 px-2 pb-4">
        <span class="grid size-7 place-items-center rounded bg-ink text-[.8rem] font-semibold text-paper-100">V</span>
        <span class="leading-tight"><b class="block">Vollgold</b><span class="text-[.75rem] text-muted">Backend · lokal</span></span>
      </div>
      <nav class="grid gap-0.5">
        <NuxtLink
          v-for="n in nav" :key="n.to" :to="n.to"
          class="flex items-center gap-2.5 rounded px-2 py-1.5 text-ink no-underline hover:bg-[#f0eeeb]"
          exact-active-class="bg-[#ebe8e4] font-semibold"
        ><span class="w-4 text-center text-muted" aria-hidden="true">{{ n.icon }}</span>{{ n.label }}</NuxtLink>
        <span class="flex items-center gap-2.5 px-2 py-1.5 text-muted/70"><span class="w-4 text-center" aria-hidden="true">#</span>Keywords <span class="ml-auto rounded bg-[#f0eeeb] px-1.5 text-[.65rem]">bald</span></span>
      </nav>
      <div class="mt-auto border-t border-hairline pt-3"><AdminVersion kompakt /></div>
      <div class="mt-3 grid gap-0.5 border-t border-hairline pt-3 text-[.8rem]">
        <NuxtLink to="/" target="_blank" class="rounded px-2 py-1 text-muted no-underline hover:bg-[#f0eeeb] hover:text-ink">Website ↗</NuxtLink>
        <a href="/_studio" target="_blank" class="rounded px-2 py-1 text-muted no-underline hover:bg-[#f0eeeb] hover:text-ink">Nuxt Studio ↗</a>
        <NuxtLink to="/styleguide" target="_blank" class="rounded px-2 py-1 text-muted no-underline hover:bg-[#f0eeeb] hover:text-ink">Styleguide ↗</NuxtLink>
      </div>
    </aside>
    <main class="min-w-0 px-5 py-6 md:px-8">
      <header class="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-[1.5rem] leading-tight">{{ titel }}</h1>
          <p v-if="unter" class="mt-1 max-w-[52rem] text-muted">{{ unter }}</p>
        </div>
        <slot name="aktionen" />
      </header>
      <slot />
    </main>
  </div>
</template>

<style>
.admin { --ok: #2f7a45; --warn: #a8660b; --err: #b3261e; }
/* Seiten-Typo (Display-Serife für h1/h2) hier aus: Werkzeug in einer Schrift */
.admin h1, .admin h2, .admin h3 { font-family: var(--vg-font-sans); font-weight: 600; letter-spacing: -.01em; text-wrap: balance }
.admin p { color: inherit }
.admin .karte { background: #fff; border: 1px solid var(--vg-hairline); border-radius: .375rem }
</style>
