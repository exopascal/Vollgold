import { NuxtLink } from '#components'

// Interne Seitenlinks („/journal“) laufen über den Router (NuxtLink): kein Neuladen, Vorabladen, Seitenübergang „Ring-Dreh“.
// Sprungmarken („#termin“), externe Links und Leerlinks bleiben ein normales <a>.
export const istIntern = (href?: string) => !!href && href.startsWith('/') && !href.startsWith('//')
export const linkTag = (href?: string) => (istIntern(href) ? NuxtLink : 'a')
