import { useEffect, useId, useRef, type MouseEvent } from 'react'
import { botonPrincipal, botonSecundario } from '../ui/estilos'

const HOJA = '/rueda-de-las-emociones.pdf'

/** Ofrece la hoja de papel de la rueda, desde el centro de la rueda. */
export function Papel({ onCerrar }: { onCerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const fichero = useRef<File | null>(null)
  const id = useId()

  useEffect(() => {
    const d = ref.current!
    d.showModal()
    // Se pide ya: Safari solo deja abrir el menú de compartir justo después del toque.
    if (window.matchMedia?.('(pointer: coarse)').matches)
      fetch(HOJA)
        .then((r) => (r.ok ? r.blob() : null))
        .then((b) => {
          if (b) fichero.current = new File([b], HOJA.slice(1), { type: 'application/pdf' })
        })
        .catch(() => {})
    return () => d.close()
  }, [])

  // En el móvil, el menú de compartir (imprimir, guardar, enviar) es más útil que una
  // descarga escondida en Archivos. Si no se puede, el enlace descarga la hoja.
  const descargar = (e: MouseEvent) => {
    const datos = fichero.current && { files: [fichero.current] }
    if (!datos || !navigator.canShare?.(datos)) return
    e.preventDefault()
    navigator.share(datos).then(onCerrar, (error: unknown) => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) location.assign(HOJA)
    })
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
        <h2 id={id} className="text-titulo">
          La rueda, en papel
        </h2>
        <p>Una hoja con más de cien palabras para nombrar lo que sientes. Imprímela, tenla a la vista o llévala al grupo.</p>
        <a href={HOJA} download onClick={descargar} className={`${botonPrincipal} text-center`}>
          Descargar la hoja
        </a>
        <button type="button" className={botonSecundario} onClick={onCerrar}>
          Ahora no
        </button>
      </div>
    </dialog>
  )
}
