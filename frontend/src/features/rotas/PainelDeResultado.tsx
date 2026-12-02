import { ComparacaoRotas } from './ComparacaoRotas'
import type { ResultadoDoCalculo } from './modelo'
import { ResultadoRota } from './ResultadoRota'
import estilos from './rotas.module.css'

/** Exibe o resultado de um cálculo: uma rota só, ou as duas lado a lado com a comparação. */
export function PainelDeResultado({ resultado }: { resultado: ResultadoDoCalculo }) {
  if (resultado.tipo === 'unica') {
    return <ResultadoRota rota={resultado.rota} nos={resultado.nos} />
  }
  return (
    <div className={estilos.pilha}>
      <ComparacaoRotas otima={resultado.otima} gulosa={resultado.gulosa} />
      <div className={estilos.duasColunas}>
        <ResultadoRota rota={resultado.otima} nos={resultado.nos} />
        <ResultadoRota rota={resultado.gulosa} nos={resultado.nos} />
      </div>
    </div>
  )
}
