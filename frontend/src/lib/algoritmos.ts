import type { TipoAlgoritmo } from '@/api'

/** Limite do Held-Karp no back-end (CaixeiroViajante.MAX_LOCAIS): depósito + clientes. */
export const MAX_LOCAIS_HELD_KARP = 18

interface InfoAlgoritmo {
  rotulo: string
  resumo: string
  complexidade: string
  garanteOtimo: boolean
}

export const ALGORITMOS: Record<TipoAlgoritmo, InfoAlgoritmo> = {
  HELD_KARP: {
    rotulo: 'Held-Karp',
    resumo: 'Programação dinâmica com bitmask. Garante a rota ótima.',
    complexidade: 'O(n² · 2ⁿ)',
    garanteOtimo: true,
  },
  VIZINHO_MAIS_PROXIMO: {
    rotulo: 'Vizinho mais próximo',
    resumo: 'Heurística gulosa. Rápida, mas sem garantia de ótimo.',
    complexidade: 'O(n²)',
    garanteOtimo: false,
  },
}

export function rotuloAlgoritmo(algoritmo: string): string {
  return ALGORITMOS[algoritmo as TipoAlgoritmo]?.rotulo ?? algoritmo
}

/** Diferença (%) = (D_gulosa − D_ótima) / D_ótima × 100. */
export function diferencaPercentual(distanciaGulosa: number, distanciaOtima: number): number {
  if (distanciaOtima === 0) return 0
  return ((distanciaGulosa - distanciaOtima) / distanciaOtima) * 100
}
