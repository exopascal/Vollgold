// Garantie-Ansicht der Startseite: welche Garantie gerade offen ist (null = Übersicht).
// Gesetzt von GarantienRingSection.vue, gelesen von RingReise.client.vue → lib/ringReise.js fährt den Ring in die passende Pose.
export type GarantieAnsicht = 'groesse' | 'fassung' | 'oberflaeche'

export const garantieAnsicht = (titel: string): GarantieAnsicht | null =>
  /größe|groesse/i.test(titel) ? 'groesse' : /fassung/i.test(titel) ? 'fassung' : /oberfl/i.test(titel) ? 'oberflaeche' : null

export function useGarantieAnsicht() {
  return useState<GarantieAnsicht | null>('garantie-ansicht', () => null)
}
