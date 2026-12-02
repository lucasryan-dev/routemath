/**
 * Contratos da API do RouteMath (espelham os DTOs do back-end, ver API.md).
 */

export type TipoAlgoritmo = 'HELD_KARP' | 'VIZINHO_MAIS_PROXIMO'

export type TipoLocal = 'DEPOSITO' | 'CLIENTE'

// ---- Locais ----

export interface Local {
  id: number
  nome: string
  tipo: TipoLocal
  latitude: number | null
  longitude: number | null
}

export interface NovoLocal {
  nome: string
  tipo: TipoLocal
  latitude?: number | null
  longitude?: number | null
}

// ---- Distâncias ----

/** Uma distância cadastrada em um sentido (origem -> destino). */
export interface Distancia {
  id: number
  origemId: number
  origemNome: string
  destinoId: number
  destinoNome: string
  distanciaKm: number
}

export interface NovaDistancia {
  origemId: number
  destinoId: number
  distanciaKm: number
  /** Padrão no back-end: true (grava também o sentido contrário). */
  bidirecional?: boolean
}

// ---- Cálculo de rota ----

export interface CalcularPorLocaisRequest {
  depositoId: number
  clientesIds: number[]
  algoritmo: TipoAlgoritmo
}

export interface RotaPorLocais {
  rotaIds: number[]
  rotaNomes: string[]
  distanciaTotal: number
  algoritmo: TipoAlgoritmo
  otima: boolean
  tempoCalculoMs: number
}

export interface CalcularPorMatrizRequest {
  matriz: number[][]
  deposito: number
  algoritmo: TipoAlgoritmo
}

/** Resultado por matriz: `rota` traz posições da matriz (a partir de 0). */
export interface RotaPorMatriz {
  rota: number[]
  distanciaTotal: number
  algoritmo: TipoAlgoritmo
  otima: boolean
  tempoCalculoMs: number
}

export interface CompararPorMatrizRequest {
  matriz: number[][]
  deposito: number
}

export interface ComparacaoPorMatriz {
  otima: RotaPorMatriz
  gulosa: RotaPorMatriz
  diferencaKm: number
  diferencaPercentual: number
}

// ---- Histórico ----

export interface RotaHistorico {
  id: number
  algoritmo: TipoAlgoritmo
  /** Ids de locais (cálculo por locais) ou posições da matriz (cálculo por matriz). */
  rota: number[]
  distanciaTotal: number
  otima: boolean
  tempoCalculoMs: number
  dataCalculo: string
}

/** Corpo do PUT /api/distancias/{id}. Sem bidirecional, a API assume true. */
export interface AtualizarDistancia {
  distanciaKm: number
  bidirecional?: boolean
}
