import { Link } from 'react-router-dom'
import { Cartao, EstadoVazio } from '@/components/ui'

export function NaoEncontradaPage() {
  return (
    <Cartao>
      <EstadoVazio titulo="Página não encontrada" acao={<Link to="/">Voltar ao painel</Link>}>
        O endereço acessado não existe no RouteMath.
      </EstadoVazio>
    </Cartao>
  )
}
