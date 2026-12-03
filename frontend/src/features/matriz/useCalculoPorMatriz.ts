import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys, rotasApi } from '@/api'
import { paradasDaMatriz, rotaDeMatriz } from '@/features/rotas/modelo'
import type { ModoDeCalculo, ResultadoDoCalculo } from '@/features/rotas/modelo'

export interface PedidoPorMatriz {
  matriz: number[][]
  deposito: number
  modo: ModoDeCalculo
}

/** Calcula (ou compara) usando a matriz informada na hora, sem depender dos cadastros. */
export function useCalculoPorMatriz() {
  const cache = useQueryClient()

  return useMutation({
    mutationFn: async ({ matriz, deposito, modo }: PedidoPorMatriz): Promise<ResultadoDoCalculo> => {
      const nos = paradasDaMatriz(matriz.length)
      if (modo === 'COMPARAR') {
        const comparacao = await rotasApi.compararPorMatriz({ matriz, deposito })
        return {
          tipo: 'comparacao',
          otima: rotaDeMatriz(comparacao.otima, matriz, nos),
          gulosa: rotaDeMatriz(comparacao.gulosa, matriz, nos),
          nos,
        }
      }
      const rota = await rotasApi.calcularPorMatriz({ matriz, deposito, algoritmo: modo })
      return { tipo: 'unica', rota: rotaDeMatriz(rota, matriz, nos), nos }
    },
    onSettled: () => cache.invalidateQueries({ queryKey: queryKeys.historico }),
  })
}
