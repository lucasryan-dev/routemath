import { createContext, useContext } from 'react'

export interface ApiNotificacoes {
  sucesso: (texto: string) => void
  erro: (texto: string) => void
}

export const ContextoNotificacoes = createContext<ApiNotificacoes | null>(null)

export function useNotificacoes(): ApiNotificacoes {
  const contexto = useContext(ContextoNotificacoes)
  if (!contexto) {
    throw new Error('useNotificacoes precisa estar dentro de <ProvedorNotificacoes>.')
  }
  return contexto
}
