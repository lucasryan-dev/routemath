import { useCallback, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { ContextoNotificacoes } from './notificacoesContexto'
import type { ApiNotificacoes } from './notificacoesContexto'
import estilos from './ui.module.css'

interface Notificacao {
  id: number
  tipo: 'sucesso' | 'erro'
  texto: string
}

const DURACAO_MS = { sucesso: 4000, erro: 8000 }

export function ProvedorNotificacoes({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<Notificacao[]>([])
  const proximoId = useRef(1)

  const fechar = useCallback((id: number) => {
    setItens((atuais) => atuais.filter((item) => item.id !== id))
  }, [])

  const adicionar = useCallback(
    (tipo: Notificacao['tipo'], texto: string) => {
      const id = proximoId.current++
      setItens((atuais) => [...atuais.slice(-3), { id, tipo, texto }])
      window.setTimeout(() => fechar(id), DURACAO_MS[tipo])
    },
    [fechar],
  )

  const api = useMemo<ApiNotificacoes>(
    () => ({
      sucesso: (texto) => adicionar('sucesso', texto),
      erro: (texto) => adicionar('erro', texto),
    }),
    [adicionar],
  )

  return (
    <ContextoNotificacoes.Provider value={api}>
      {children}
      <div className={estilos.notificacoes} aria-live="polite">
        {itens.map((item) => (
          <div
            key={item.id}
            className={cx(estilos.notificacao, item.tipo === 'erro' && estilos.notificacaoErro)}
            role={item.tipo === 'erro' ? 'alert' : 'status'}
          >
            <span className={estilos.notificacaoTexto}>{item.texto}</span>
            <button className={estilos.fechar} onClick={() => fechar(item.id)} aria-label="Fechar notificação">
              ×
            </button>
          </div>
        ))}
      </div>
    </ContextoNotificacoes.Provider>
  )
}
