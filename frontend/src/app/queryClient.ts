import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Erros 4xx são definitivos; só vale repetir falha de rede ou 5xx.
      retry: (tentativas, erro) =>
        tentativas < 1 && !(erro instanceof ApiError && erro.status >= 400 && erro.status < 500),
    },
  },
})
