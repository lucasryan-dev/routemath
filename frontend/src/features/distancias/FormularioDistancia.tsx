import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { mensagemDeErro } from '@/api'
import type { Local } from '@/api'
import { Botao, CampoSelecao, CampoTexto, useNotificacoes } from '@/components/ui'
import { chaveDoPar, haversineKm } from '@/lib/distancias'
import type { IndiceDistancias, Par } from '@/lib/distancias'
import { formatarKm, formatarNumero, lerDecimal } from '@/lib/formato'
import pagina from '../pagina.module.css'
import { useExcluirDistancia, useSalvarDistancia } from './consultas'
import estilos from './distancias.module.css'

interface FormularioDistanciaProps {
  locais: readonly Local[]
  indice: IndiceDistancias
  par: Par
  aoMudarPar: (par: Par) => void
  /** Chamado após gravar; informa se o sentido contrário também foi gravado. */
  aoSalvar: (par: Par, bidirecional: boolean) => void
  /** Id da distância origem → destino (null quando o par ainda não tem distância). */
  idAtual: number | null
}

function linhaReta(origem?: Local, destino?: Local): number | null {
  if (
    origem?.latitude == null ||
    origem.longitude == null ||
    destino?.latitude == null ||
    destino.longitude == null
  ) {
    return null
  }
  return haversineKm(origem.latitude, origem.longitude, destino.latitude, destino.longitude)
}

export function FormularioDistancia({ locais, indice, par, aoMudarPar, aoSalvar, idAtual }: FormularioDistanciaProps) {
  const [km, setKm] = useState('')
  const [bidirecional, setBidirecional] = useState(true)
  const [erro, setErro] = useState<string>()
  const campoKm = useRef<HTMLInputElement>(null)

  const salvar = useSalvarDistancia()
  const excluir = useExcluirDistancia()
  const notificar = useNotificacoes()

  const atual = indice.get(chaveDoPar(par.origemId, par.destinoId))
  const origem = locais.find((l) => l.id === par.origemId)
  const destino = locais.find((l) => l.id === par.destinoId)
  const sugestao = linhaReta(origem, destino)

  // Ao trocar de par, carrega o valor já cadastrado e leva o foco ao campo de km.
  useEffect(() => {
    setKm(atual === undefined ? '' : String(atual).replace('.', ','))
    setErro(undefined)
    campoKm.current?.focus({ preventScroll: true })
    campoKm.current?.select()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reage só à troca do par
  }, [par.origemId, par.destinoId])

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (par.origemId === par.destinoId) {
      setErro('A origem e o destino devem ser locais diferentes.')
      return
    }
    const valor = lerDecimal(km)
    if (!Number.isFinite(valor) || valor <= 0) {
      setErro('Informe uma distância maior que zero.')
      return
    }
    setErro(undefined)
    salvar.mutate(
      { origemId: par.origemId, destinoId: par.destinoId, distanciaKm: valor, bidirecional },
      {
        onSuccess: () => {
          notificar.sucesso(
            `${origem?.nome} ${bidirecional ? '↔' : '→'} ${destino?.nome}: ${formatarKm(valor)} ${
              atual === undefined ? 'cadastrada' : 'atualizada'
            }.`,
          )
          aoSalvar(par, bidirecional)
        },
        onError: (falha) => notificar.erro(mensagemDeErro(falha)),
      },
    )
  }

  function excluirPar() {
    if (idAtual === null) return
    const seta = bidirecional ? '↔' : '→'
    const ok = window.confirm(
      `Excluir a distância ${origem?.nome} ${seta} ${destino?.nome}?` +
        (bidirecional ? '\n\nO sentido contrário também será apagado.' : ''),
    )
    if (!ok) return
    excluir.mutate(
      { id: idAtual, bidirecional },
      {
        onSuccess: () => {
          notificar.sucesso(`Distância ${origem?.nome} ${seta} ${destino?.nome} excluída.`)
          setKm('')
        },
        onError: (falha) => notificar.erro(mensagemDeErro(falha)),
      },
    )
  }

  return (
    <form className={pagina.formulario} onSubmit={enviar} noValidate>
      <CampoSelecao
        rotulo="Origem"
        value={par.origemId}
        onChange={(e) => aoMudarPar({ ...par, origemId: Number(e.target.value) })}
      >
        {locais.map((local) => (
          <option key={local.id} value={local.id}>
            {local.nome}
          </option>
        ))}
      </CampoSelecao>
      <CampoSelecao
        rotulo="Destino"
        value={par.destinoId}
        onChange={(e) => aoMudarPar({ ...par, destinoId: Number(e.target.value) })}
      >
        {locais.map((local) => (
          <option key={local.id} value={local.id} disabled={local.id === par.origemId}>
            {local.nome}
          </option>
        ))}
      </CampoSelecao>
      <CampoTexto
        ref={campoKm}
        rotulo="Distância (km)"
        inputMode="decimal"
        value={km}
        onChange={(e) => setKm(e.target.value)}
        placeholder="Ex.: 4,5"
        erro={erro}
        dica={atual !== undefined ? `Valor atual: ${formatarKm(atual)}. Salvar substitui.` : 'Par ainda sem distância.'}
        autoComplete="off"
      />
      {sugestao !== null && sugestao > 0 && (
        <div className={estilos.sugestao}>
          <span>
            Linha reta pelas coordenadas: <strong className="num">{formatarKm(sugestao)}</strong>
          </span>
          <Botao variante="fantasma" onClick={() => setKm(formatarNumero(sugestao).replace(/\./g, ''))}>
            Usar
          </Botao>
        </div>
      )}
      <label className={pagina.caixa}>
        <input type="checkbox" checked={bidirecional} onChange={(e) => setBidirecional(e.target.checked)} />
        Mesma distância na volta (bidirecional)
      </label>
      {!bidirecional && (
        <p className={pagina.suave} style={{ fontSize: 12.5 }}>
          Mão única: só o sentido origem → destino será gravado.
        </p>
      )}
      <div className={pagina.acoes}>
        <Botao type="submit" variante="primario" carregando={salvar.isPending}>
          {atual === undefined ? 'Cadastrar distância' : 'Atualizar distância'}
        </Botao>
        {idAtual !== null && (
          <Botao variante="perigo" onClick={excluirPar} carregando={excluir.isPending} disabled={salvar.isPending}>
            Excluir distância
          </Botao>
        )}
      </div>
    </form>
  )
}
