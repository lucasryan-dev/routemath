import type { Local, RotaPorLocais, RotaPorMatriz, TipoAlgoritmo } from '@/api'
import { trechosDaRota } from '@/lib/distancias'
import type { IndiceDistancias } from '@/lib/distancias'
import { trechosNaMatriz } from '@/lib/matriz'

/** O que a tela pede: um algoritmo específico ou a comparação dos dois. */
export type ModoDeCalculo = 'COMPARAR' | TipoAlgoritmo

/** O Held-Karp roda em todos os modos, menos no "só vizinho mais próximo". */
export const usaHeldKarp = (modo: ModoDeCalculo) => modo !== 'VIZINHO_MAIS_PROXIMO'

/** Um vértice visitado pela rota (local cadastrado ou posição da matriz). */
export interface Parada {
  chave: string
  rotulo: string
  latitude?: number | null
  longitude?: number | null
}

/**
 * Formato único de exibição: tanto o cálculo por locais quanto o cálculo por
 * matriz são convertidos para cá, e os componentes só conhecem este formato.
 */
export interface RotaExibida {
  algoritmo: TipoAlgoritmo
  otima: boolean
  distanciaTotal: number
  tempoCalculoMs: number
  /** Sequência completa, começando e terminando no depósito. */
  paradas: Parada[]
  /** Distância de cada trecho (paradas[i] -> paradas[i+1]); null se desconhecida. */
  trechos: Array<number | null>
}

export type ResultadoDoCalculo =
  | { tipo: 'unica'; rota: RotaExibida; nos: Parada[] }
  | { tipo: 'comparacao'; otima: RotaExibida; gulosa: RotaExibida; nos: Parada[] }

export function paradaDoLocal(local: Local): Parada {
  return {
    chave: String(local.id),
    rotulo: local.nome,
    latitude: local.latitude,
    longitude: local.longitude,
  }
}

export function rotaDeLocais(
  resposta: RotaPorLocais,
  locaisPorId: ReadonlyMap<number, Local>,
  indice: IndiceDistancias,
): RotaExibida {
  return {
    algoritmo: resposta.algoritmo,
    otima: resposta.otima,
    distanciaTotal: resposta.distanciaTotal,
    tempoCalculoMs: resposta.tempoCalculoMs,
    paradas: resposta.rotaIds.map((id, i) => {
      const local = locaisPorId.get(id)
      return local ? paradaDoLocal(local) : { chave: String(id), rotulo: resposta.rotaNomes[i] ?? `Local ${id}` }
    }),
    trechos: trechosDaRota(resposta.rotaIds, indice),
  }
}

/** Vértices de uma matriz livre: não têm nome, só a posição (a partir de 0). */
export function paradasDaMatriz(tamanho: number): Parada[] {
  return Array.from({ length: tamanho }, (_, i) => ({ chave: String(i), rotulo: `Posição ${i}` }))
}

export function rotaDeMatriz(resposta: RotaPorMatriz, matriz: number[][], nos: readonly Parada[]): RotaExibida {
  return {
    algoritmo: resposta.algoritmo,
    otima: resposta.otima,
    distanciaTotal: resposta.distanciaTotal,
    tempoCalculoMs: resposta.tempoCalculoMs,
    paradas: resposta.rota.map((posicao) => nos[posicao]),
    trechos: trechosNaMatriz(resposta.rota, matriz),
  }
}
