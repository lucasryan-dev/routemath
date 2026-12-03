import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const alvoDaApi = env.VITE_API_PROXY_TARGET || 'http://localhost:8080'

  return {
    plugins: [react()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      // Em desenvolvimento o front chama /api na própria origem e o Vite repassa
      // para o Spring Boot. O cabeçalho Origin é removido porque o Spring trata
      // como CORS qualquer requisição que o traga e responde 403 quando a origem
      // não está em CorsConfig.java (ex.: 127.0.0.1 ou uma porta diferente).
      proxy: {
        '/api': {
          target: alvoDaApi,
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('proxyReq', (requisicao) => requisicao.removeHeader('origin'))
          },
        },
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  }
})
