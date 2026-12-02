import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys, rotasApi } from '@/api'
import type { RotaHistorico } from '@/api'

export function useHistorico() {
  return useQuery({
    queryKey: queryKeys.historico,
    queryFn: ({ signal }) => rotasApi.historico(signal),
  })
}

export function useExcluirDoHistorico() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: rotasApi.removerDoHistorico,
    onSuccess: (_vazio, id) => {
      cache.setQueryData<RotaHistorico[]>(queryKeys.historico, (atuais) => atuais?.filter((r) => r.id !== id))
      void cache.invalidateQueries({ queryKey: queryKeys.historico })
    },
  })
}

export function useLimparHistorico() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: rotasApi.limparHistorico,
    onSuccess: () => {
      cache.setQueryData<RotaHistorico[]>(queryKeys.historico, [])
      void cache.invalidateQueries({ queryKey: queryKeys.historico })
    },
  })
}
