import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { locaisApi, queryKeys } from '@/api'
import type { Local, NovoLocal } from '@/api'

export function useLocais() {
  return useQuery({
    queryKey: queryKeys.locais,
    queryFn: ({ signal }) => locaisApi.listar(signal),
  })
}

export function useCriarLocal() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: locaisApi.criar,
    onSuccess: (novo) => {
      cache.setQueryData<Local[]>(queryKeys.locais, (atuais) => (atuais ? [...atuais, novo] : [novo]))
      void cache.invalidateQueries({ queryKey: queryKeys.locais })
    },
  })
}

export function useAtualizarLocal() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: ({ id, local }: { id: number; local: NovoLocal }) => locaisApi.atualizar(id, local),
    onSuccess: (atualizado) => {
      cache.setQueryData<Local[]>(queryKeys.locais, (atuais) =>
        atuais?.map((l) => (l.id === atualizado.id ? atualizado : l)),
      )
      void cache.invalidateQueries({ queryKey: queryKeys.locais })
      // As distâncias mostram o nome do local.
      void cache.invalidateQueries({ queryKey: queryKeys.distancias })
    },
  })
}

export function useExcluirLocal() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: locaisApi.remover,
    onSuccess: (_vazio, id) => {
      cache.setQueryData<Local[]>(queryKeys.locais, (atuais) => atuais?.filter((l) => l.id !== id))
      void cache.invalidateQueries({ queryKey: queryKeys.locais })
      // O back-end apaga junto as distâncias do local.
      void cache.invalidateQueries({ queryKey: queryKeys.distancias })
    },
  })
}

export const apenasDepositos = (locais: readonly Local[]) => locais.filter((l) => l.tipo === 'DEPOSITO')
export const apenasClientes = (locais: readonly Local[]) => locais.filter((l) => l.tipo === 'CLIENTE')
