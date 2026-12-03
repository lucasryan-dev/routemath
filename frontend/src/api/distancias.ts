import { http } from './http'
import type { AtualizarDistancia, Distancia, NovaDistancia } from './types'

export const distanciasApi = {
  listar: (signal?: AbortSignal) => http.get<Distancia[]>('/api/distancias', signal),
  /** Cria ou atualiza o par; devolve 1 item (mão única) ou 2 (bidirecional). */
  salvar: (distancia: NovaDistancia) => http.post<Distancia[]>('/api/distancias', distancia),
  /** Altera o km de uma distância pelo id; com bidirecional, altera também o sentido contrário. */
  atualizar: (id: number, dados: AtualizarDistancia) => http.put<Distancia>(`/api/distancias/${id}`, dados),
  /** Remove a distância; com bidirecional, remove também o sentido contrário. */
  remover: (id: number, bidirecional = true) =>
    http.delete(`/api/distancias/${id}?bidirecional=${bidirecional}`),
}
