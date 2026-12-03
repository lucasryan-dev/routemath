import type { Local } from '@/api'
import { cx } from '@/lib/cx'
import { chaveDoPar } from '@/lib/distancias'
import type { IndiceDistancias, Par } from '@/lib/distancias'
import { formatarNumero } from '@/lib/formato'
import pagina from '../pagina.module.css'
import estilos from './distancias.module.css'

interface MatrizDeDistanciasProps {
  locais: readonly Local[]
  indice: IndiceDistancias
  selecionado: Par | null
  aoSelecionar: (par: Par) => void
}

/** Matriz origem (linhas) × destino (colunas); cada célula abre o par no formulário. */
export function MatrizDeDistancias({ locais, indice, selecionado, aoSelecionar }: MatrizDeDistanciasProps) {
  return (
    <>
      <div className={pagina.rolagem} style={{ maxHeight: 520, overflowY: 'auto' }}>
        <table className={estilos.matriz}>
          <caption className="visualmente-oculto">
            Matriz de distâncias em km. Linhas são origens e colunas são destinos.
          </caption>
          <thead>
            <tr>
              <th className={estilos.canto} scope="col">
                origem ↓ destino →
              </th>
              {locais.map((destino) => (
                <th key={destino.id} className={estilos.cabecalhoColuna} scope="col" title={destino.nome}>
                  {destino.nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {locais.map((origem) => (
              <tr key={origem.id}>
                <th className={estilos.cabecalhoLinha} scope="row" title={origem.nome}>
                  {origem.nome}
                </th>
                {locais.map((destino) => {
                  if (origem.id === destino.id) {
                    return (
                      <td key={destino.id}>
                        <div className={cx(estilos.diagonal, 'num')} style={{ lineHeight: '36px' }}>
                          0
                        </div>
                      </td>
                    )
                  }
                  const km = indice.get(chaveDoPar(origem.id, destino.id))
                  const marcada = selecionado?.origemId === origem.id && selecionado.destinoId === destino.id
                  return (
                    <td key={destino.id}>
                      <button
                        type="button"
                        className={cx(
                          estilos.celula,
                          'num',
                          km === undefined && estilos.faltando,
                          marcada && estilos.selecionada,
                        )}
                        aria-pressed={marcada}
                        aria-label={`${origem.nome} para ${destino.nome}: ${
                          km === undefined ? 'sem distância' : `${formatarNumero(km)} km`
                        }. Editar.`}
                        onClick={() => aoSelecionar({ origemId: origem.id, destinoId: destino.id })}
                      >
                        {km === undefined ? '—' : formatarNumero(km)}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={estilos.legenda}>
        <span>
          <span className={estilos.amostra} />
          Distância cadastrada (km)
        </span>
        <span>
          <span className={cx(estilos.amostra, estilos.amostraFaltando)} />
          Par sem distância
        </span>
        <span>Clique em uma célula para preencher ou alterar.</span>
      </div>
    </>
  )
}
