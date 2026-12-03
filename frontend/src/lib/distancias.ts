import type { Distancia } from '@/api'

/** Índice "origemId:destinoId" -> km, para consultar distâncias em O(1). */
export type IndiceDistancias = ReadonlyMap<string, number>

export interface Par {
  origemId: number
  destinoId: number
}

export const chaveDoPar = (origemId: number, destinoId: number) => `${origemId}:${destinoId}`

export function criarIndice(distancias: readonly Distancia[]): IndiceDistancias {
  const indice = new Map<string, number>()
  for (const d of distancias) {
    indice.set(chaveDoPar(d.origemId, d.destinoId), d.distanciaKm)
  }
  return indice
}

/** Pares ordenados (i != j) entre os ids informados que ainda não têm distância. */
export function paresFaltando(ids: readonly number[], indice: IndiceDistancias): Par[] {
  const faltando: Par[] = []
  for (const origemId of ids) {
    for (const destinoId of ids) {
      if (origemId !== destinoId && !indice.has(chaveDoPar(origemId, destinoId))) {
        faltando.push({ origemId, destinoId })
      }
    }
  }
  return faltando
}

/** Total de pares ordenados necessários para uma matriz completa com n locais. */
export const totalDePares = (n: number) => (n < 2 ? 0 : n * (n - 1))

/** Distância de cada trecho da rota; null quando o trecho não está no índice. */
export function trechosDaRota(rotaIds: readonly number[], indice: IndiceDistancias): Array<number | null> {
  const trechos: Array<number | null> = []
  for (let i = 0; i + 1 < rotaIds.length; i++) {
    trechos.push(indice.get(chaveDoPar(rotaIds[i], rotaIds[i + 1])) ?? null)
  }
  return trechos
}

const RAIO_DA_TERRA_KM = 6371.0088
const emRadianos = (graus: number) => (graus * Math.PI) / 180

/** Distância em linha reta (grande círculo) entre duas coordenadas, em km. */
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = emRadianos(lat2 - lat1)
  const dLon = emRadianos(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(emRadianos(lat1)) * Math.cos(emRadianos(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * RAIO_DA_TERRA_KM * Math.asin(Math.min(1, Math.sqrt(a)))
}
