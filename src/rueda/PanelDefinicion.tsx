import type { Definicion } from './definicion'

/** Lo que significa la palabra elegida en la rueda. Reserva altura para que los botones no salten. */
export function PanelDefinicion({ d }: { d: Definicion }) {
  return (
    <div aria-live="polite" className="mx-auto mt-3 grid min-h-38 max-w-[430px] content-start gap-1.5 px-4.5">
      <b className="font-display text-guia">{d.titulo}</b>
      <p>{d.texto}</p>
      {d.otras && <p className="text-menor text-lila">También: {d.otras}.</p>}
      {d.pide && (
        <p>
          <b className="font-semibold">Suele pedir</b> {d.pide}.
        </p>
      )}
    </div>
  )
}
