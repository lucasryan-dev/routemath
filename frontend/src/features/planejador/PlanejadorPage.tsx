import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { mensagemDeErro } from '@/api'
import type { Local } from '@/api'
import {
  Aviso,
  Botao,
  CabecalhoPagina,
  CampoSelecao,
  Cartao,
  Carregando,
  EstadoErro,
  EstadoVazio,
} from '@/components/ui'
import { MAX_LOCAIS_HELD_KARP } from '@/lib/algoritmos'
import { paresFaltando } from '@/lib/distancias'
import type { IndiceDistancias } from '@/lib/distancias'
import { plural } from '@/lib/formato'
import { useIndiceDeDistancias } from '@/features/distancias/consultas'
import { apenasClientes, apenasDepositos, useLocais } from '@/features/locais/consultas'
import { PainelDeResultado } from '@/features/rotas/PainelDeResultado'
import { usaHeldKarp } from '@/features/rotas/modelo'
import type { ModoDeCalculo } from '@/features/rotas/modelo'
import { SeletorDeModo } from '@/features/rotas/SeletorDeModo'
import pagina from '../pagina.module.css'
import estilos from './planejador.module.css'
import { usePlanejamento } from './usePlanejamento'

const MAX_PARES_LISTADOS = 5

interface PlanejadorProps {
  depositos: Local[]
  clientes: Local[]
  indice: IndiceDistancias
}

function Planejador({ depositos, clientes, indice }: PlanejadorProps) {
  const [depositoId, setDepositoId] = useState(depositos[0].id)
  const [selecionados, setSelecionados] = useState<ReadonlySet<number>>(() => new Set(clientes.map((c) => c.id)))
  const [modo, setModo] = useState<ModoDeCalculo>('COMPARAR')
  const planejamento = usePlanejamento()

  const deposito = depositos.find((d) => d.id === depositoId) ?? depositos[0]
  const clientesEscolhidos = useMemo(() => clientes.filter((c) => selecionados.has(c.id)), [clientes, selecionados])
  const totalDeLocais = 1 + clientesEscolhidos.length

  const nomes = useMemo(() => new Map([...depositos, ...clientes].map((l) => [l.id, l.nome])), [depositos, clientes])
  const faltando = useMemo(
    () => paresFaltando([deposito.id, ...clientesEscolhidos.map((c) => c.id)], indice),
    [deposito.id, clientesEscolhidos, indice],
  )
  const excedeLimite = usaHeldKarp(modo) && totalDeLocais > MAX_LOCAIS_HELD_KARP
  const podeCalcular = clientesEscolhidos.length > 0 && faltando.length === 0 && !excedeLimite

  function alternar(id: number) {
    setSelecionados((atuais) => {
      const novos = new Set(atuais)
      if (!novos.delete(id)) novos.add(id)
      return novos
    })
  }

  return (
    <div className={pagina.duasColunas}>
      <div className={estilos.lateral}>
        <Cartao titulo="Parâmetros da rota">
          <form
            className={pagina.formulario}
            onSubmit={(evento) => {
              evento.preventDefault()
              if (podeCalcular) planejamento.mutate({ deposito, clientes: clientesEscolhidos, modo, indice })
            }}
          >
            <CampoSelecao
              rotulo="Depósito"
              value={deposito.id}
              onChange={(e) => setDepositoId(Number(e.target.value))}
              dica="A rota começa e termina aqui."
            >
              {depositos.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nome}
                </option>
              ))}
            </CampoSelecao>

            <div>
              <div className={estilos.topoClientes}>
                <span className={estilos.rotulo} id="rotulo-clientes">
                  Clientes a visitar
                </span>
                <span className={estilos.contagem}>
                  {clientesEscolhidos.length} de {clientes.length}
                  {' · '}
                  <Botao
                    variante="fantasma"
                    tamanho="pequeno"
                    onClick={() =>
                      setSelecionados(
                        clientesEscolhidos.length === clientes.length ? new Set() : new Set(clientes.map((c) => c.id)),
                      )
                    }
                  >
                    {clientesEscolhidos.length === clientes.length ? 'Limpar' : 'Todos'}
                  </Botao>
                </span>
              </div>
              <div className={estilos.clientes} role="group" aria-labelledby="rotulo-clientes">
                {clientes.map((cliente) => (
                  <label key={cliente.id} className={estilos.cliente}>
                    <input
                      type="checkbox"
                      checked={selecionados.has(cliente.id)}
                      onChange={() => alternar(cliente.id)}
                    />
                    <span className={estilos.clienteNome}>{cliente.nome}</span>
                  </label>
                ))}
              </div>
            </div>

            <SeletorDeModo nome="modo-planejador" valor={modo} aoMudar={setModo} />

            {clientesEscolhidos.length === 0 && <Aviso>Selecione pelo menos um cliente.</Aviso>}

            {excedeLimite && (
              <Aviso tom="atencao" titulo={`Held-Karp aceita até ${MAX_LOCAIS_HELD_KARP} locais`}>
                Você selecionou {totalDeLocais} (depósito + clientes). Reduza a seleção ou use apenas o vizinho
                mais próximo.
              </Aviso>
            )}

            {faltando.length > 0 && (
              <Aviso tom="atencao" titulo={`Faltam ${plural(faltando.length, 'distância', 'distâncias')}`}>
                <ul className={estilos.listaFaltando}>
                  {faltando.slice(0, MAX_PARES_LISTADOS).map((par) => (
                    <li key={`${par.origemId}:${par.destinoId}`}>
                      {nomes.get(par.origemId)} → {nomes.get(par.destinoId)}
                    </li>
                  ))}
                  {faltando.length > MAX_PARES_LISTADOS && <li>e mais {faltando.length - MAX_PARES_LISTADOS}…</li>}
                </ul>
                <Link to="/distancias">Cadastrar distâncias</Link>
              </Aviso>
            )}

            <Botao type="submit" variante="primario" disabled={!podeCalcular} carregando={planejamento.isPending}>
              {modo === 'COMPARAR' ? 'Calcular e comparar' : 'Calcular rota'}
            </Botao>
          </form>
        </Cartao>
      </div>

      <div className={pagina.pilha} aria-live="polite">
        {planejamento.isError && (
          <Aviso tom="erro" titulo="Não foi possível calcular a rota">
            {mensagemDeErro(planejamento.error)}
          </Aviso>
        )}
        {planejamento.data ? (
          <PainelDeResultado resultado={planejamento.data} />
        ) : (
          !planejamento.isError && (
            <Cartao>
              <EstadoVazio titulo={planejamento.isPending ? 'Calculando…' : 'Nenhuma rota calculada ainda'}>
                Escolha o depósito, os clientes e o algoritmo. O resultado mostra a sequência de visitas, a
                distância total e o grafo da rota.
              </EstadoVazio>
            </Cartao>
          )
        )}
      </div>
    </div>
  )
}

