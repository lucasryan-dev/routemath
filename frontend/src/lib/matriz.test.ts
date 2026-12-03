import { describe, expect, it } from 'vitest'
import {
  converterMatriz,
  criarMatrizVazia,
  definirCelula,
  espelhar,
  MATRIZ_EXEMPLO,
  matrizAleatoria,
  paraTexto,
  redimensionar,
  trechosNaMatriz,
} from './matriz'

describe('edição da matriz', () => {
  it('cria a matriz com diagonal zero e o resto vazio', () => {
    expect(criarMatrizVazia(2)).toEqual([
      ['0', ''],
      ['', '0'],
    ])
  })

  it('redimensiona preservando os valores existentes', () => {
    const base = paraTexto([
      [0, 4],
      [5, 0],
    ])
    expect(redimensionar(base, 3)).toEqual([
      ['0', '4', ''],
      ['5', '0', ''],
      ['', '', '0'],
    ])
    expect(redimensionar(redimensionar(base, 3), 2)).toEqual(base)
  })

  it('espelha a edição quando a matriz é simétrica e nunca altera a diagonal', () => {
    const base = criarMatrizVazia(3)
    const simetrica = definirCelula(base, 0, 2, '7', true)
    expect(simetrica[0][2]).toBe('7')
    expect(simetrica[2][0]).toBe('7')

    const assimetrica = definirCelula(base, 0, 2, '7', false)
    expect(assimetrica[2][0]).toBe('')

    expect(definirCelula(base, 1, 1, '9', true)).toBe(base)
    expect(base[0][2]).toBe('') // não muta a original
  })

  it('espelhar copia o triângulo superior para o inferior', () => {
    expect(
      espelhar([
        ['0', '1', '2'],
        ['9', '0', '3'],
        ['9', '9', '0'],
      ]),
    ).toEqual([
      ['0', '1', '2'],
      ['1', '0', '3'],
      ['2', '3', '0'],
    ])
  })

  it('gera matriz aleatória simétrica válida', () => {
    const matriz = matrizAleatoria(5, true)
    expect(converterMatriz(matriz).ok).toBe(true)
    expect(espelhar(matriz)).toEqual(matriz)
  })
})

describe('converterMatriz', () => {
  it('aceita vírgula decimal', () => {
    const resultado = converterMatriz([
      ['0', '4,5'],
      ['3.25', '0'],
    ])
    expect(resultado).toEqual({
      ok: true,
      matriz: [
        [0, 4.5],
        [3.25, 0],
      ],
    })
  })

  it('aponta células vazias, negativas ou não numéricas', () => {
    const resultado = converterMatriz([
      ['0', '', '-1'],
      ['abc', '0', '2'],
      ['1', '2', '0'],
    ])
    expect(resultado).toEqual({
      ok: false,
      invalidas: [
        { linha: 0, coluna: 1 },
        { linha: 0, coluna: 2 },
        { linha: 1, coluna: 0 },
      ],
    })
  })
})

describe('trechosNaMatriz', () => {
  it('soma 14 km na rota D → A → B → C → D do README', () => {
    const trechos = trechosNaMatriz([0, 1, 2, 3, 0], MATRIZ_EXEMPLO)
    expect(trechos).toEqual([4, 2, 5, 3])
    expect(trechos.reduce((a, b) => a + b, 0)).toBe(14)
  })
})
