import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Icono } from './Icono'

/** Diálogo que sube desde abajo. Se cierra con la X, con Escape o tocando fuera. */
export function Dialogo({ titulo, onCerrar, children }: { titulo: string; onCerrar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={onCerrar}
      onClick={(e) => e.target === e.currentTarget && onCerrar()}
      className="mx-auto mt-auto mb-0 w-full max-w-[620px] rounded-t-3xl bg-fondo text-texto backdrop:bg-black/55"
    >
      <div className="grid gap-4 px-4.5 pt-7 pb-6">
        <h2 id={id} className="pr-12 text-titulo">
          {titulo}
        </h2>
        {children}
      </div>
      {/* Al final, para que el foco empiece en el contenido. */}
      <button type="button" aria-label="Cerrar" className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-relleno" onClick={onCerrar}>
        <Icono trazo="M6 6l12 12M18 6 6 18" />
      </button>
    </dialog>
  )
}
