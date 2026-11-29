// Einwilligung für einen Klaro-Dienst (Name wie in utils/klaroConfig.ts). SSR: immer false.
export function useConsent(service: string) {
  const state = useState<Record<string, boolean>>('consent', () => ({}))
  const granted = computed(() => !!state.value[service])
  const allow = () => useNuxtApp().$consent?.allow(service)
  const settings = () => useNuxtApp().$consent?.show()
  return { granted, allow, settings }
}