export function PlanejadorPage() {
  const locais = useLocais()
  const { consulta: distancias, indice } = useIndiceDeDistancias()

  let conteudo
  if (locais.isPending || distancias.isPending) {
    conteudo = (
      <Cartao>
        <Carregando />
      </Cartao>
    )
  } else if (locais.isError || distancias.isError) {
    conteudo = (
      <Cartao>
        <EstadoErro
          erro={locais.error ?? distancias.error}
          aoTentarNovamente={() => {
            void locais.refetch()
            void distancias.refetch()
          }}
        />
      </Cartao>
    )
  } else {
    const depositos = apenasDepositos(locais.data)
    const clientes = apenasClientes(locais.data)
    conteudo =
      depositos.length === 0 || clientes.length === 0 ? (
        <Cartao>
          <EstadoVazio
            titulo={depositos.length === 0 ? 'Cadastre um depósito' : 'Cadastre ao menos um cliente'}
            acao={<Link to="/locais">Ir para Locais</Link>}
          >
            Uma rota precisa de um depósito e de pelo menos um cliente.
          </EstadoVazio>
        </Cartao>
      ) : (
        <Planejador depositos={depositos} clientes={clientes} indice={indice} />
      )
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Planejar rota"
        descricao="Calcula o ciclo de menor distância que parte do depósito, visita cada cliente uma vez e retorna — o Problema do Caixeiro-Viajante."
      />
      {conteudo}
    </>
  )
}
