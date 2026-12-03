import { cx } from '@/lib/cx'
import type { CelulaInvalida, MatrizTexto } from '@/lib/matriz'
import pagina from '../pagina.module.css'
import estilos from './matriz.module.css'

interface EditorDeMatrizProps {
  matriz: MatrizTexto
  deposito: number
  invalidas: readonly CelulaInvalida[]
  aoMudar: (linha: number, coluna: number, valor: string) => void
}

/** Grade n × n de distâncias; a diagonal é fixa em zero. */
export function EditorDeMatriz({ matriz, deposito, invalidas, aoMudar }: EditorDeMatrizProps) {
  const marcadas = new Set(invalidas.map((c) => `${c.linha}:${c.coluna}`))
  const rotulo = (i: number) => (i === deposito ? 'D' : String(i))

  return (
    <div className={pagina.rolagem} style={{ padding: 4 }}>
      <table className={estilos.editor}>
        <caption className="visualmente-oculto">
          Matriz de distâncias. Linhas são origens e colunas são destinos; D marca o depósito.
        </caption>
        <thead>
          <tr>
            <td />
            {matriz.map((_, j) => (
              <th key={j} scope="col" className={cx(j === deposito && estilos.deposito)}>
                {rotulo(j)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matriz.map((linha, i) => (
            <tr key={i}>
              <th scope="row" className={cx(i === deposito && estilos.deposito)}>
                {rotulo(i)}
              </th>
              {linha.map((valor, j) => (
                <td key={j}>
                  <input
                    className={cx(estilos.celula, 'num', marcadas.has(`${i}:${j}`) && estilos.invalida)}
                    inputMode="decimal"
                    value={valor}
                    disabled={i === j}
                    aria-label={`Distância da posição ${i} para a posição ${j}`}
                    aria-invalid={marcadas.has(`${i}:${j}`) || undefined}
                    onChange={(e) => aoMudar(i, j, e.target.value)}
                    onFocus={(e) => e.target.select()}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
