import { Selo } from '@/components/ui'
import { ALGORITMOS } from '@/lib/algoritmos'
import { cx } from '@/lib/cx'
import { formatarKm, formatarMs } from '@/lib/formato'
import { GrafoRota } from './GrafoRota'
import type { Parada, RotaExibida } from './modelo'
import estilos from './rotas.module.css'

interface ResultadoRotaProps {
  rota: RotaExibida
  nos: readonly Parada[]
}

export function ResultadoRota({ rota, nos }: ResultadoRotaProps) {
  const info = ALGORITMOS[rota.algoritmo]
  const ultima = rota.paradas.length - 1

  return (
    <article className={cx(estilos.resultado, rota.otima ? estilos.tomOtima : estilos.tomGulosa)}>
      <header className={estilos.resultadoTopo}>
        <div>
          <h3 className={estilos.algoritmo}>{info.rotulo}</h3>
          <p className={estilos.complexidade}>{info.complexidade}</p>
        </div>
        <Selo tom={rota.otima ? 'otima' : 'gulosa'}>{rota.otima ? 'Ótima garantida' : 'Heurística'}</Selo>
      </header>

      <div className={estilos.metricas}>
        <div>
          <div className={estilos.metricaRotulo}>Distância total</div>
          <div className={cx(estilos.metricaValor, estilos.metricaDestaque, 'num')}>
            {formatarKm(rota.distanciaTotal)}
          </div>
        </div>
        <div>
          <div className={estilos.metricaRotulo}>Tempo de cálculo</div>
          <div className={cx(estilos.metricaValor, estilos.metricaValorMenor, 'num')}>
            {formatarMs(rota.tempoCalculoMs)}
          </div>
        </div>
      </div>

      <GrafoRota rota={rota} nos={nos} />

      <ol className={estilos.sequencia} aria-label="Sequência de visitas">
        {rota.paradas.map((parada, i) => {
          const deposito = i === 0 || i === ultima
          const trecho = i > 0 ? rota.trechos[i - 1] : null
          return (
            <li key={i} className={estilos.parada}>
              <span className={cx(estilos.ordem, deposito && estilos.ordemDeposito)} aria-hidden="true">
                {deposito ? 'D' : i}
              </span>
              <span className={estilos.paradaNome}>
                {parada.rotulo}
                {i === ultima && <span className="visualmente-oculto"> (retorno)</span>}
              </span>
              <span className={cx(estilos.paradaTrecho, 'num')}>
                {i === 0 ? 'partida' : trecho != null ? `+ ${formatarKm(trecho)}` : '—'}
              </span>
            </li>
          )
        })}
      </ol>
    </article>
  )
}
