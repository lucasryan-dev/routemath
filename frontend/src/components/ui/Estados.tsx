import type { ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { mensagemDeErro } from '@/api'
import { Botao } from './Botao'
import estilos from './ui.module.css'

interface EstadoVazioProps {
  titulo: string
  children?: ReactNode
  acao?: ReactNode
}

export function EstadoVazio({ titulo, children, acao }: EstadoVazioProps) {
  return (
    <div className={estilos.estado}>
      <p className={estilos.estadoTitulo}>{titulo}</p>
      {children && <p>{children}</p>}
      {acao && <div className={estilos.estadoAcao}>{acao}</div>}
    </div>
  )
}

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return (
    <div className={estilos.estado} role="status">
      <span className={estilos.girador} aria-hidden="true" />
      <p>{texto}</p>
    </div>
  )
}

export function EstadoErro({ erro, aoTentarNovamente }: { erro: unknown; aoTentarNovamente?: () => void }) {
  return (
    <div className={estilos.estado} role="alert">
      <p className={estilos.estadoTitulo}>Não foi possível carregar os dados</p>
      <p>{mensagemDeErro(erro)}</p>
      {aoTentarNovamente && (
        <div className={estilos.estadoAcao}>
          <Botao onClick={aoTentarNovamente}>Tentar novamente</Botao>
        </div>
      )}
    </div>
  )
}

interface ConteudoDaConsultaProps<T> {
  consulta: UseQueryResult<T>
  children: (dados: T) => ReactNode
}

/** Resolve carregando/erro de uma consulta e entrega os dados prontos aos filhos. */
export function ConteudoDaConsulta<T>({ consulta, children }: ConteudoDaConsultaProps<T>) {
  if (consulta.isPending) return <Carregando />
  if (consulta.isError) {
    return <EstadoErro erro={consulta.error} aoTentarNovamente={() => void consulta.refetch()} />
  }
  return <>{children(consulta.data)}</>
}
