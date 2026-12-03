// Wischspur (horizontal scrollender Bereich, z. B. Karten mobil): Nur wenn sie wirklich seitlich scrollt, wird sie fokussierbar
// (tabindex 0) – dann lässt sie sich per Tastatur mit den Pfeiltasten scrollen (WCAG 2.1.1). Steht sie als Raster (Desktop), gibt es keinen leeren Tab-Stopp.
// Das Element braucht dazu einen Namen (aria-label) und einen sichtbaren Fokusring.
export function useWischspur(el: Ref<HTMLElement | null>) {
  let ro: ResizeObserver | undefined
  onMounted(() => {
    const e = el.value
    if (!e) return
    const pruefen = () => {
      if (e.scrollWidth > e.clientWidth + 1) e.setAttribute('tabindex', '0')
      else e.removeAttribute('tabindex')
    }
    ro = new ResizeObserver(pruefen)
    ro.observe(e)
    pruefen()
  })
  onBeforeUnmount(() => ro?.disconnect())
}
