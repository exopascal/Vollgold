// SEO-Meta einer Seite aus dem `seo`-Block (content.config.ts). Leere Felder fallen auf title/description/hero der Seite zurück.
// Dieselbe Rückfall-Logik nutzt das Admin-Backend (admin/utils.ts → effektivSeo), damit die Übersicht zeigt, was Google wirklich sieht.
type SeoQuelle = {
  title?: string, description?: string, hero?: { src?: string },
  seo?: { title?: string, description?: string, bild?: string, noindex?: boolean }
} | null | undefined

export function useSeiteSeo(doc: MaybeRefOrGetter<SeoQuelle>, opts: { ogType?: 'website' | 'article' } = {}) {
  const d = () => toValue(doc)
  useSeoMeta({
    title: () => d()?.seo?.title || d()?.title,
    description: () => d()?.seo?.description || d()?.description,
    ogTitle: () => d()?.seo?.title || d()?.title,
    ogDescription: () => d()?.seo?.description || d()?.description,
    ogImage: () => d()?.seo?.bild || d()?.hero?.src,
    ogType: opts.ogType || 'website',
    robots: () => d()?.seo?.noindex ? 'noindex, follow' : undefined
  })
}
