import { ALGORITMOS } from '@/lib/algoritmos'
import { cx } from '@/lib/cx'
import type { ModoDeCalculo } from './modelo'
import estilos from './SeletorDeModo.module.css'

const OPCOES: Array<{ valor: ModoDeCalculo; titulo: string; resumo: string }> = [
  { valor: 'COMPARAR', titulo: 'Comparar os dois', resumo: 'Roda os dois algoritmos e mostra a diferença.' },
  { valor: 'HELD_KARP', titulo: ALGORITMOS.HELD_KARP.rotulo, resumo: ALGORITMOS.HELD_KARP.resumo },
  {
    valor: 'VIZINHO_MAIS_PROXIMO',
    titulo: ALGORITMOS.VIZINHO_MAIS_PROXIMO.rotulo,
    resumo: ALGORITMOS.VIZINHO_MAIS_PROXIMO.resumo,
  },
]

interface SeletorDeModoProps {
  valor: ModoDeCalculo
  aoMudar: (modo: ModoDeCalculo) => void
  nome: string
}

export function SeletorDeModo({ valor, aoMudar, nome }: SeletorDeModoProps) {
  return (
    <fieldset className={estilos.grupo}>
      <legend className={estilos.legenda}>Algoritmo</legend>
      {OPCOES.map((opcao) => (
        <label key={opcao.valor} className={cx(estilos.opcao, valor === opcao.valor && estilos.selecionada)}>
          <input
            type="radio"
            name={nome}
            value={opcao.valor}
            checked={valor === opcao.valor}
            onChange={() => aoMudar(opcao.valor)}
          />
          <span>
            <span className={estilos.titulo}>{opcao.titulo}</span>
            <span className={estilos.resumo}>{opcao.resumo}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
