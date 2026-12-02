import { http } from './http'
import type { Local, NovoLocal } from './types'

export const locaisApi = {
  listar: (signal?: AbortSignal) => http.get<Local[]>('/api/locais', signal),
  buscar: (id: number, signal?: AbortSignal) => http.get<Local>(`/api/locais/${id}`, signal),
  criar: (local: NovoLocal) => http.post<Local>('/api/locais', local),
  atualizar: (id: number, local: NovoLocal) => http.put<Local>(`/api/locais/${id}`, local),
  /** Remove o local e todas as distâncias ligadas a ele. */
  remover: (id: number) => http.delete(`/api/locais/${id}`),
}
