<!-- Versionsstand (Git): Ist der aktuelle Stand auf GitHub, oder liegen Änderungen vor, die noch gepusht werden müssen?
     `kompakt` = Zeile für die Seitenleiste, sonst Karte mit Details (Übersicht). Beide teilen sich denselben Abruf. -->
<script setup lang="ts">
import type { Status } from '../utils'

defineProps<{ kompakt?: boolean }>()
const abgleich = useState('admin-git-abgleich', () => 0)
const { data: g, pending, refresh } = useFetch('/api/_admin/git', {
  key: 'admin-git',
  query: computed(() => abgleich.value ? { abgleich: abgleich.value } : {}),
  server: false
})
// Mit GitHub abgleichen = git fetch, danach neu lesen
const abgleichen = () => { abgleich.value = Date.now() }
// Beim Zurückkehren in den Tab neu lesen (z. B. nach Commit/Push in VS Code)
onMounted(() => { const f = () => document.visibilityState === 'visible' && refresh(); document.addEventListener('visibilitychange', f); onBeforeUnmount(() => document.removeEventListener('visibilitychange', f)) })

const zustand = computed<{ status: Status, text: string, kurz: string }>(() => {
  const v = g.value as any
  if (!v) return { status: 'warn', text: 'Wird geprüft …', kurz: '…' }
  if (!v.ok) return { status: 'err', text: v.fehler, kurz: 'Kein Git' }
  if (!v.upstream) return { status: 'err', text: `Branch „${v.branch}“ ist noch nicht auf GitHub`, kurz: 'Nicht auf GitHub' }
  const offen = v.aenderungen.length + v.ungepusht.length
  if (offen) return { status: 'warn', text: 'Es liegen Änderungen vor, die noch nicht gepusht sind', kurz: 'Nicht gepusht' }
  if (v.fehlendLokal.length) return { status: 'warn', text: `GitHub ist ${v.fehlendLokal.length} Commit(s) weiter – erst pullen`, kurz: 'Pull nötig' }
  return { status: 'ok', text: 'Aktueller Stand ist gepusht', kurz: 'Gepusht' }
})

const zeit = (iso?: string | null) => iso ? new Date(iso).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'noch nie'
const githubUrl = computed(() => (g.value as any)?.remote?.replace(/\.git$/, '').replace(/^git@github\.com:/, 'https://github.com/') || null)
const zeigeAlle = ref(false)
</script>

<template>
  <!-- Seitenleiste -->
  <NuxtLink v-if="kompakt" to="/admin#version" class="block rounded px-2 py-1.5 text-ink no-underline hover:bg-[#f0eeeb]" :title="zustand.text">
    <span class="block text-[.7rem] text-muted">Version · <span class="font-mono">{{ (g as any)?.branch || '–' }}</span></span>
    <AdminAmpel pill :status="zustand.status" :text="zustand.kurz" class="mt-1" />
    <span v-if="(g as any)?.ok && ((g as any).aenderungen.length || (g as any).ungepusht.length)" class="mt-1 block text-[.7rem] text-muted">
      {{ (g as any).aenderungen.length }} Dateien · {{ (g as any).ungepusht.length }} Commits offen
    </span>
  </NuxtLink>

  <!-- Karte (Übersicht) -->
  <section v-else id="version" class="karte overflow-hidden">
    <header class="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-3">
      <h2 class="text-[1rem]">Version & GitHub</h2>
      <button type="button" class="rounded border border-hairline px-2 py-0.5 text-[.8rem] text-muted hover:border-ink hover:text-ink disabled:opacity-50" :disabled="pending" @click="abgleichen">
        {{ pending ? 'Prüfe …' : 'Mit GitHub abgleichen' }}
      </button>
    </header>
    <div class="grid gap-3 p-4">
      <AdminAmpel :status="zustand.status" :text="zustand.text" />
      <template v-if="(g as any)?.ok">
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[.8rem]">
          <dt class="text-muted">Branch</dt>
          <dd class="font-mono">{{ (g as any).branch }}<span v-if="(g as any).upstream" class="text-muted"> → {{ (g as any).upstream }}</span></dd>
          <dt class="text-muted">Letzter Commit</dt>
          <dd v-if="(g as any).letzterCommit"><span class="font-mono text-muted">{{ (g as any).letzterCommit.hash }}</span> {{ (g as any).letzterCommit.titel }} <span class="text-muted">· {{ zeit((g as any).letzterCommit.datum) }}</span></dd>
          <dd v-else class="text-muted">–</dd>
          <dt class="text-muted">Abgleich</dt>
          <dd>{{ zeit((g as any).letzterAbgleich) }} <a v-if="githubUrl" :href="githubUrl" target="_blank" class="ml-1 text-muted">GitHub ↗</a></dd>
        </dl>
        <p v-if="(g as any).abgleichFehler" class="text-[.8rem]"><AdminAmpel status="err" :text="`Abgleich fehlgeschlagen: ${(g as any).abgleichFehler}`" /></p>

        <div v-if="(g as any).ungepusht.length" class="grid gap-1 text-[.8rem]">
          <AdminAmpel status="warn" :text="`${(g as any).ungepusht.length} Commit(s) noch nicht gepusht`" />
          <ul class="grid gap-0.5 pl-6">
            <li v-for="c in (g as any).ungepusht" :key="c.hash"><span class="font-mono text-muted">{{ c.hash }}</span> {{ c.titel }}</li>
          </ul>
        </div>
        <div v-if="(g as any).aenderungen.length" class="grid gap-1 text-[.8rem]">
          <AdminAmpel status="warn" :text="`${(g as any).aenderungen.length} Datei(en) geändert, noch nicht committet`" />
          <ul class="grid gap-0.5 pl-6">
            <li v-for="a in (zeigeAlle ? (g as any).aenderungen : (g as any).aenderungen.slice(0, 8))" :key="a.pfad" class="flex gap-2">
              <span class="w-18 shrink-0 text-muted">{{ a.art }}</span><span class="min-w-0 truncate font-mono">{{ a.pfad }}</span>
            </li>
          </ul>
          <button v-if="(g as any).aenderungen.length > 8" type="button" class="pl-6 text-left text-muted hover:text-ink" @click="zeigeAlle = !zeigeAlle">
            {{ zeigeAlle ? 'Weniger zeigen' : `+ ${(g as any).aenderungen.length - 8} weitere` }}
          </button>
        </div>
        <div v-if="(g as any).fehlendLokal.length" class="grid gap-1 text-[.8rem]">
          <AdminAmpel status="warn" :text="`${(g as any).fehlendLokal.length} Commit(s) auf GitHub, die lokal fehlen`" />
          <ul class="grid gap-0.5 pl-6">
            <li v-for="c in (g as any).fehlendLokal" :key="c.hash"><span class="font-mono text-muted">{{ c.hash }}</span> {{ c.titel }}</li>
          </ul>
        </div>
        <p class="text-[.75rem] text-muted">Commit & Push in VS Code (Quellcodeverwaltung). „Abgleichen“ holt nur den Stand von GitHub, ändert keine Dateien.</p>
      </template>
    </div>
  </section>
</template>
