import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/lib/cx'
import estilos from './ui.module.css'

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'primario' | 'secundario' | 'fantasma' | 'perigo'
  tamanho?: 'medio' | 'pequeno'
  carregando?: boolean
}

export function Botao({
  variante = 'secundario',
  tamanho = 'medio',
  carregando = false,
  type = 'button',
  disabled,
  className,
  children,
  ...resto
}: BotaoProps) {
  return (
    <button
      type={type}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      className={cx(estilos.botao, estilos[variante], tamanho === 'pequeno' && estilos.pequeno, className)}
      {...resto}
    >
      {carregando && <span className={estilos.girador} aria-hidden="true" />}
      {children}
    </button>
  )
}
