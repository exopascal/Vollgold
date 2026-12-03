<!-- Öffnet Datei:Zeile direkt in VS Code (vscode://-Link) -->
<script setup lang="ts">
import { vscode } from '../utils'
defineProps<{ abs: string, zeile?: number, label?: string }>()
</script>

<template>
  <a :href="vscode(abs, zeile)" class="inline-flex items-center gap-1 rounded border border-hairline bg-white px-2 py-1 text-[.75rem] font-semibold whitespace-nowrap text-ink no-underline hover:border-ink" :title="`${abs}:${zeile || 1}`">
    <span aria-hidden="true">✎</span> {{ label || 'In VS Code öffnen' }}
  </a>
</template>
