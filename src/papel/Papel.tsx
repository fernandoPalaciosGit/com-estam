import { useEffect, useRef, useState } from 'react'
import { Dialogo } from '../ui/Dialogo'
import { compartir } from '../ui/compartir'
import { Icono } from '../ui/Icono'
import { botonPrincipal, botonSecundario } from '../ui/estilos'
import { HOJA, opcionesHoja, pedirHoja } from './entrega'

const conIcono = 'flex items-center justify-center gap-2'

/** Ofrece la hoja de papel de la rueda, desde el centro de la rueda. */
export function Papel({ onCerrar }: { onCerrar: () => void }) {
  const hoja = useRef<Promise<File> | null>(null)
  const [error, setError] = useState(false)
  const opciones = opcionesHoja()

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
    <Dialogo titulo="La rueda, en papel" onCerrar={onCerrar}>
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
    </Dialogo>
  )
}
