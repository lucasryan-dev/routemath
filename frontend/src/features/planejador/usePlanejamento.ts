import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys, rotasApi } from '@/api'
import type { Local, TipoAlgoritmo } from '@/api'
import type { IndiceDistancias } from '@/lib/distancias'
import { paradaDoLocal, rotaDeLocais } from '@/features/rotas/modelo'
import type { ModoDeCalculo, ResultadoDoCalculo } from '@/features/rotas/modelo'

export interface PedidoDePlanejamento {
  deposito: Local
  clientes: Local[]
  modo: ModoDeCalculo
  indice: IndiceDistancias
}

/**
 * Calcula a rota a partir dos locais cadastrados. No modo "comparar", chama a
 * API uma vez para cada algoritmo (como orienta o API.md) e junta os resultados.
 */
export function usePlanejamento() {
  const cache = useQueryClient()

  return useMutation({
    mutationFn: async ({ deposito, clientes, modo, indice }: PedidoDePlanejamento): Promise<ResultadoDoCalculo> => {
      const locais = [deposito, ...clientes]
      const locaisPorId = new Map(locais.map((l) => [l.id, l]))
      const nos = locais.map(paradaDoLocal)

      const calcular = async (algoritmo: TipoAlgoritmo) =>
        rotaDeLocais(
          await rotasApi.calcularPorLocais({
            depositoId: deposito.id,
            clientesIds: clientes.map((c) => c.id),
            algoritmo,
          }),
          locaisPorId,
          indice,
        )

      if (modo === 'COMPARAR') {
        const [otima, gulosa] = await Promise.all([calcular('HELD_KARP'), calcular('VIZINHO_MAIS_PROXIMO')])
        return { tipo: 'comparacao', otima, gulosa, nos }
      }
      return { tipo: 'unica', rota: await calcular(modo), nos }
    },
    // Cada cálculo por locais é gravado no histórico pelo back-end.
    onSettled: () => cache.invalidateQueries({ queryKey: queryKeys.historico }),
  })
}
