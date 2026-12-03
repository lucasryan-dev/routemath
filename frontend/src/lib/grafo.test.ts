import { describe, expect, it } from 'vitest'
import { calcularLayout } from './grafo'
import type { NoDoGrafo } from './grafo'

const AREA = { largura: 400, altura: 300, margem: 40 }

describe('calcularLayout', () => {
  it('usa disposição circular quando algum vértice não tem coordenadas', () => {
    const nos: NoDoGrafo[] = [
      { chave: 'a', rotulo: 'A', latitude: -23.5, longitude: -46.6 },
      { chave: 'b', rotulo: 'B' },
      { chave: 'c', rotulo: 'C', latitude: null, longitude: null },
    ]
    const layout = calcularLayout(nos, AREA)
    expect(layout.tipo).toBe('circular')
    // Primeiro vértice no topo, centralizado.
    expect(layout.nos[0].x).toBeCloseTo(200)
    expect(layout.nos[0].y).toBeCloseTo(40)
  })

  it('usa as coordenadas quando todos os vértices têm, com o norte para cima', () => {
    const nos: NoDoGrafo[] = [
      { chave: 'sul', rotulo: 'Sul', latitude: -24, longitude: -46.5 },
      { chave: 'norte', rotulo: 'Norte', latitude: -23, longitude: -46.5 },
      { chave: 'leste', rotulo: 'Leste', latitude: -23.5, longitude: -46 },
    ]
    const layout = calcularLayout(nos, AREA)
    expect(layout.tipo).toBe('geografico')
    const [sul, norte, leste] = layout.nos
    expect(norte.y).toBeLessThan(sul.y)
    expect(leste.x).toBeGreaterThan(sul.x)
  })

  it('mantém todos os vértices dentro da área útil', () => {
    const nos: NoDoGrafo[] = Array.from({ length: 12 }, (_, i) => ({
      chave: String(i),
      rotulo: String(i),
      latitude: -23 - i * 0.013,
      longitude: -46 + ((i * 7) % 5) * 0.021,
    }))
    for (const no of calcularLayout(nos, AREA).nos) {
      expect(no.x).toBeGreaterThanOrEqual(AREA.margem - 1e-6)
      expect(no.x).toBeLessThanOrEqual(AREA.largura - AREA.margem + 1e-6)
      expect(no.y).toBeGreaterThanOrEqual(AREA.margem - 1e-6)
      expect(no.y).toBeLessThanOrEqual(AREA.altura - AREA.margem + 1e-6)
    }
  })

  it('cai para o circular quando todas as coordenadas coincidem', () => {
    const nos: NoDoGrafo[] = [
      { chave: 'a', rotulo: 'A', latitude: 1, longitude: 1 },
      { chave: 'b', rotulo: 'B', latitude: 1, longitude: 1 },
    ]
    expect(calcularLayout(nos, AREA).tipo).toBe('circular')
  })
})
