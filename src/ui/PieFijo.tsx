import type { ReactNode } from 'react'

/** La acción principal, siempre a mano abajo. Va al final de una sección con `px-4.5`. */
export const PieFijo = ({ children }: { children: ReactNode }) => (
  <div className="sticky bottom-0 z-[2] -mx-4.5 mt-auto bg-fondo px-4.5 pt-3 pb-4">{children}</div>
)
