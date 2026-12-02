import { Link } from 'react-router-dom'
import { CabecalhoPagina, Cartao, ConteudoDaConsulta, EstadoErro, EstadoVazio, Selo } from '@/components/ui'
import { rotuloAlgoritmo } from '@/lib/algoritmos'
import { cx } from '@/lib/cx'
import { paresFaltando, totalDePares } from '@/lib/distancias'
import { formatarDataHora, formatarKm, plural } from '@/lib/formato'
import { useIndiceDeDistancias } from '@/features/distancias/consultas'
import { useHistorico } from '@/features/historico/consultas'
import { apenasClientes, apenasDepositos, useLocais } from '@/features/locais/consultas'
import pagina from '../pagina.module.css'
import estilos from './painel.module.css'

const ULTIMOS = 6

function Indicador({ rotulo, valor, nota }: { rotulo: string; valor: string | number; nota?: string }) {
  return (
    <div className={estilos.indicador}>
      <div className={estilos.indicadorRotulo}>{rotulo}</div>
      <div className={cx(estilos.indicadorValor, 'num')}>{valor}</div>
      {nota && <div className={estilos.indicadorNota}>{nota}</div>}
    </div>
  )
}

export function PainelPage() {
  const locais = useLocais()
  const { consulta: distancias, indice } = useIndiceDeDistancias()
  const historico = useHistorico()

  const lista = locais.data ?? []
  const depositos = apenasDepositos(lista).length
  const clientes = apenasClientes(lista).length
  const pares = totalDePares(lista.length)
  const faltando = paresFaltando(
    lista.map((l) => l.id),
    indice,
  ).length
  const carregado = locais.isSuccess && distancias.isSuccess
  const valor = (n: string | number) => (carregado ? n : '–')

  const temLocais = depositos > 0 && clientes > 0
  const temDistancias = temLocais && faltando === 0
  const temCalculo = (historico.data?.length ?? 0) > 0

  const passos = [
    {
      para: '/locais',
      titulo: 'Cadastrar locais',
      texto: temLocais ? `${plural(depositos, 'depósito', 'depósitos')} e ${plural(clientes, 'cliente', 'clientes')}` : 'Um depósito e os clientes a visitar.',
      concluido: temLocais,
    },
    {
      para: '/distancias',
      titulo: 'Informar distâncias',
      texto: !temLocais
        ? 'A distância em km entre cada par de locais.'
        : faltando === 0
          ? 'Todos os pares preenchidos.'
          : `${plural(faltando, 'par', 'pares')} sem distância.`,
      concluido: temDistancias,
    },
    {
      para: '/planejar',
      titulo: 'Calcular a rota',
      texto: 'Held-Karp (ótimo), vizinho mais próximo, ou a comparação dos dois.',
      concluido: temCalculo,
    },
  ]

  return (
    <>
      <CabecalhoPagina
        titulo="Painel"
        descricao="Otimização matemática de rotas de entrega: um depósito, vários clientes e a menor distância total."
      />

      {locais.isError ? (
        <Cartao className={estilos.indicadores}>
          <EstadoErro erro={locais.error} aoTentarNovamente={() => void locais.refetch()} />
        </Cartao>
      ) : (
        <div className={estilos.indicadores}>
          <Indicador rotulo="Depósitos" valor={valor(depositos)} />
          <Indicador rotulo="Clientes" valor={valor(clientes)} />
          <Indicador
            rotulo="Distâncias cadastradas"
            valor={valor(`${pares - faltando}/${pares}`)}
            nota={carregado && pares > 0 ? (faltando === 0 ? 'Matriz completa' : 'pares origem → destino') : undefined}
          />
          <Indicador rotulo="Cálculos no histórico" valor={historico.isSuccess ? historico.data.length : '–'} />
        </div>
      )}

      <div className={estilos.grade}>
        <Cartao titulo="Fluxo de trabalho">
          <ol className={estilos.passos}>
            {passos.map((passo, i) => (
              <li key={passo.para}>
                <Link to={passo.para} className={cx(estilos.passo, carregado && passo.concluido && estilos.concluido)}>
                  <span className={estilos.passoNumero} aria-hidden="true">
                    {carregado && passo.concluido ? '✓' : i + 1}
                  </span>
                  <span>
                    <span className={estilos.passoTitulo}>{passo.titulo}</span>
                    <span className={estilos.passoTexto} style={{ display: 'block' }}>
                      {passo.texto}
                    </span>
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </Cartao>

        <Cartao titulo="Últimos cálculos" acoes={<Link to="/historico">Ver histórico →</Link>} semRespiro>
          <ConteudoDaConsulta consulta={historico}>
            {(dados) =>
              dados.length === 0 ? (
                <EstadoVazio titulo="Nenhum cálculo registrado">As rotas calculadas aparecem aqui.</EstadoVazio>
              ) : (
                <div className={pagina.rolagem}>
                  <table className={pagina.tabela}>
                    <thead>
                      <tr>
                        <th>Data</th>
                        <th>Algoritmo</th>
                        <th className={pagina.direita}>Locais</th>
                        <th className={pagina.direita}>Distância</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dados.slice(0, ULTIMOS).map((item) => (
                        <tr key={item.id}>
                          <td className="num">{formatarDataHora(item.dataCalculo)}</td>
                          <td>
                            <Selo tom={item.otima ? 'otima' : 'gulosa'}>{rotuloAlgoritmo(item.algoritmo)}</Selo>
                          </td>
                          <td className={`${pagina.direita} num`}>{Math.max(0, item.rota.length - 1)}</td>
                          <td className={`${pagina.direita} num`}>{formatarKm(item.distanciaTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            }
          </ConteudoDaConsulta>
        </Cartao>
      </div>
    </>
  )
}
