import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { ProvedorNotificacoes } from '@/components/ui'
import { queryClient } from './queryClient'
import { roteador } from './rotas'

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ProvedorNotificacoes>
        <RouterProvider router={roteador} />
      </ProvedorNotificacoes>
    </QueryClientProvider>
  )
}
