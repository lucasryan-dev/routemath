import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import estilos from './ui.module.css'

interface CartaoProps {
  titulo?: ReactNode
  descricao?: ReactNode
  acoes?: ReactNode
  /** Remove o respiro interno (para tabelas que vão de borda a borda). */
  semRespiro?: boolean
  className?: string
  children: ReactNode
}

export function Cartao({ titulo, descricao, acoes, semRespiro, className, children }: CartaoProps) {
  return (
    <section className={cx(estilos.cartao, className)}>
      {(titulo || acoes) && (
        <header className={estilos.cartaoCabecalho}>
          <div>
            {titulo && <h2 className={estilos.cartaoTitulo}>{titulo}</h2>}
            {descricao && <p className={estilos.cartaoDescricao}>{descricao}</p>}
          </div>
          {acoes}
        </header>
      )}
      <div className={semRespiro ? estilos.cartaoCorpoSemRespiro : estilos.cartaoCorpo}>{children}</div>
    </section>
  )
}
