import { Cartao } from '@/components/ui'
import { ALGORITMOS, diferencaPercentual } from '@/lib/algoritmos'
import { cx } from '@/lib/cx'
import { formatarKm, formatarMs, formatarPct } from '@/lib/formato'
import type { RotaExibida } from './modelo'
import estilos from './rotas.module.css'

interface ComparacaoRotasProps {
  otima: RotaExibida
  gulosa: RotaExibida
}

/** Tolerância para considerar as duas distâncias iguais (ruído de ponto flutuante). */
const EPSILON_KM = 1e-9

export function ComparacaoRotas({ otima, gulosa }: ComparacaoRotasProps) {
  const diferencaKm = gulosa.distanciaTotal - otima.distanciaTotal
  const percentual = diferencaPercentual(gulosa.distanciaTotal, otima.distanciaTotal)
  const empate = Math.abs(diferencaKm) < EPSILON_KM
  const maior = Math.max(otima.distanciaTotal, gulosa.distanciaTotal) || 1

  const linhas = [
    { rota: otima, tom: estilos.tomOtima },
    { rota: gulosa, tom: estilos.tomGulosa },
  ]

  return (
    <Cartao titulo="Comparação dos algoritmos" descricao="Diferença (%) = (D_gulosa − D_ótima) ÷ D_ótima × 100">
      <div className={estilos.comparacao}>
        <div>
          <p className={estilos.veredito}>
            {empate
              ? 'A heurística encontrou a rota ótima nesta instância.'
              : `A rota gulosa é ${formatarPct(percentual)} mais longa que a ótima.`}
          </p>
          <p className={estilos.vereditoSub}>
            {empate
              ? 'As duas rotas têm a mesma distância total — isso não é garantido em outras instâncias.'
              : `São ${formatarKm(diferencaKm)} a mais percorridos por não garantir o ótimo.`}
          </p>
        </div>

        <div className={estilos.barras}>
          {linhas.map(({ rota, tom }) => (
            <div key={rota.algoritmo} className={tom} style={{ display: 'contents' }}>
              <span>{ALGORITMOS[rota.algoritmo].rotulo}</span>
              <div className={estilos.trilho}>
                <div className={estilos.barra} style={{ width: `${(rota.distanciaTotal / maior) * 100}%` }} />
              </div>
              <span className="num">{formatarKm(rota.distanciaTotal)}</span>
            </div>
          ))}
        </div>

        <div className={estilos.numeros}>
          <div>
            <div className={estilos.metricaRotulo}>Diferença</div>
            <div className={cx(estilos.metricaValor, estilos.metricaValorMenor, 'num')}>{formatarKm(diferencaKm)}</div>
          </div>
          <div>
            <div className={estilos.metricaRotulo}>Diferença percentual</div>
            <div className={cx(estilos.metricaValor, estilos.metricaValorMenor, 'num')}>{formatarPct(percentual)}</div>
          </div>
          <div>
            <div className={estilos.metricaRotulo}>Tempo — Held-Karp</div>
            <div className={cx(estilos.metricaValor, estilos.metricaValorMenor, 'num')}>
              {formatarMs(otima.tempoCalculoMs)}
            </div>
          </div>
          <div>
            <div className={estilos.metricaRotulo}>Tempo — Vizinho mais próximo</div>
            <div className={cx(estilos.metricaValor, estilos.metricaValorMenor, 'num')}>
              {formatarMs(gulosa.tempoCalculoMs)}
            </div>
          </div>
        </div>
      </div>
    </Cartao>
  )
}
