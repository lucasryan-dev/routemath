import { useId, useMemo } from 'react'
import { calcularLayout } from '@/lib/grafo'
import { cx } from '@/lib/cx'
import { formatarNumero } from '@/lib/formato'
import type { Parada, RotaExibida } from './modelo'
import estilos from './rotas.module.css'

const AREA = { largura: 460, altura: 340, margem: 58 }
const RAIO = 13
const MAX_ROTULO = 18
/** Acima disso os rótulos de distância nas arestas se sobrepõem. */
const MAX_PARADAS_COM_KM = 8

interface GrafoRotaProps {
  rota: RotaExibida
  /** Todos os vértices, em ordem estável (mantém o mesmo desenho entre algoritmos). */
  nos: readonly Parada[]
}

const encurtar = (texto: string) => (texto.length > MAX_ROTULO ? `${texto.slice(0, MAX_ROTULO - 1)}…` : texto)

export function GrafoRota({ rota, nos }: GrafoRotaProps) {
  const idSeta = `seta-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const layout = useMemo(() => calcularLayout(nos, AREA), [nos])

  const posicoes = new Map(layout.nos.map((no) => [no.chave, no]))
  const chaveDoDeposito = rota.paradas[0]?.chave
  // Ordem de visita de cada vértice (o depósito é o 0).
  const ordem = new Map<string, number>()
  rota.paradas.slice(0, -1).forEach((parada, i) => ordem.set(parada.chave, i))

  const centroX = AREA.largura / 2
  const centroY = AREA.altura / 2
  const mostrarKm = rota.paradas.length <= MAX_PARADAS_COM_KM

  const arestas = rota.paradas.slice(0, -1).flatMap((parada, i) => {
    const de = posicoes.get(parada.chave)
    const para = posicoes.get(rota.paradas[i + 1].chave)
    if (!de || !para) return []
    const dx = para.x - de.x
    const dy = para.y - de.y
    const comprimento = Math.hypot(dx, dy)
    if (comprimento < 2 * RAIO + 8) return []
    const ux = dx / comprimento
    const uy = dy / comprimento
    return [
      {
        i,
        x1: de.x + ux * (RAIO + 2),
        y1: de.y + uy * (RAIO + 2),
        x2: para.x - ux * (RAIO + 7),
        y2: para.y - uy * (RAIO + 7),
        // Rótulo deslocado para o lado, para ida e volta não ficarem empilhadas.
        rx: (de.x + para.x) / 2 - uy * 10,
        ry: (de.y + para.y) / 2 + ux * 10,
        km: rota.trechos[i],
      },
    ]
  })

  const descricao = `Rota: ${rota.paradas.map((p) => p.rotulo).join(' → ')}.`

  return (
    <figure className={estilos.grafoMoldura} style={{ margin: 0 }}>
      <svg className={estilos.grafo} viewBox={`0 0 ${AREA.largura} ${AREA.altura}`} role="img" aria-label={descricao}>
        <defs>
          <marker id={idSeta} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" className={estilos.seta} />
          </marker>
        </defs>

        {arestas.map((a) => (
          <line key={a.i} className={estilos.aresta} x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} markerEnd={`url(#${idSeta})`} />
        ))}

        {mostrarKm &&
          arestas.map(
            (a) =>
              a.km != null && (
                <text key={a.i} className={estilos.arestaRotulo} x={a.rx} y={a.ry}>
                  {formatarNumero(a.km)}
                </text>
              ),
          )}

        {layout.nos.map((no) => {
          const deposito = no.chave === chaveDoDeposito
          const dx = no.x - centroX
          const dy = no.y - centroY
          const distancia = Math.hypot(dx, dy)
          // Rótulo para fora do centro; um vértice exatamente no centro recebe o rótulo embaixo.
          const ux = distancia < 1 ? 0 : dx / distancia
          const uy = distancia < 1 ? 1 : dy / distancia
          const ancora = ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle'
          return (
            <g key={no.chave}>
              {deposito ? (
                <rect
                  className={cx(estilos.no, estilos.noDeposito)}
                  x={no.x - RAIO}
                  y={no.y - RAIO}
                  width={2 * RAIO}
                  height={2 * RAIO}
                  rx="4"
                />
              ) : (
                <circle className={estilos.no} cx={no.x} cy={no.y} r={RAIO} />
              )}
              <text className={cx(estilos.noTexto, deposito && estilos.noTextoDeposito)} x={no.x} y={no.y}>
                {deposito ? 'D' : (ordem.get(no.chave) ?? '·')}
              </text>
              <text
                className={estilos.noRotulo}
                x={no.x + ux * (RAIO + 7)}
                y={no.y + uy * (RAIO + 12)}
                textAnchor={ancora}
                dominantBaseline="central"
              >
                {encurtar(no.rotulo)}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption className={estilos.grafoLegenda}>
        {layout.tipo === 'geografico'
          ? 'Posições pelas coordenadas cadastradas. Os números indicam a ordem de visita.'
          : 'Disposição esquemática (sem escala). Os números indicam a ordem de visita.'}
      </figcaption>
    </figure>
  )
}
