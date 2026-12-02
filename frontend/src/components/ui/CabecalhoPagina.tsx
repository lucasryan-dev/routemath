import type { ReactNode } from 'react'
import estilos from './ui.module.css'

interface CabecalhoPaginaProps {
  titulo: string
  descricao?: ReactNode
  acoes?: ReactNode
}

export function CabecalhoPagina({ titulo, descricao, acoes }: CabecalhoPaginaProps) {
  return (
    <header className={estilos.pagina}>
      <div>
        <h1 className={estilos.paginaTitulo}>{titulo}</h1>
        {descricao && <p className={estilos.paginaDescricao}>{descricao}</p>}
      </div>
      {acoes}
    </header>
  )
}
