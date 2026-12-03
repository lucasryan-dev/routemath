# RouteMath — Front-end

Interface web do RouteMath (Fase 5 do roadmap): cadastro de locais e distâncias,
cálculo da rota e comparação entre **Held-Karp** e **Vizinho Mais Próximo**.
Consome a API REST descrita em [`../API.md`](../API.md).

## Tecnologias

- React 19 + TypeScript, com Vite
- React Router (navegação) e TanStack Query (cache e estado das chamadas à API)
- CSS Modules com tokens de design (tema claro e escuro automáticos)
- Vitest (testes) e Oxlint (lint)

## Como executar

Pré-requisitos: Node.js 20.19+ e o back-end rodando em `http://localhost:8080`.

```bash
npm install
```

```bash
npm run dev
```

Abra <http://localhost:5173>. Em desenvolvimento o Vite repassa `/api` para o
back-end (proxy), então não é preciso mexer no CORS. Para apontar para outro
endereço, copie `.env.example` para `.env.local` e ajuste `VITE_API_PROXY_TARGET`.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Checagem de tipos + build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm test` | Testes unitários |
| `npm run lint` | Lint |
| `npm run typecheck` | Só a checagem de tipos |

### Produção

O build em `dist/` é estático. Se ele for servido em uma origem diferente da API,
defina `VITE_API_URL` com a URL do back-end antes do build e libere a origem do
front em `CorsConfig.java`. Como o app usa rotas no navegador (`/locais`,
`/planejar`…), o servidor estático deve devolver `index.html` para caminhos
desconhecidos.

## Telas

| Rota | Tela | Endpoints |
|---|---|---|
| `/` | Painel: indicadores, fluxo de trabalho e últimos cálculos | `GET /api/locais`, `/api/distancias`, `/api/rotas` |
| `/locais` | Cadastro e lista de depósitos e clientes | `POST`/`GET /api/locais` |
| `/distancias` | Matriz de distâncias editável (clique na célula) | `POST`/`GET /api/distancias` |
| `/planejar` | Escolha de depósito, clientes e algoritmo; rota, grafo e comparação | `POST /api/rotas/calcular-por-locais` |
| `/matriz` | Matriz informada na hora, sem cadastros | `POST /api/rotas/calcular`, `/api/rotas/comparar` |
| `/historico` | Cálculos gravados, com filtro por algoritmo | `GET /api/rotas` |

A tela de planejamento valida antes de chamar a API: lista os pares de locais
sem distância e avisa quando a seleção passa do limite de 18 locais do Held-Karp.

## Estrutura

```
src/
├── main.tsx                 # ponto de entrada
├── app/                     # composição: provedores, roteador, cliente do React Query
├── api/                     # única camada que fala HTTP
│   ├── http.ts              #   fetch + tradução de erros ({ erro } / { erros }) em ApiError
│   ├── types.ts             #   contratos (espelham os DTOs do back-end)
│   └── locais.ts, distancias.ts, rotas.ts, queryKeys.ts
├── lib/                     # funções puras, sem React (todas com testes)
│   ├── distancias.ts        #   índice de pares, pares faltando, haversine
│   ├── matriz.ts            #   edição e validação da matriz livre
│   ├── grafo.ts             #   posição dos vértices (coordenadas reais ou círculo)
│   └── algoritmos.ts, formato.ts, cx.ts
├── components/
│   ├── ui/                  # kit visual: Botao, Cartao, Campo, Selo, Aviso, estados, notificações
│   └── layout/              # AppShell (menu lateral + área de conteúdo)
├── features/                # uma pasta por área do sistema
│   ├── locais/              #   página, formulário e consultas (hooks do React Query)
│   ├── distancias/
│   ├── planejador/
│   ├── matriz/
│   ├── historico/
│   ├── painel/
│   └── rotas/               #   exibição de rota compartilhada: grafo SVG, sequência, comparação
└── styles/                  # tokens.css (cores, espaços) e global.css
```

### Convenções

- **Dependências em um sentido só:** `features` → `components`/`lib`/`api`.
  `lib` não importa React; `api` não importa nada da interface.
- **Componentes não chamam `fetch`:** usam os hooks em `features/*/consultas.ts`,
  que por sua vez usam `api/`.
- **Um formato de rota para exibir:** as respostas por locais e por matriz são
  convertidas para `RotaExibida` (`features/rotas/modelo.ts`); grafo, sequência e
  comparação só conhecem esse formato.
- **Cores com significado:** verde = solução ótima (Held-Karp), âmbar = heurística
  gulosa. Todas as cores vêm de `styles/tokens.css`.
- **Importações absolutas** com `@/` (aponta para `src/`).

## Editar e excluir

Precisa da versão do back-end com os endpoints `PUT`/`DELETE`.

| Tela | O que dá para fazer | Endpoint |
| --- | --- | --- |
| Locais | **Editar** preenche o formulário; **Salvar alterações** grava | `PUT /api/locais/{id}` |
| Locais | **Excluir** apaga o local e as distâncias ligadas a ele | `DELETE /api/locais/{id}` |
| Distâncias | Selecionar um par já cadastrado mostra **Excluir distância** (com "bidirecional" marcado, apaga os dois sentidos) | `DELETE /api/distancias/{id}?bidirecional=` |
| Distâncias | Para alterar o km, basta salvar o par de novo | `POST /api/distancias` |
| Histórico | **Excluir** em cada linha e **Limpar histórico** | `DELETE /api/rotas/{id}` e `DELETE /api/rotas` |

Toda exclusão pede confirmação antes.

## Limitações conhecidas (dependem da API)

- O histórico mostra a sequência como números (ids de locais ou posições da
  matriz), porque a API não informa de qual tipo de cálculo cada registro veio.
