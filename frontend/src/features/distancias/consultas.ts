import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { distanciasApi, queryKeys } from '@/api'
import { criarIndice } from '@/lib/distancias'

export function useDistancias() {
  return useQuery({
    queryKey: queryKeys.distancias,
    queryFn: ({ signal }) => distanciasApi.listar(signal),
  })
}

/** Distâncias já indexadas por par (origem:destino). */
export function useIndiceDeDistancias() {
  const consulta = useDistancias()
  const indice = useMemo(() => criarIndice(consulta.data ?? []), [consulta.data])
  return { consulta, indice }
}

export function useExcluirDistancia() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: ({ id, bidirecional }: { id: number; bidirecional: boolean }) =>
      distanciasApi.remover(id, bidirecional),
    onSuccess: () => cache.invalidateQueries({ queryKey: queryKeys.distancias }),
  })
}

export function useSalvarDistancia() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: distanciasApi.salvar,
    onSuccess: () => cache.invalidateQueries({ queryKey: queryKeys.distancias }),
  })
}
