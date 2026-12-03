import { describe, expect, it } from 'vitest'
import type { Distancia } from '@/api'
import { criarIndice, haversineKm, paresFaltando, totalDePares, trechosDaRota } from './distancias'

const distancia = (origemId: number, destinoId: number, distanciaKm: number): Distancia => ({
  id: origemId * 100 + destinoId,
  origemId,
  origemNome: `L${origemId}`,
  destinoId,
  destinoNome: `L${destinoId}`,
  distanciaKm,
})

describe('índice de distâncias', () => {
  const indice = criarIndice([distancia(1, 2, 4), distancia(2, 1, 4), distancia(1, 3, 7)])

  it('lista os pares ordenados que faltam', () => {
    expect(paresFaltando([1, 2, 3], indice)).toEqual([
      { origemId: 2, destinoId: 3 },
      { origemId: 3, destinoId: 1 },
      { origemId: 3, destinoId: 2 },
    ])
  })

  it('não acusa falta quando a matriz está completa', () => {
    expect(paresFaltando([1, 2], indice)).toEqual([])
    expect(paresFaltando([1], indice)).toEqual([])
  })

  it('trata cada sentido separadamente (mão única)', () => {
    expect(paresFaltando([1, 3], indice)).toEqual([{ origemId: 3, destinoId: 1 }])
  })

  it('devolve a distância de cada trecho, ou null se o trecho não existe', () => {
    expect(trechosDaRota([1, 2, 3, 1], indice)).toEqual([4, null, null])
    expect(trechosDaRota([1, 2, 1], indice)).toEqual([4, 4])
  })
})

describe('totalDePares', () => {
  it('conta n·(n−1) pares ordenados', () => {
    expect(totalDePares(0)).toBe(0)
    expect(totalDePares(1)).toBe(0)
    expect(totalDePares(4)).toBe(12)
  })
})

describe('haversineKm', () => {
  it('é zero para o mesmo ponto', () => {
    expect(haversineKm(-23.55, -46.63, -23.55, -46.63)).toBe(0)
  })

  it('calcula São Paulo – Rio de Janeiro (~360 km em linha reta)', () => {
    const km = haversineKm(-23.5505, -46.6333, -22.9068, -43.1729)
    expect(km).toBeGreaterThan(355)
    expect(km).toBeLessThan(365)
  })
})
