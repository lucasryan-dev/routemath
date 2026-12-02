import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Distancia, Local } from '@/api'
import { CabecalhoPagina, Cartao, Carregando, EstadoErro, EstadoVazio } from '@/components/ui'
import { paresFaltando, totalDePares } from '@/lib/distancias'
import type { IndiceDistancias, Par } from '@/lib/distancias'
import { useLocais } from '@/features/locais/consultas'
import pagina from '../pagina.module.css'
import { useIndiceDeDistancias } from './consultas'
import estilos from './distancias.module.css'
import { FormularioDistancia } from './FormularioDistancia'
import { MatrizDeDistancias } from './MatrizDeDistancias'

function Editor({ locais, indice, distancias }: { locais: Local[]; indice: IndiceDistancias; distancias: Distancia[] }) {
  const ids = locais.map((l) => l.id)
  const faltando = paresFaltando(ids, indice)
  const total = totalDePares(locais.length)
  const preenchidos = total - faltando.length

  // Começa no primeiro par que ainda falta, para o preenchimento seguir em ordem.
  const [par, setPar] = useState<Par>(() => faltando[0] ?? { origemId: ids[0], destinoId: ids[1] })

  // O índice guarda só os km; o id (necessário para excluir) vem da lista da API.
  const idAtual =
    distancias.find((d) => d.origemId === par.origemId && d.destinoId === par.destinoId)?.id ?? null

  /** Depois de gravar, avança para o próximo par ainda sem distância. */
  function avancar(salvo: Par, bidirecional: boolean) {
    const proximo = faltando.find((f) => {
      const mesmo = f.origemId === salvo.origemId && f.destinoId === salvo.destinoId
      const inverso = f.origemId === salvo.destinoId && f.destinoId === salvo.origemId
      return !mesmo && !(bidirecional && inverso)
    })
    if (proximo) setPar(proximo)
  }

  return (
    <div className={pagina.duasColunas}>
      <Cartao titulo="Distância entre dois locais" descricao="Repetir um par atualiza o valor; um par já cadastrado pode ser excluído.">
        <FormularioDistancia
          locais={locais}
          indice={indice}
          par={par}
          aoMudarPar={setPar}
          aoSalvar={avancar}
          idAtual={idAtual}
        />
      </Cartao>

      <Cartao
        titulo="Matriz de distâncias"
        descricao="Linhas = origem, colunas = destino."
        semRespiro
        acoes={
          <div className={estilos.cobertura}>
            <div className={estilos.trilho} aria-hidden="true">
              <div className={estilos.barra} style={{ width: `${total ? (preenchidos / total) * 100 : 0}%` }} />
            </div>
            <span className="num">
              {preenchidos}/{total} pares
            </span>
            {faltando.length === 0 && <Link to="/planejar">Planejar rota →</Link>}
          </div>
        }
      >
        <MatrizDeDistancias locais={locais} indice={indice} selecionado={par} aoSelecionar={setPar} />
      </Cartao>
    </div>
  )
}

export function DistanciasPage() {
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
  } else if (locais.data.length < 2) {
    conteudo = (
      <Cartao>
        <EstadoVazio titulo="Cadastre pelo menos dois locais" acao={<Link to="/locais">Ir para Locais</Link>}>
          As distâncias ligam pares de locais; é preciso ter um depósito e ao menos um cliente.
        </EstadoVazio>
      </Cartao>
    )
  } else {
    conteudo = <Editor locais={locais.data} indice={indice} distancias={distancias.data} />
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Distâncias"
        descricao="As distâncias são os pesos das arestas do grafo. Para calcular uma rota, todos os pares entre os locais escolhidos precisam estar preenchidos."
      />
      {conteudo}
    </>
  )
}
