import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode, Ref, SelectHTMLAttributes } from 'react'
import { cx } from '@/lib/cx'
import estilos from './ui.module.css'

interface CampoBase {
  rotulo: string
  opcional?: boolean
  dica?: ReactNode
  erro?: string
}

function Moldura({
  id,
  rotulo,
  opcional,
  dica,
  erro,
  children,
}: CampoBase & { id: string; children: ReactNode }) {
  return (
    <div className={estilos.campo}>
      <label className={estilos.rotulo} htmlFor={id}>
        {rotulo} {opcional && <span className={estilos.opcional}>(opcional)</span>}
      </label>
      {children}
      {erro ? (
        <span className={estilos.erroCampo} id={`${id}-msg`} role="alert">
          {erro}
        </span>
      ) : (
        dica && (
          <span className={estilos.dica} id={`${id}-msg`}>
            {dica}
          </span>
        )
      )}
    </div>
  )
}

type CampoTextoProps = CampoBase & InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }

export function CampoTexto({ rotulo, opcional, dica, erro, className, id: idExterno, ...resto }: CampoTextoProps) {
  const idGerado = useId()
  const id = idExterno ?? idGerado
  return (
    <Moldura id={id} rotulo={rotulo} opcional={opcional} dica={dica} erro={erro}>
      <input
        id={id}
        className={cx(estilos.entrada, className)}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro || dica ? `${id}-msg` : undefined}
        {...resto}
      />
    </Moldura>
  )
}

type CampoSelecaoProps = CampoBase & SelectHTMLAttributes<HTMLSelectElement>

export function CampoSelecao({
  rotulo,
  opcional,
  dica,
  erro,
  className,
  id: idExterno,
  children,
  ...resto
}: CampoSelecaoProps) {
  const idGerado = useId()
  const id = idExterno ?? idGerado
  return (
    <Moldura id={id} rotulo={rotulo} opcional={opcional} dica={dica} erro={erro}>
      <select
        id={id}
        className={cx(estilos.entrada, className)}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro || dica ? `${id}-msg` : undefined}
        {...resto}
      >
        {children}
      </select>
    </Moldura>
  )
}
