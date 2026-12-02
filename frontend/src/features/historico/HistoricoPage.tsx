import { useState } from 'react'
import { mensagemDeErro } from '@/api'
import type { RotaHistorico, TipoAlgoritmo } from '@/api'
import {
  Botao,
  CabecalhoPagina,
  CampoSelecao,
  Cartao,
  ConteudoDaConsulta,
  EstadoVazio,
  Selo,
  useNotificacoes,
} from '@/components/ui'
import { ALGORITMOS, rotuloAlgoritmo } from '@/lib/algoritmos'
import { formatarDataHora, formatarKm, formatarMs, plural } from '@/lib/formato'
import pagina from '../pagina.module.css'
import { useExcluirDoHistorico, useHistorico, useLimparHistorico } from './consultas'

type Filtro = 'TODOS' | TipoAlgoritmo

interface TabelaProps {
  itens: RotaHistorico[]
  aoExcluir: (item: RotaHistorico) => void
  excluindoId?: number
}

function Tabela({ itens, aoExcluir, excluindoId }: TabelaProps) {
  return (
    <div className={pagina.rolagem}>
      <table className={pagina.tabela}>
        <thead>
          <tr>
            <th className={pagina.direita}>Id</th>
            <th>Data</th>
            <th>Algoritmo</th>
            <th>Sequência</th>
            <th className={pagina.direita}>Distância</th>
            <th className={pagina.direita}>Tempo</th>
            <th className={pagina.direita}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => (
            <tr key={item.id}>
              <td className={`${pagina.direita} ${pagina.suave} num`}>{item.id}</td>
              <td className="num">{formatarDataHora(item.dataCalculo)}</td>
              <td>
                <Selo tom={item.otima ? 'otima' : 'gulosa'}>{rotuloAlgoritmo(item.algoritmo)}</Selo>
              </td>
              <td className="num">{item.rota.join(' → ')}</td>
              <td className={`${pagina.direita} num`}>{formatarKm(item.distanciaTotal)}</td>
              <td className={`${pagina.direita} num`}>{formatarMs(item.tempoCalculoMs)}</td>
              <td className={pagina.direita}>
                <Botao
                  tamanho="pequeno"
                  variante="perigo"
                  onClick={() => aoExcluir(item)}
                  carregando={item.id === excluindoId}
                >
                  Excluir
                </Botao>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function HistoricoPage() {
  const historico = useHistorico()
  const [filtro, setFiltro] = useState<Filtro>('TODOS')
  const excluir = useExcluirDoHistorico()
  const limpar = useLimparHistorico()
  const notificar = useNotificacoes()
  const total = historico.data?.length ?? 0

  function confirmarExclusao(item: RotaHistorico) {
    if (!window.confirm(`Excluir o cálculo #${item.id} do histórico?`)) return
    excluir.mutate(item.id, {
      onSuccess: () => notificar.sucesso(`Cálculo #${item.id} excluído.`),
      onError: (erro) => notificar.erro(mensagemDeErro(erro)),
    })
  }

  function confirmarLimpeza() {
    if (!window.confirm(`Apagar todo o histórico (${plural(total, 'cálculo', 'cálculos')})? Não dá para desfazer.`)) return
    limpar.mutate(undefined, {
      onSuccess: () => notificar.sucesso('Histórico apagado.'),
      onError: (erro) => notificar.erro(mensagemDeErro(erro)),
    })
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Histórico"
        descricao="Cálculos gravados pelo back-end, do mais recente para o mais antigo."
        acoes={
          <div className={pagina.acoes}>
            <Botao onClick={() => void historico.refetch()} carregando={historico.isRefetching}>
              Atualizar
            </Botao>
            <Botao variante="perigo" onClick={confirmarLimpeza} carregando={limpar.isPending} disabled={total === 0}>
              Limpar histórico
            </Botao>
          </div>
        }
      />
      <Cartao
        titulo="Cálculos salvos"
        descricao="Na sequência, os números são ids de locais (cálculo por locais) ou posições da matriz (matriz livre)."
        semRespiro
        acoes={
          <div style={{ minWidth: 220 }}>
            <CampoSelecao rotulo="Filtrar por algoritmo" value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)}>
              <option value="TODOS">Todos</option>
              <option value="HELD_KARP">{ALGORITMOS.HELD_KARP.rotulo}</option>
              <option value="VIZINHO_MAIS_PROXIMO">{ALGORITMOS.VIZINHO_MAIS_PROXIMO.rotulo}</option>
            </CampoSelecao>
          </div>
        }
      >
        <ConteudoDaConsulta consulta={historico}>
          {(dados) => {
            const itens = filtro === 'TODOS' ? dados : dados.filter((item) => item.algoritmo === filtro)
            if (dados.length === 0) {
              return <EstadoVazio titulo="Nenhum cálculo registrado">Calcule uma rota para vê-la aqui.</EstadoVazio>
            }
            if (itens.length === 0) {
              return <EstadoVazio titulo="Nenhum cálculo com esse algoritmo" />
            }
            return (
              <>
                <Tabela
                  itens={itens}
                  aoExcluir={confirmarExclusao}
                  excluindoId={excluir.isPending ? excluir.variables : undefined}
                />
                <p className={pagina.suave} style={{ padding: 'var(--e-3) var(--e-5)', fontSize: 12.5 }}>
                  {plural(itens.length, 'cálculo', 'cálculos')}
                  {filtro !== 'TODOS' && ` de ${dados.length}`}
                </p>
              </>
            )
          }}
        </ConteudoDaConsulta>
      </Cartao>
    </>
  )
}
