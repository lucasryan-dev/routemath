import { lerDecimal } from './formato'

/** Matriz editável: os valores ficam como texto enquanto o usuário digita. */
export type MatrizTexto = string[][]

export const TAMANHO_MINIMO = 2
export const TAMANHO_MAXIMO = 18

export function criarMatrizVazia(n: number): MatrizTexto {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? '0' : '')))
}

export function paraTexto(matriz: readonly (readonly number[])[]): MatrizTexto {
  return matriz.map((linha) => linha.map(String))
}

/** Aumenta ou reduz a matriz preservando os valores já digitados. */
export function redimensionar(matriz: MatrizTexto, n: number): MatrizTexto {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? '0' : (matriz[i]?.[j] ?? ''))),
  )
}

export function definirCelula(
  matriz: MatrizTexto,
  linha: number,
  coluna: number,
  valor: string,
  simetrica: boolean,
): MatrizTexto {
  if (linha === coluna) return matriz
  const nova = matriz.map((l) => [...l])
  nova[linha][coluna] = valor
  if (simetrica) nova[coluna][linha] = valor
  return nova
}

/** Copia o triângulo superior para o inferior. */
export function espelhar(matriz: MatrizTexto): MatrizTexto {
  return matriz.map((linha, i) => linha.map((valor, j) => (j < i ? matriz[j][i] : valor)))
}

export function matrizAleatoria(n: number, simetrica: boolean, aleatorio: () => number = Math.random): MatrizTexto {
  const sortear = () => String(1 + Math.floor(aleatorio() * 30))
  const matriz = criarMatrizVazia(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue
      if (simetrica && j < i) matriz[i][j] = matriz[j][i]
      else matriz[i][j] = sortear()
    }
  }
  return matriz
}

export interface CelulaInvalida {
  linha: number
  coluna: number
}

export type ResultadoConversao =
  | { ok: true; matriz: number[][] }
  | { ok: false; invalidas: CelulaInvalida[] }

/** Converte para números aplicando as mesmas regras do back-end (finito e >= 0). */
export function converterMatriz(matriz: MatrizTexto): ResultadoConversao {
  const invalidas: CelulaInvalida[] = []
  const numeros = matriz.map((linha, i) =>
    linha.map((texto, j) => {
      if (i === j) return 0
      const valor = lerDecimal(texto)
      if (!Number.isFinite(valor) || valor < 0) invalidas.push({ linha: i, coluna: j })
      return valor
    }),
  )
  return invalidas.length > 0 ? { ok: false, invalidas } : { ok: true, matriz: numeros }
}

/** Distância de cada trecho de uma rota dada por posições da matriz. */
export function trechosNaMatriz(rota: readonly number[], matriz: readonly (readonly number[])[]): number[] {
  const trechos: number[] = []
  for (let i = 0; i + 1 < rota.length; i++) {
    trechos.push(matriz[rota[i]][rota[i + 1]])
  }
  return trechos
}

/** Matriz de exemplo do README (ordem: D, A, B, C). */
export const MATRIZ_EXEMPLO: readonly (readonly number[])[] = [
  [0, 4, 7, 3],
  [4, 0, 2, 6],
  [7, 2, 0, 5],
  [3, 6, 5, 0],
]
