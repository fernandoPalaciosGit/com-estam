import { useCallback, useEffect, useRef, useState } from 'react'
import { Dialogo } from '../ui/Dialogo'
import { compartir } from '../ui/compartir'
import { Icono } from '../ui/Icono'
import { botonPrincipal, botonSecundario } from '../ui/estilos'
import { direccion, FORMATOS, opcionesHoja, pedirHoja, type Formato, type FormatoId } from './entrega'
import { Miniatura } from './Miniatura'

const conIcono = 'flex items-center justify-center gap-2'

/** Ofrece las hojas para imprimir, desde el centro de la rueda: se elige una y se baja o se comparte. */
export function Papel({ onCerrar }: { onCerrar: () => void }) {
  const [formato, setFormato] = useState<Formato>(FORMATOS[0])
  const pedidas = useRef(new Map<FormatoId, Promise<File>>())
  const [error, setError] = useState(false)
  const opciones = opcionesHoja()

  const pedir = useCallback((f: Formato) => {
    const previa = pedidas.current.get(f.id)
    if (previa) return previa
    const pedida = pedirHoja(f)
    pedidas.current.set(f.id, pedida)
    // Si falla, el siguiente intento la vuelve a pedir.
    pedida.catch(() => pedidas.current.delete(f.id))
    return pedida
  }, [])

  // Se pide al elegirla: Safari solo deja abrir el menú de compartir justo después del toque.
  useEffect(() => {
    if (opciones.compartir) void pedir(formato)
  }, [opciones.compartir, pedir, formato])

  const elegir = (f: Formato) => {
    setError(false)
    setFormato(f)
  }

  const alCompartir = async () => {
    setError(false)
    try {
      if (await compartir(await pedir(formato))) onCerrar()
    } catch {
      setError(true)
    }
  }

  return (
    <Dialogo titulo="Hojas para imprimir" onCerrar={onCerrar}>
      <fieldset className="grid gap-2.5">
        <legend className="sr-only">Elige una hoja</legend>
        {FORMATOS.map((f) => (
          <label
            key={f.id}
            className="flex cursor-pointer items-center gap-3.5 rounded-2xl border-2 border-linea p-3 has-checked:border-accion has-checked:bg-relleno"
          >
            <Miniatura formato={f.id} />
            <span className="mr-auto grid gap-0.5">
              <span className="font-display text-guia leading-tight font-bold">{f.nombre}</span>
              <span id={`uso-${f.id}`} className="text-menor text-suave">
                {f.uso}
              </span>
            </span>
            <input
              type="radio"
              name="formato"
              aria-label={f.nombre}
              aria-describedby={`uso-${f.id}`}
              checked={f.id === formato.id}
              onChange={() => elegir(f)}
              className="size-5 flex-none accent-accion"
            />
          </label>
        ))}
      </fieldset>
      <div className="grid auto-cols-fr grid-flow-col gap-2.5">
        {opciones.descargar && (
          <a href={direccion(formato)} download className={`${botonPrincipal} ${conIcono}`}>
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
