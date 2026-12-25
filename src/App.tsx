import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Registro as TRegistro } from './domain/registro'
import { Diario } from './diario/Diario'
import { diarioLocal, pedirPersistencia, type DiarioRepo } from './diario/repo'
import { useDiario } from './diario/useDiario'
import { cerrar, estaVacio, flujo as avanzar, iniciar, type EstadoFlujo } from './registro/flujo'
import { AvisoAyuda, Cadena, FraseParaDecir, Nombre } from './registro/Proceso'
import { Registro } from './registro/Registro'
import { INICIO, type Ruta } from './navegacion/ruta'
import { useDeslizarAtras } from './navegacion/useDeslizarAtras'
import { useRuta } from './navegacion/useRuta'
import { Papel } from './papel/Papel'
import { definicion } from './rueda/definicion'
import { PanelDefinicion } from './rueda/PanelDefinicion'
import { Rueda } from './rueda/Rueda'
import { Aviso, type AvisoDatos } from './ui/Aviso'
import { Cabecera } from './ui/Cabecera'
import { botonClaro, botonSecundario } from './ui/estilos'

const TITULOS = { rueda: 'Què tens?', hoja: 'Què tens?', registro: 'Nuevo momento', hecho: 'Tu momento', diario: 'Diario' } as const

export default function App({ repo: repoInicial }: { repo?: DiarioRepo }) {
  const repo = useMemo(() => repoInicial ?? diarioLocal(), [repoInicial])
  const diario = useDiario(repo)
  const [flujo, setFlujo] = useState<EstadoFlujo | null>(null)
  const flujoActual = useRef(flujo)
  const [aviso, setAviso] = useState<AvisoDatos | null>(null)
  const [abiertos, setAbiertos] = useState<Set<string>>(new Set())
  const cerrarAviso = useCallback(() => setAviso(null), [])

  const cambiarFlujo = useCallback(
    (e: EstadoFlujo | null) => {
      flujoActual.current = e
      setFlujo(e)
      void repo.guardarBorrador(e)
    },
    [repo],
  )

  // Al moverse por el historial, el registro va al paso de esa entrada con todo lo contestado.
  const alLlegar = useCallback(
    (r: Ruta) => {
      if (r.vista !== 'registro') return true
      const e = flujoActual.current && avanzar(flujoActual.current, { tipo: 'ir', paso: r.paso })
      if (e?.paso !== r.paso) return false
      cambiarFlujo(e)
      return true
    },
    [cambiarFlujo],
  )
  const { ruta, abrir, reemplazar, volver, salirDelRegistro } = useRuta(alLlegar)
  const { vista } = ruta

  // Al cargar: se recupera el borrador y, si se recargó en medio de un registro, su paso.
  const rutaInicial = useRef(ruta)
  useEffect(() => {
    let vivo = true
    void pedirPersistencia()
    repo
      .leerBorrador()
      .catch(() => null)
      .then((b) => {
        if (!vivo || flujoActual.current) return
        flujoActual.current = b
        setFlujo(b)
        const r = rutaInicial.current
        if (r.vista === 'registro' && !alLlegar(r)) reemplazar(b ? { vista: 'registro', paso: b.paso } : INICIO)
      })
    return () => {
      vivo = false
    }
  }, [repo, alLlegar, reemplazar])

  useEffect(() => {
    document.title = vista === 'rueda' || vista === 'hoja' ? 'Com estam?' : `${TITULOS[vista]} · Com estam?`
  }, [vista])

  const inicio = ruta.vista === 'rueda' ? ruta : INICIO
  const pendiente = !!flujo && !estaVacio(flujo)

  /** Una entrada por paso, para poder volver desde donde se dejó hasta el primero. */
  const abrirRegistro = (e: EstadoFlujo) => {
    cambiarFlujo(e)
    for (let paso = 0; paso <= e.paso; paso++) abrir({ vista: 'registro', paso })
  }

  const empezar = () =>
    // Lo señalado en la rueda no se pierde: se contrasta con las pistas al ponerle nombre.
    abrirRegistro(pendiente ? flujo : iniciar(undefined, inicio.familia ? { familia: inicio.familia, matiz: inicio.palabra } : undefined))

  const seguir = () => {
    const e = avanzar(flujo!, { tipo: 'siguiente' })
    if (e.paso === flujo!.paso) return
    cambiarFlujo(e)
    abrir({ vista: 'registro', paso: e.paso })
  }

  const descartar = () => {
    const e = flujo!
    cambiarFlujo(null)
    salirDelRegistro()
    setAviso({
      texto: e.borrador.id ? 'Cambios descartados' : 'Registro descartado',
      accion: { etiqueta: 'Deshacer', hacer: () => abrirRegistro(e) },
    })
  }

  const terminar = async (e: EstadoFlujo) => {
    const r = cerrar(e.borrador, Date.now(), () => crypto.randomUUID())
    salirDelRegistro({ vista: 'hecho', id: r.id })
    cambiarFlujo(null)
    try {
      await diario.guardar(r)
    } catch {
      setAviso({ texto: 'No se ha guardado.', accion: { etiqueta: 'Reintentar', hacer: () => void diario.guardar(r) } })
    }
  }

  const borrar = async (r: TRegistro) => {
    try {
      await diario.borrar(r)
      setAviso({ texto: 'Borrado', accion: { etiqueta: 'Deshacer', hacer: () => void diario.guardar(r) } })
    } catch {
      setAviso({ texto: 'No se ha podido borrar.' })
    }
  }

  const copiar = async (t: string) => {
    try {
      await navigator.clipboard.writeText(t)
      setAviso({ texto: 'Copiado' })
    } catch {
      setAviso({ texto: 'No se ha podido copiar. Mantén pulsado el texto.' })
    }
  }

  const d = definicion(inicio.familia, inicio.palabra)
  const guardado = ruta.vista === 'hecho' && diario.registros.find((r) => r.id === ruta.id)
  const enPortada = vista === 'hoja' || (vista === 'rueda' && !inicio.familia)
  const atras = enPortada ? undefined : volver
  const deslizar = useDeslizarAtras(atras)
  const accionCabecera = 'min-h-11 rounded-xl px-3.5 py-2 font-semibold text-lila'

  return (
    <>
      <Cabecera titulo={vista === 'registro' && flujo?.borrador.id ? 'Editar momento' : TITULOS[vista]} onVolver={atras}>
        {(vista === 'rueda' || vista === 'hoja') && (
          <button type="button" className={accionCabecera} onClick={() => abrir({ vista: 'diario' })}>
            Diario
          </button>
        )}
        {vista === 'registro' && pendiente && (
          <button type="button" className={accionCabecera} onClick={descartar}>
            {flujo.borrador.id ? 'Cancelar' : 'Descartar'}
          </button>
        )}
      </Cabecera>

      <main {...deslizar} className="touch-pan-y touch-pinch-zoom">
        {(vista === 'rueda' || vista === 'hoja') && (
          <section>
            <div className="bg-berenjena px-1.5 pt-1 pb-6.5 text-white">
              <Rueda
                familia={inicio.familia}
                palabra={inicio.palabra}
                onFamilia={(familia) => (familia ? abrir({ vista: 'rueda', familia, palabra: null }) : volver())}
                onPalabra={(palabra) => reemplazar({ ...inicio, palabra })}
                onHoja={() => abrir({ vista: 'hoja' })}
              />
              <PanelDefinicion d={d} />
              <div className="mx-auto mt-3.5 max-w-[430px] px-4.5">
                <button type="button" className={botonClaro} onClick={empezar}>
                  {pendiente ? 'Seguir con el registro' : inicio.familia ? `Registrar un momento de ${d.titulo.toLowerCase()}` : 'Registrar un momento'}
                </button>
              </div>
            </div>
            <div className="mx-auto grid max-w-[620px] gap-2.5 px-4.5 pt-6 pb-10">
              <h3 className="text-guia">Analizar no es sentir</h3>
              <p>
                Aquí no hace falta explicar nada. Eliges un momento concreto y empiezas por lo que notó el cuerpo. La app te
                propone una emoción a partir de tus pistas, pero no la adivina: la última palabra es tuya.
              </p>
              <p className="text-suave">
                Suele llevar un minuto y se queda en este dispositivo. Escribe sobre ti y deja fuera los nombres y las historias
                de otras personas.
              </p>
            </div>
          </section>
        )}

        {vista === 'registro' && flujo && (
          <Registro
            estado={flujo}
            onCambiar={cambiarFlujo}
            onSeguir={seguir}
            onTerminar={terminar}
          />
        )}

        {guardado && (
          <section className="mx-auto grid max-w-[620px] gap-4.5 px-4.5 pt-4.5 pb-10">
            <Nombre r={guardado} />
            <AvisoAyuda r={guardado} />
            <FraseParaDecir r={guardado} onCopiar={copiar} />
            <h3 className="mt-2 text-guia">Así fue el proceso</h3>
            <Cadena r={guardado} />
            <button type="button" className={botonSecundario} onClick={() => abrir({ vista: 'diario' })}>
              Ir al diario
            </button>
          </section>
        )}

        {vista === 'hecho' && !guardado && !diario.cargando && (
          <p className="mx-auto max-w-[620px] px-4.5 pt-6">Este momento ya no está en tu diario.</p>
        )}

        {vista === 'diario' && (
          <Diario
            {...diario}
            abiertos={abiertos}
            setAbiertos={setAbiertos}
            onEmpezar={empezar}
            onEditar={(r) => abrirRegistro(iniciar(r))}
            onBorrar={borrar}
            onCopiar={copiar}
            onAvisar={(texto) => setAviso({ texto })}
          />
        )}
      </main>

      {vista === 'hoja' && <Papel onCerrar={volver} />}
      <Aviso aviso={aviso} onCerrar={cerrarAviso} />
    </>
  )
}
