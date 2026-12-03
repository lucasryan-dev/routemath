/**
 * Cliente HTTP mínimo sobre fetch. Centraliza a URL base, o formato JSON e a
 * tradução das respostas de erro da API ({ erro } ou { erros: [] }) em ApiError.
 */

const URL_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export class ApiError extends Error {
  /** Status HTTP; 0 quando a requisição nem chegou ao servidor. */
  readonly status: number
  /** Mensagens individuais (uma por campo inválido, quando houver). */
  readonly detalhes: string[]

  constructor(mensagem: string, status: number, detalhes: string[] = []) {
    super(mensagem)
    this.name = 'ApiError'
    this.status = status
    this.detalhes = detalhes
  }
}

const MENSAGEM_SEM_CONEXAO =
  'Não foi possível conectar à API do RouteMath. Verifique se o back-end está rodando.'

/** Extrai a mensagem de erro do corpo devolvido pelo ApiExceptionHandler. */
export function interpretarErro(status: number, corpo: unknown): ApiError {
  if (corpo && typeof corpo === 'object') {
    const { erro, erros } = corpo as { erro?: unknown; erros?: unknown }
    if (typeof erro === 'string' && erro.trim()) {
      return new ApiError(erro, status, [erro])
    }
    if (Array.isArray(erros) && erros.length > 0) {
      const detalhes = erros.map(String)
      return new ApiError(detalhes.join(' · '), status, detalhes)
    }
  }
  if (status >= 500) {
    // Inclui o caso do proxy de desenvolvimento sem back-end por trás (500/502/504).
    return new ApiError(MENSAGEM_SEM_CONEXAO, status)
  }
  if (status === 404) {
    return new ApiError('Recurso não encontrado.', status)
  }
  return new ApiError(`A API respondeu com erro (HTTP ${status}).`, status)
}

async function lerCorpo(resposta: Response): Promise<unknown> {
  const texto = await resposta.text()
  if (!texto) return null
  try {
    return JSON.parse(texto)
  } catch {
    return null
  }
}

interface OpcoesRequisicao {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

export async function requisitar<T>(caminho: string, opcoes: OpcoesRequisicao = {}): Promise<T> {
  const { method = 'GET', body, signal } = opcoes

  let resposta: Response
  try {
    resposta = await fetch(`${URL_BASE}${caminho}`, {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (causa) {
    if (causa instanceof DOMException && causa.name === 'AbortError') throw causa
    throw new ApiError(MENSAGEM_SEM_CONEXAO, 0)
  }

  const corpo = await lerCorpo(resposta)
  if (!resposta.ok) {
    throw interpretarErro(resposta.status, corpo)
  }
  return corpo as T
}

export const http = {
  get: <T>(caminho: string, signal?: AbortSignal) => requisitar<T>(caminho, { signal }),
  post: <T>(caminho: string, body: unknown) => requisitar<T>(caminho, { method: 'POST', body }),
  put: <T>(caminho: string, body: unknown) => requisitar<T>(caminho, { method: 'PUT', body }),
  /** A API responde 204 sem corpo; lerCorpo já devolve null nesse caso. */
  delete: (caminho: string) => requisitar<void>(caminho, { method: 'DELETE' }),
}

/** Mensagem amigável para qualquer erro capturado na interface. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ApiError) return erro.message
  if (erro instanceof Error && erro.message) return erro.message
  return 'Ocorreu um erro inesperado.'
}
