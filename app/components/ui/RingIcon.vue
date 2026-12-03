<!-- Kleine Ringzeichnung für den Lieblingsring (Kopfzeile, Auswahl). Eigene Linienzeichnung wie die Ringprofile:
     Schiene gold-400, Kontur ink (currentColor), Steine hell mit Kontur, Memoire bunt („Bunt ist unsere Lieblingsfarbe“).
     Dekorativ (aria-hidden) – der Name steht immer am Bedienelement. -->
<script setup lang="ts">
import type { LieblingsringId } from '~/composables/useLieblingsring'

const props = defineProps<{ typ: LieblingsringId }>()

const C = 16
// Ring als Fläche zwischen zwei Kreisen (evenodd)
const kreis = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const band = (cy: number, ra: number, ri: number) => kreis(C, cy, ra) + kreis(C, cy, ri)
const aufBogen = (cy: number, r: number, grad: number) => {
  const a = (grad - 90) * Math.PI / 180
  return { x: +(C + Math.cos(a) * r).toFixed(2), y: +(cy + Math.sin(a) * r).toFixed(2) }
}

const form = computed(() => {
  switch (props.typ) {
    case 'steine': return { cy: 18, ra: 10, ri: 7.2, steine: [-60, -30, 0, 30, 60].map(g => ({ ...aufBogen(18, 8.6, g), r: 1.05, farbe: 'var(--vg-paper-100)' })) }
    case 'verlobung': return { cy: 20, ra: 9, ri: 6.6, solitaer: true }
    case 'kordel': return { cy: 20, ra: 9.3, ri: 6.5, kordel: true, rund: true }
    case 'memoire': {
      const farben = ['#5fae7a', '#e06aa8', '#3b5fb5', '#c4202f', '#3fa9c9']
      const groesse = [1.2, 1.6, 2.1, 1.6, 1.2]
      return { cy: 19, ra: 9.6, ri: 6.9, steine: [-56, -28, 0, 28, 56].map((g, i) => ({ ...aufBogen(19, 8.25, g), r: groesse[i]!, farbe: farben[i]! })) }
    }
    case 'anhaenger': return { anhaenger: true }
    default: return { cy: 17, ra: 10.5, ri: 7.6 }
  }
})

// Kordel: kurze schräge Striche quer über die Schiene = zwei verdrehte Drähte
const kordelStriche = computed(() => {
  const f = form.value
  if (!('kordel' in f) || !('ra' in f)) return ''
  let d = ''
  for (let k = 0; k < 18; k++) {
    const g = k * 20 + 10
    if (Math.abs(((g + 180) % 360) - 180) < 22) continue   // oben sitzt die Fassung
    const i = aufBogen(f.cy, f.ri, g), a = aufBogen(f.cy, f.ra, g + 9)
    d += `M${i.x} ${i.y}L${a.x} ${a.y}`
  }
  return d
})
</script>

<template>
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
    <!-- Schiebeanhänger: Kette (V nach oben, hinter der Scheibe), Scheibe mit Struktur, rechts polierte Sichel mit Pavé -->
    <g v-if="'anhaenger' in form" stroke="currentColor">
      <path d="M12.6 14.4 7.5 2.5M19.4 14.4 24.5 2.5" stroke-width="1.1" stroke-dasharray="1.6 .9" />
      <circle cx="16" cy="20" r="9" fill="var(--vg-gold-400)" stroke-width="1.2" />
      <path d="M10 17.2l1.2.5.8-.7 1.3.4.6-.6M9.4 21.8l1.1-.3.7.6 1.2-.5.9.4M11 25.3l1-.6.9.4.8-.6M14.6 13.6l.6.9 1-.3M15.4 19.4l.8.7 1-.2M14.8 27.4l.9-.4" stroke-width=".45" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M20.5 12.2a9 9 0 0 1 0 15.6 20 20 0 0 0 0-15.6Z" fill="var(--vg-gold-100)" stroke-width=".9" stroke-linejoin="round" />
      <circle v-for="(w, i) in [-34, -17, 0, 17, 34]" :key="i" :cx="16 + Math.cos(w * Math.PI / 180) * 7.5" :cy="20 + Math.sin(w * Math.PI / 180) * 7.5" r=".62" fill="var(--vg-paper-100)" stroke-width=".4" />
    </g>
    <path v-if="'ra' in form" :d="band(form.cy, form.ra, form.ri)" fill="var(--vg-gold-400)" fill-rule="evenodd" stroke="currentColor" stroke-width="1.2" />
    <path v-if="kordelStriche" :d="kordelStriche" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
    <!-- Solitär von der Seite: Krappen + Brillant -->
    <g v-if="'solitaer' in form" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round">
      <path d="M13.4 11.6 11.8 7.3M18.6 11.6l1.6-4.3" stroke-linecap="round" />
      <path d="M12.3 4.6h7.4l2.3 2.7L16 12.6 10 7.3Z" fill="var(--vg-paper-100)" />
      <path d="M10 7.3h12M14.2 4.6 13.4 7.3 16 12.6l2.6-5.3-.8-2.7" stroke-width=".8" />
    </g>
    <!-- Solitär von oben: runder Stein in vier Krappen -->
    <g v-if="'rund' in form" stroke="currentColor" stroke-width="1.25">
      <circle cx="16" cy="8" r="3.6" fill="var(--vg-paper-100)" />
      <circle cx="16" cy="8" r="1.6" stroke-width=".8" />
      <circle v-for="w in [45, 135, 225, 315]" :key="w" :cx="16 + Math.cos(w * Math.PI / 180) * 3.6" :cy="8 + Math.sin(w * Math.PI / 180) * 3.6" r=".9" fill="var(--vg-gold-400)" stroke-width=".7" />
    </g>
    <circle v-for="(s, i) in ('steine' in form ? form.steine : [])" :key="i" :cx="s.x" :cy="s.y" :r="s.r" :fill="s.farbe" stroke="currentColor" stroke-width=".8" />
  </svg>
</template>
