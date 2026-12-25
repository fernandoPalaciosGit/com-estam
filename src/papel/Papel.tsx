import { useEffect, useId, useRef, useState } from 'react'
import { botonPrincipal, botonSecundario } from '../ui/estilos'
import { compartir, HOJA, opcionesHoja, pedirHoja } from './entrega'

const conIcono = 'flex items-center justify-center gap-2'

const Icono = ({ trazo }: { trazo: string }) => (
  <svg viewBox="0 0 24 24" className="size-6 flex-none" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={trazo} />
  </svg>
)

/** Ofrece la hoja de papel de la rueda, desde el centro de la rueda. */
export function Papel({ onCerrar }: { onCerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const hoja = useRef<Promise<File> | null>(null)
  const [error, setError] = useState(false)
  const id = useId()
  const opciones = opcionesHoja()

  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])

  // Se pide al abrir: Safari solo deja abrir el menú de compartir justo después del toque.
  useEffect(() => {
    if (!opciones.compartir) return
    hoja.current = pedirHoja()
    hoja.current.catch(() => {})
  }, [opciones.compartir])

  const alCompartir = async () => {
    setError(false)
    try {
      if (await compartir(await (hoja.current ?? pedirHoja()))) onCerrar()
    } catch {
      setError(true)
      // El siguiente intento la vuelve a pedir.
      hoja.current = null
    }
  }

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
          La rueda, en papel
        </h2>
        <p>Una hoja con más de cien palabras para nombrar lo que sientes. Imprímela, tenla a la vista o llévala al grupo.</p>
        <div className="grid auto-cols-fr grid-flow-col gap-2.5">
          {opciones.descargar && (
            <a href={HOJA} download className={`${botonPrincipal} ${conIcono}`}>
              <Icono trazo="M12 3v12M7.5 10.5 12 15l4.5-4.5M4 20h16" />
              Descargar
            </a>
          )}
          {opciones.compartir && (
            <button type="button" className={`${opciones.descargar ? botonSecundario : botonPrincipal} ${conIcono}`} onClick={alCompartir}>
              <Icono trazo="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
              {opciones.descargar ? 'Compartir' : 'Guardar o compartir'}
            </button>
          )}
        </div>
        {error && <p role="alert">No se ha podido compartir la hoja. Vuelve a intentarlo.</p>}
      </div>
      {/* Al final, para que el foco empiece en la acción principal. */}
      <button type="button" aria-label="Cerrar" className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-relleno" onClick={onCerrar}>
        <Icono trazo="M6 6l12 12M18 6 6 18" />
      </button>
    </dialog>
  )
}
