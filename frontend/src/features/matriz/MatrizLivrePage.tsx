import { useState } from 'react'
import type { FormEvent } from 'react'
import { mensagemDeErro } from '@/api'
import { Aviso, Botao, CabecalhoPagina, CampoSelecao, Cartao, EstadoVazio } from '@/components/ui'
import {
  converterMatriz,
  definirCelula,
  espelhar,
  MATRIZ_EXEMPLO,
  matrizAleatoria,
  paraTexto,
  redimensionar,
  TAMANHO_MAXIMO,
  TAMANHO_MINIMO,
} from '@/lib/matriz'
import type { CelulaInvalida, MatrizTexto } from '@/lib/matriz'
import { PainelDeResultado } from '@/features/rotas/PainelDeResultado'
import type { ModoDeCalculo } from '@/features/rotas/modelo'
import { SeletorDeModo } from '@/features/rotas/SeletorDeModo'
import pagina from '../pagina.module.css'
import { EditorDeMatriz } from './EditorDeMatriz'
import estilos from './matriz.module.css'
import { useCalculoPorMatriz } from './useCalculoPorMatriz'

export function MatrizLivrePage() {
  const [matriz, setMatriz] = useState<MatrizTexto>(() => paraTexto(MATRIZ_EXEMPLO))
  const [simetrica, setSimetrica] = useState(true)
  const [deposito, setDeposito] = useState(0)
  const [modo, setModo] = useState<ModoDeCalculo>('COMPARAR')
  const [invalidas, setInvalidas] = useState<CelulaInvalida[]>([])
  const calculo = useCalculoPorMatriz()

  const n = matriz.length

  function substituir(nova: MatrizTexto) {
    setMatriz(nova)
    setInvalidas([])
    if (deposito >= nova.length) setDeposito(0)
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    const conversao = converterMatriz(matriz)
    if (!conversao.ok) {
      setInvalidas(conversao.invalidas)
      return
    }
    setInvalidas([])
    calculo.mutate({ matriz: conversao.matriz, deposito, modo })
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Matriz livre"
        descricao="Informe uma matriz de distâncias diretamente, sem cadastrar locais. Útil para testar instâncias e demonstrar os algoritmos."
      />
      <div className={pagina.duasColunas} style={{ gridTemplateColumns: 'minmax(0, 540px) minmax(0, 1fr)' }}>
        <Cartao
          titulo="Matriz de distâncias (km)"
          descricao="Linhas = origem, colunas = destino."
          acoes={
            <div className={pagina.acoes}>
              <Botao tamanho="pequeno" onClick={() => substituir(paraTexto(MATRIZ_EXEMPLO))}>
                Exemplo
              </Botao>
              <Botao tamanho="pequeno" onClick={() => substituir(matrizAleatoria(n, simetrica))}>
                Aleatória
              </Botao>
            </div>
          }
        >
          <form className={pagina.formulario} onSubmit={enviar} noValidate>
            <div className={estilos.controles}>
              <div>
                <span className={estilos.rotulo} id="rotulo-tamanho">
                  Locais (n)
                </span>
                <div className={estilos.passador} role="group" aria-labelledby="rotulo-tamanho">
                  <Botao
                    tamanho="pequeno"
                    aria-label="Remover um local"
                    disabled={n <= TAMANHO_MINIMO}
                    onClick={() => substituir(redimensionar(matriz, n - 1))}
                  >
                    −
                  </Botao>
                  <output className="num">{n}</output>
                  <Botao
                    tamanho="pequeno"
                    aria-label="Adicionar um local"
                    disabled={n >= TAMANHO_MAXIMO}
                    onClick={() => substituir(redimensionar(matriz, n + 1))}
                  >
                    +
                  </Botao>
                </div>
              </div>
              <CampoSelecao rotulo="Depósito" value={deposito} onChange={(e) => setDeposito(Number(e.target.value))}>
                {matriz.map((_, i) => (
                  <option key={i} value={i}>
                    Posição {i}
                  </option>
                ))}
              </CampoSelecao>
            </div>

            <label className={pagina.caixa}>
              <input
                type="checkbox"
                checked={simetrica}
                onChange={(e) => {
                  setSimetrica(e.target.checked)
                  if (e.target.checked) substituir(espelhar(matriz))
                }}
              />
              Matriz simétrica (ida = volta)
            </label>

            <EditorDeMatriz
              matriz={matriz}
              deposito={deposito}
              invalidas={invalidas}
              aoMudar={(linha, coluna, valor) => {
                setMatriz((atual) => definirCelula(atual, linha, coluna, valor, simetrica))
                if (invalidas.length > 0) setInvalidas([])
              }}
            />

            {invalidas.length > 0 && (
              <Aviso tom="erro">
                Preencha as células destacadas com números maiores ou iguais a zero.
              </Aviso>
            )}

            <SeletorDeModo nome="modo-matriz" valor={modo} aoMudar={setModo} />

            <Botao type="submit" variante="primario" carregando={calculo.isPending}>
              {modo === 'COMPARAR' ? 'Calcular e comparar' : 'Calcular rota'}
            </Botao>
          </form>
        </Cartao>

        <div className={pagina.pilha} aria-live="polite">
          {calculo.isError && (
            <Aviso tom="erro" titulo="Não foi possível calcular a rota">
              {mensagemDeErro(calculo.error)}
            </Aviso>
          )}
          {calculo.data ? (
            <PainelDeResultado resultado={calculo.data} />
          ) : (
            !calculo.isError && (
              <Cartao>
                <EstadoVazio titulo={calculo.isPending ? 'Calculando…' : 'Nenhum cálculo ainda'}>
                  A matriz de exemplo já está carregada: D → 1 → 2 → 3 → D custa 4 + 2 + 5 + 3 = 14 km.
                </EstadoVazio>
              </Cartao>
            )
          )}
        </div>
      </div>
    </>
  )
}
