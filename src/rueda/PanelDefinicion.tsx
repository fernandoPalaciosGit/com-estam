import type { ReactNode } from 'react'
import { avisoCaja } from '../ui/estilos'
import type { Definicion } from './definicion'

const Dato = ({ nombre, children }: { nombre: string; children: ReactNode }) => (
  <p>
    <b className="font-semibold">{nombre}</b> {children}
  </p>
)

/** Lo que significa la palabra elegida en la rueda. Reserva altura para que los botones no salten. */
export function PanelDefinicion({ d }: { d: Definicion }) {
  return (
    <div aria-live="polite" className="mx-auto mt-3 grid min-h-38 max-w-[430px] content-start gap-2.5 px-4.5">
      <b className="font-display text-guia leading-tight">{d.titulo}</b>
      <p>{d.texto}</p>
      {d.ayuda && <p className={avisoCaja}>{d.ayuda}</p>}
      {d.suena && (
        <p className="border-l-3 border-lila pl-3">
          <span className="block text-menor text-lila">Suena a</span>«{d.suena}»
        </p>
      )}
      {d.elegir && (
        <div className="grid gap-1.5">
          <p className="text-menor text-lila">Para afinar, elige en la rueda:</p>
          {d.elegir.map((e) => (
            <Dato key={e.matiz} nombre={e.matiz}>
              {e.clave}.
            </Dato>
          ))}
        </div>
      )}
      {d.distinto && <p>{d.distinto}</p>}
      {d.cuerpo && <Dato nombre="En el cuerpo:">{d.cuerpo}.</Dato>}
      {d.pide && <Dato nombre="Suele pedir">{d.pide}.</Dato>}
      {d.otras && <p className="text-menor text-lila">También: {d.otras}.</p>}
    </div>
  )
}
