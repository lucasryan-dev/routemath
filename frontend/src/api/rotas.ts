import { http } from './http'
import type {
  CalcularPorLocaisRequest,
  CalcularPorMatrizRequest,
  ComparacaoPorMatriz,
  CompararPorMatrizRequest,
  RotaHistorico,
  RotaPorLocais,
  RotaPorMatriz,
} from './types'

export const rotasApi = {
  calcularPorLocais: (pedido: CalcularPorLocaisRequest) =>
    http.post<RotaPorLocais>('/api/rotas/calcular-por-locais', pedido),
  calcularPorMatriz: (pedido: CalcularPorMatrizRequest) =>
    http.post<RotaPorMatriz>('/api/rotas/calcular', pedido),
  compararPorMatriz: (pedido: CompararPorMatrizRequest) =>
    http.post<ComparacaoPorMatriz>('/api/rotas/comparar', pedido),
  historico: (signal?: AbortSignal) => http.get<RotaHistorico[]>('/api/rotas', signal),
  buscarNoHistorico: (id: number, signal?: AbortSignal) =>
    http.get<RotaHistorico>(`/api/rotas/${id}`, signal),
  removerDoHistorico: (id: number) => http.delete(`/api/rotas/${id}`),
  limparHistorico: () => http.delete('/api/rotas'),
}
