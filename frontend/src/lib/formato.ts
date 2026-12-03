const numero = (maximo: number, minimo = 0) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: minimo, maximumFractionDigits: maximo })

const fmtKm = numero(2)
const fmtMs = numero(3)
const fmtPct = numero(2)
const fmtCoord = numero(5)
const fmtDataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'medium' })

export const formatarNumero = (valor: number) => fmtKm.format(valor)
export const formatarKm = (valor: number) => `${fmtKm.format(valor)} km`
export const formatarMs = (valor: number) => `${fmtMs.format(valor)} ms`
export const formatarPct = (valor: number) => `${fmtPct.format(valor)}%`
export const formatarCoordenada = (valor: number) => fmtCoord.format(valor)

export function formatarDataHora(iso: string): string {
  const data = new Date(iso)
  return Number.isNaN(data.getTime()) ? iso : fmtDataHora.format(data)
}

/** Aceita "4,5" ou "4.5"; devolve NaN para texto vazio ou inválido. */
export function lerDecimal(texto: string): number {
  const limpo = texto.trim().replace(',', '.')
  if (limpo === '') return Number.NaN
  return Number(limpo)
}

export function plural(quantidade: number, singular: string, pluralizado: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : pluralizado}`
}
