import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import estilos from './ui.module.css'

const CLASSES = {
  neutro: estilos.seloNeutro,
  otima: estilos.seloOtima,
  gulosa: estilos.seloGulosa,
  perigo: estilos.seloPerigo,
} as const

export type TomDoSelo = keyof typeof CLASSES

export function Selo({ tom = 'neutro', children }: { tom?: TomDoSelo; children: ReactNode }) {
  return <span className={cx(estilos.selo, CLASSES[tom])}>{children}</span>
}
