import { describe, expect, it } from 'vitest'
import { diferencaPercentual, rotuloAlgoritmo } from './algoritmos'

describe('diferencaPercentual', () => {
  it('aplica (D_gulosa − D_ótima) / D_ótima × 100', () => {
    expect(diferencaPercentual(14, 14)).toBe(0)
    expect(diferencaPercentual(21, 14)).toBe(50)
    expect(diferencaPercentual(46, 40)).toBeCloseTo(15)
  })

  it('não divide por zero', () => {
    expect(diferencaPercentual(0, 0)).toBe(0)
  })
})

describe('rotuloAlgoritmo', () => {
  it('traduz os valores da API e preserva valores desconhecidos', () => {
    expect(rotuloAlgoritmo('HELD_KARP')).toBe('Held-Karp')
    expect(rotuloAlgoritmo('DOIS_OPT')).toBe('DOIS_OPT')
  })
})
