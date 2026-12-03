import { useState } from 'react'
import { Link } from 'react-router-dom'
import { mensagemDeErro } from '@/api'
import type { Local } from '@/api'
import { Botao, CabecalhoPagina, Cartao, ConteudoDaConsulta, EstadoVazio, Selo, useNotificacoes } from '@/components/ui'
import { formatarCoordenada, plural } from '@/lib/formato'
import pagina from '../pagina.module.css'
import { apenasDepositos, useExcluirLocal, useLocais } from './consultas'
import { FormularioLocal } from './FormularioLocal'

interface TabelaDeLocaisProps {
  locais: Local[]
  emEdicaoId?: number
  aoEditar: (local: Local) => void
  aoExcluir: (local: Local) => void
  excluindoId?: number
}

function TabelaDeLocais({ locais, emEdicaoId, aoEditar, aoExcluir, excluindoId }: TabelaDeLocaisProps) {
  if (locais.length === 0) {
    return (
      <EstadoVazio titulo="Nenhum local cadastrado">
        Comece pelo depósito e depois cadastre os clientes que receberão as entregas.
      </EstadoVazio>
    )
  }
  return (
    <div className={pagina.rolagem}>
      <table className={pagina.tabela}>
        <thead>
          <tr>
            <th className={pagina.direita}>Id</th>
            <th>Nome</th>
            <th>Tipo</th>
            <th>Coordenadas</th>
            <th className={pagina.direita}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {locais.map((local) => (
            <tr key={local.id} aria-current={local.id === emEdicaoId || undefined}>
              <td className={`${pagina.direita} ${pagina.suave} num`}>{local.id}</td>
              <td>{local.nome}</td>
              <td>
                <Selo tom={local.tipo === 'DEPOSITO' ? 'otima' : 'neutro'}>
                  {local.tipo === 'DEPOSITO' ? 'Depósito' : 'Cliente'}
                </Selo>
              </td>
              <td className="num">
                {local.latitude != null && local.longitude != null ? (
                  `${formatarCoordenada(local.latitude)}; ${formatarCoordenada(local.longitude)}`
                ) : (
                  <span className={pagina.suave}>—</span>
                )}
              </td>
              <td className={pagina.direita}>
                <div className={pagina.acoesLinha}>
                  <Botao tamanho="pequeno" onClick={() => aoEditar(local)} disabled={local.id === emEdicaoId}>
                    Editar
                  </Botao>
                  <Botao
                    tamanho="pequeno"
                    variante="perigo"
                    onClick={() => aoExcluir(local)}
                    carregando={local.id === excluindoId}
                  >
                    Excluir
                  </Botao>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function LocaisPage() {
  const locais = useLocais()
  const excluir = useExcluirLocal()
  const notificar = useNotificacoes()
  const [emEdicao, setEmEdicao] = useState<Local>()

  const total = locais.data?.length ?? 0
  const semDeposito = locais.data ? apenasDepositos(locais.data).length === 0 : false

  function confirmarExclusao(local: Local) {
    const ok = window.confirm(
      `Excluir "${local.nome}"?\n\nAs distâncias ligadas a esse local também serão apagadas.`,
    )
    if (!ok) return
    excluir.mutate(local.id, {
      onSuccess: () => {
        notificar.sucesso(`"${local.nome}" excluído.`)
        if (emEdicao?.id === local.id) setEmEdicao(undefined)
      },
      onError: (erro) => notificar.erro(mensagemDeErro(erro)),
    })
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Locais"
        descricao="Os locais são os vértices do grafo: um depósito, de onde a rota parte e para onde retorna, e os clientes a visitar."
      />
      <div className={pagina.duasColunas}>
        <Cartao
          titulo={emEdicao ? `Editar local #${emEdicao.id}` : 'Novo local'}
          descricao={emEdicao ? 'Altere os dados e salve, ou cancele para voltar ao cadastro.' : undefined}
        >
          {/* A chave recria o formulário ao trocar de modo, de local editado ou de tipo sugerido. */}
          <FormularioLocal
            key={emEdicao ? `editar-${emEdicao.id}` : `novo-${semDeposito}`}
            tipoInicial={semDeposito ? 'DEPOSITO' : 'CLIENTE'}
            emEdicao={emEdicao}
            aoTerminarEdicao={() => setEmEdicao(undefined)}
          />
        </Cartao>

        <Cartao
          titulo="Locais cadastrados"
          descricao={locais.data ? plural(total, 'local', 'locais') : undefined}
          acoes={total >= 2 ? <Link to="/distancias">Cadastrar distâncias →</Link> : undefined}
          semRespiro
        >
          <ConteudoDaConsulta consulta={locais}>
            {(dados) => (
              <TabelaDeLocais
                locais={dados}
                emEdicaoId={emEdicao?.id}
                aoEditar={setEmEdicao}
                aoExcluir={confirmarExclusao}
                excluindoId={excluir.isPending ? excluir.variables : undefined}
              />
            )}
          </ConteudoDaConsulta>
        </Cartao>
      </div>
    </>
  )
}
