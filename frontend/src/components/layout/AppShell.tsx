import { Link, NavLink, Outlet } from 'react-router-dom'
import { cx } from '@/lib/cx'
import { useLocais } from '@/features/locais/consultas'
import estilos from './AppShell.module.css'

interface ItemDeNavegacao {
  para: string
  rotulo: string
  /** Número do passo no fluxo recomendado (cadastrar -> medir -> calcular). */
  passo?: number
}

const FLUXO: ItemDeNavegacao[] = [
  { para: '/locais', rotulo: 'Locais', passo: 1 },
  { para: '/distancias', rotulo: 'Distâncias', passo: 2 },
  { para: '/planejar', rotulo: 'Planejar rota', passo: 3 },
]

const FERRAMENTAS: ItemDeNavegacao[] = [
  { para: '/matriz', rotulo: 'Matriz livre' },
  { para: '/historico', rotulo: 'Histórico' },
]

function Item({ item }: { item: ItemDeNavegacao }) {
  return (
    <NavLink to={item.para} className={estilos.link} end={item.para === '/'}>
      {item.passo ? (
        <span className={estilos.passo} aria-hidden="true">
          {item.passo}
        </span>
      ) : (
        <span className={estilos.ponto} aria-hidden="true">
          •
        </span>
      )}
      {item.rotulo}
    </NavLink>
  )
}

function StatusDaApi() {
  const locais = useLocais()
  const [classe, texto] = locais.isPending
    ? [undefined, 'Conectando à API…']
    : locais.isError
      ? [estilos.luzErro, 'API indisponível']
      : [estilos.luzOk, 'API conectada']
  return (
    <div className={estilos.conexao} role="status">
      <span className={cx(estilos.luz, classe)} aria-hidden="true" />
      {texto}
    </div>
  )
}

export function AppShell() {
  return (
    <div className={estilos.casca}>
      <aside className={estilos.lateral}>
        <Link to="/" className={estilos.marca}>
          <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="7" fill="var(--otima)" />
            <path
              d="M8 23 L13 10 L21 20 L24 9"
              fill="none"
              stroke="var(--sobre-otima)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="5.5" y="20.5" width="5" height="5" rx="1" fill="var(--sobre-otima)" />
            <circle cx="13" cy="10" r="2.5" fill="var(--sobre-otima)" />
            <circle cx="21" cy="20" r="2.5" fill="var(--sobre-otima)" />
            <circle cx="24" cy="9" r="2.5" fill="var(--sobre-otima)" />
          </svg>
          <span>
            <span className={estilos.marcaNome}>RouteMath</span>
            <span className={estilos.marcaSub}>Otimização de rotas</span>
          </span>
        </Link>

        <nav className={estilos.nav} aria-label="Principal">
          <Item item={{ para: '/', rotulo: 'Painel' }} />
          <p className={estilos.grupo}>Fluxo</p>
          {FLUXO.map((item) => (
            <Item key={item.para} item={item} />
          ))}
          <p className={estilos.grupo}>Ferramentas</p>
          {FERRAMENTAS.map((item) => (
            <Item key={item.para} item={item} />
          ))}
        </nav>

        <div className={estilos.rodape}>
          <StatusDaApi />
        </div>
      </aside>

      <main className={estilos.conteudo}>
        <div className={estilos.miolo}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
