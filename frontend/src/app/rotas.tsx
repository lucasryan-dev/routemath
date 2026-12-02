import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { DistanciasPage } from '@/features/distancias/DistanciasPage'
import { HistoricoPage } from '@/features/historico/HistoricoPage'
import { LocaisPage } from '@/features/locais/LocaisPage'
import { MatrizLivrePage } from '@/features/matriz/MatrizLivrePage'
import { PainelPage } from '@/features/painel/PainelPage'
import { PlanejadorPage } from '@/features/planejador/PlanejadorPage'
import { NaoEncontradaPage } from './NaoEncontradaPage'

export const roteador = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <PainelPage /> },
      { path: 'locais', element: <LocaisPage /> },
      { path: 'distancias', element: <DistanciasPage /> },
      { path: 'planejar', element: <PlanejadorPage /> },
      { path: 'matriz', element: <MatrizLivrePage /> },
      { path: 'historico', element: <HistoricoPage /> },
      { path: '*', element: <NaoEncontradaPage /> },
    ],
  },
])
