import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import estilos from './ui.module.css'

const CLASSES = {
  info: estilos.avisoInfo,
  atencao: estilos.avisoAtencao,
  erro: estilos.avisoErro,
} as const

interface AvisoProps {
  tom?: keyof typeof CLASSES
  titulo?: string
  children: ReactNode
}

export function Aviso({ tom = 'info', titulo, children }: AvisoProps) {
  return (
    <div className={cx(estilos.aviso, CLASSES[tom])} role={tom === 'erro' ? 'alert' : 'status'}>
      {titulo && <strong>{titulo}</strong>}
      {children}
    </div>
  )
}
