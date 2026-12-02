import { describe, expect, it } from 'vitest'
import { ApiError, interpretarErro, mensagemDeErro } from './http'

describe('interpretarErro', () => {
  it('usa o campo "erro" da API', () => {
    const erro = interpretarErro(404, { erro: 'Local 99 não encontrado.' })
    expect(erro).toBeInstanceOf(ApiError)
    expect(erro.status).toBe(404)
    expect(erro.message).toBe('Local 99 não encontrado.')
  })

  it('junta os itens de "erros" (validação de campos)', () => {
    const erro = interpretarErro(400, { erros: ['nome: O nome é obrigatório.', 'tipo: O tipo é obrigatório.'] })
    expect(erro.detalhes).toHaveLength(2)
    expect(erro.message).toBe('nome: O nome é obrigatório. · tipo: O tipo é obrigatório.')
  })

  it('tem mensagens padrão quando o corpo não segue o contrato', () => {
    expect(interpretarErro(404, null).message).toBe('Recurso não encontrado.')
    expect(interpretarErro(400, 'texto').message).toContain('HTTP 400')
    expect(interpretarErro(502, null).message).toContain('back-end')
  })
})

describe('mensagemDeErro', () => {
  it('aceita qualquer valor lançado', () => {
    expect(mensagemDeErro(new ApiError('Falhou', 400))).toBe('Falhou')
    expect(mensagemDeErro(new Error('Outro'))).toBe('Outro')
    expect(mensagemDeErro('x')).toBe('Ocorreu um erro inesperado.')
  })
})
