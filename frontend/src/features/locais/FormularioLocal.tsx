import { useState } from 'react'
import type { FormEvent } from 'react'
import { mensagemDeErro } from '@/api'
import type { Local, TipoLocal } from '@/api'
import { Botao, CampoSelecao, CampoTexto, useNotificacoes } from '@/components/ui'
import { lerDecimal } from '@/lib/formato'
import pagina from '../pagina.module.css'
import { useAtualizarLocal, useCriarLocal } from './consultas'

interface Erros {
  nome?: string
  latitude?: string
  longitude?: string
}

/** Texto vazio vira null; texto inválido ou fora da faixa vira erro. */
function lerCoordenada(texto: string, limite: number, nome: string): { valor: number | null; erro?: string } {
  if (texto.trim() === '') return { valor: null }
  const valor = lerDecimal(texto)
  if (!Number.isFinite(valor) || Math.abs(valor) > limite) {
    return { valor: null, erro: `${nome} deve estar entre -${limite} e ${limite}.` }
  }
  return { valor }
}

/** Número da API para o texto do campo (vírgula decimal, vazio quando null). */
const paraTexto = (valor?: number | null) => (valor == null ? '' : String(valor).replace('.', ','))

interface FormularioLocalProps {
  tipoInicial: TipoLocal
  /** Quando informado, o formulário edita esse local (PUT) em vez de cadastrar um novo. */
  emEdicao?: Local
  /** Chamado ao salvar ou cancelar a edição. */
  aoTerminarEdicao?: () => void
}

export function FormularioLocal({ tipoInicial, emEdicao, aoTerminarEdicao }: FormularioLocalProps) {
  // O componente é recriado (key) ao trocar de local, então o estado inicial basta.
  const [nome, setNome] = useState(emEdicao?.nome ?? '')
  const [tipo, setTipo] = useState<TipoLocal>(emEdicao?.tipo ?? tipoInicial)
  const [latitude, setLatitude] = useState(paraTexto(emEdicao?.latitude))
  const [longitude, setLongitude] = useState(paraTexto(emEdicao?.longitude))
  const [erros, setErros] = useState<Erros>({})

  const criar = useCriarLocal()
  const atualizar = useAtualizarLocal()
  const notificar = useNotificacoes()

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    const lat = lerCoordenada(latitude, 90, 'Latitude')
    const lon = lerCoordenada(longitude, 180, 'Longitude')
    const novosErros: Erros = {
      nome: !nome.trim()
        ? 'Informe o nome do local.'
        : nome.trim().length > 120
          ? 'O nome deve ter no máximo 120 caracteres.'
          : undefined,
      latitude: lat.erro ?? (lat.valor === null && lon.valor !== null ? 'Informe também a latitude.' : undefined),
      longitude: lon.erro ?? (lon.valor === null && lat.valor !== null ? 'Informe também a longitude.' : undefined),
    }
    setErros(novosErros)
    if (Object.values(novosErros).some(Boolean)) return

    const dados = { nome: nome.trim(), tipo, latitude: lat.valor, longitude: lon.valor }

    if (emEdicao) {
      atualizar.mutate(
        { id: emEdicao.id, local: dados },
        {
          onSuccess: (local) => {
            notificar.sucesso(`"${local.nome}" atualizado.`)
            aoTerminarEdicao?.()
          },
          onError: (erro) => notificar.erro(mensagemDeErro(erro)),
        },
      )
      return
    }

    criar.mutate(
      dados,
      {
        onSuccess: (local) => {
          notificar.sucesso(`${local.tipo === 'DEPOSITO' ? 'Depósito' : 'Cliente'} "${local.nome}" cadastrado.`)
          setNome('')
          setLatitude('')
          setLongitude('')
          // Depois do depósito, o próximo cadastro costuma ser um cliente.
          setTipo('CLIENTE')
        },
        onError: (erro) => notificar.erro(mensagemDeErro(erro)),
      },
    )
  }

  return (
    <form className={pagina.formulario} onSubmit={enviar} noValidate>
      <CampoTexto
        rotulo="Nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Ex.: Cliente A"
        maxLength={120}
        erro={erros.nome}
        autoComplete="off"
      />
      <CampoSelecao rotulo="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoLocal)}>
        <option value="DEPOSITO">Depósito</option>
        <option value="CLIENTE">Cliente</option>
      </CampoSelecao>
      <div className={pagina.linha}>
        <CampoTexto
          rotulo="Latitude"
          opcional
          inputMode="decimal"
          value={latitude}
          onChange={(e) => setLatitude(e.target.value)}
          placeholder="-23,55"
          erro={erros.latitude}
        />
        <CampoTexto
          rotulo="Longitude"
          opcional
          inputMode="decimal"
          value={longitude}
          onChange={(e) => setLongitude(e.target.value)}
          placeholder="-46,63"
          erro={erros.longitude}
        />
      </div>
      <p className={pagina.suave} style={{ fontSize: 12.5 }}>
        Com coordenadas, o grafo da rota é desenhado nas posições reais e a tela de distâncias sugere a
        distância em linha reta.
      </p>
      <div className={pagina.acoes}>
        <Botao type="submit" variante="primario" carregando={criar.isPending || atualizar.isPending}>
          {emEdicao ? 'Salvar alterações' : 'Cadastrar local'}
        </Botao>
        {emEdicao && (
          <Botao onClick={aoTerminarEdicao} disabled={atualizar.isPending}>
            Cancelar
          </Botao>
        )}
      </div>
    </form>
  )
}
