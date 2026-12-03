// Seitenübergang „Ring-Dreh“: Verbindung zwischen <NuxtPage> (app.vue) und der Blende (RingUebergang.client.vue).
// Ablauf: alte Seite blendet in Quarz, der Ehering aus der Ring-Reise dreht sich einmal → Seitenwechsel + Scroll nach oben verdeckt → neue Seite blendet ein.
// „Bewegung reduzieren“ oder Blende nicht bereit: Seite wechselt sofort, ohne Blende.
import type { TransitionProps } from 'vue'

type Blende = { schliessen: () => Promise<void>, oeffnen: () => void }
let blende: Blende | null = null

export function registriereRingBlende(b: Blende | null) { blende = b }

const ruhig = () => import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useRingUebergang(): TransitionProps {
  return {
    mode: 'out-in',
    css: false,
    // Alte Seite: erst verdecken, dann darf Vue sie abbauen
    onLeave(_el, done) {
      if (!blende || ruhig()) return done()
      blende.schliessen().then(done)
    },
    // Neue Seite: sofort fertig melden – Nuxt scrollt erst nach Ende des Übergangs (router.options: transitionPromise).
    // Die Blende öffnet sich danach selbst, ihre Bewegung hängt nicht mehr an Vue.
    onEnter(_el, done) {
      done()
      blende?.oeffnen()
    }
  }
}
