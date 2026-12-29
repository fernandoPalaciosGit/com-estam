import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Registro as TRegistro } from './domain/registro'
import { Diario } from './diario/Diario'
import { diarioLocal, pedirPersistencia, type DiarioRepo } from './diario/repo'
import { useDiario } from './diario/useDiario'
import { cerrar, claveDe, estaVacio, flujo as avanzar, haCambiado, iniciar, NUEVO, type Borradores, type EstadoFlujo } from './registro/flujo'
import { pideAyudaAhora } from './domain/emocion'
import { AvisoAyuda, Cadena, FraseParaDecir, Nombre } from './registro/Proceso'
import { Registro } from './registro/Registro'
import { Pegatina } from './compartir/Pegatina'
import { QR } from './compartir/qr'
import { INICIO, type Ruta } from './navegacion/ruta'
import { useDeslizarAtras } from './navegacion/useDeslizarAtras'
import { useRuta } from './navegacion/useRuta'
import { Papel } from './papel/Papel'
import { definicion } from './rueda/definicion'
import { PanelDefinicion } from './rueda/PanelDefinicion'
import { Rueda } from './rueda/Rueda'
import { Aviso, type AvisoDatos } from './ui/Aviso'
import { Cabecera } from './ui/Cabecera'
import { PieFijo } from './ui/PieFijo'
import { botonClaro, botonPrincipal, botonSecundario } from './ui/estilos'

const TITULOS = { rueda: 'Què tens?', hoja: 'Què tens?', registro: 'Nuevo momento', hecho: 'Tu momento', diario: 'Diario' } as const

const APP = { title: 'Com estam?', text: 'Ponle nombre a lo que sientes.', url: 'https://comestam.estoyenello.app/' }
/** Los de las familias de la rueda. */
const COLORES = ['#8fd6bf', '#ffd23f', '#ffa45c', '#ff7a66', '#ff9ac4', '#82b8f0']

/** El mismo título que `index.html`: es el que enseñan los buscadores. */
const TITULO_WEB = 'Rueda de las emociones interactiva – Com estam?'

export default function App({ repo: repoInicial }: { repo?: DiarioRepo }) {
  const repo = useMemo(() => repoInicial ?? diarioLocal(), [repoInicial])
  const diario = useDiario(repo)
  const [borradores, setBorradores] = useState<Borradores>({})
  const borradoresActuales = useRef(borradores)
  const [aviso, setAviso] = useState<AvisoDatos | null>(null)
  const [abiertos, setAbiertos] = useState<Set<string>>(new Set())
  const cerrarAviso = useCallback(() => setAviso(null), [])

  const ponerBorradores = useCallback((b: Borradores) => {
    borradoresActuales.current = b
    setBorradores(b)
  }, [])

  const cambiarFlujo = useCallback(
    (e: EstadoFlujo) => {
      ponerBorradores({ ...borradoresActuales.current, [claveDe(e)]: e })
      void repo.guardarBorrador(e)
    },
    [repo, ponerBorradores],
  )

  const quitarFlujo = (clave: string) => {
    const { [clave]: _, ...resto } = borradoresActuales.current
    ponerBorradores(resto)
    void repo.quitarBorrador(clave)
  }

  // Al moverse por el historial, el registro va al paso de esa entrada con todo lo contestado.
  const alLlegar = useCallback(
    (r: Ruta) => {
      if (r.vista !== 'registro') return true
      const actual = borradoresActuales.current[r.id ?? NUEVO]
      if (!actual) return false
      const e = avanzar(actual, { tipo: 'ir', paso: r.paso })
      if (e.paso !== r.paso) return false
      cambiarFlujo(e)
      return true
    },
    [cambiarFlujo],
  )
  const { ruta, abrir, irA, irAlInicio, reemplazar, volver, salirDelRegistro } = useRuta(alLlegar)
  const { vista } = ruta

  // Al cargar: se recupera lo que quedó sin terminar y, si se recargó en medio de un registro, su paso.
  const rutaInicial = useRef(ruta)
  useEffect(() => {
    let vivo = true
    void pedirPersistencia()
    repo
      .leerBorradores()
      .catch((): Borradores => ({}))
      .then((leidos) => {
        if (!vivo) return
        ponerBorradores({ ...leidos, ...borradoresActuales.current })
        const r = rutaInicial.current
        if (r.vista !== 'registro' || alLlegar(r)) return
        const b = leidos[r.id ?? NUEVO]
        reemplazar(b ? { ...r, paso: b.paso } : INICIO)
      })
    return () => {
      vivo = false
    }
  }, [repo, alLlegar, ponerBorradores, reemplazar])

  useEffect(() => {
    document.title = vista === 'rueda' || vista === 'hoja' ? TITULO_WEB : `${TITULOS[vista]} · Com estam?`
  }, [vista])

  const inicio = ruta.vista === 'rueda' ? ruta : INICIO
  const nuevo = borradores[NUEVO]
  const pendiente = !!nuevo && !estaVacio(nuevo)
  /** El registro que hay en pantalla: el nuevo o la edición de un momento. */
  const flujo = ruta.vista === 'registro' ? borradores[ruta.id ?? NUEVO] : undefined

  /** Una entrada por paso, para poder volver desde donde se dejó hasta el primero. */
  const abrirRegistro = (e: EstadoFlujo) => {
    cambiarFlujo(e)
    for (let paso = 0; paso <= e.paso; paso++) abrir({ vista: 'registro', paso, id: e.borrador.id })
  }

  const empezar = () =>
    // Lo señalado en la rueda no se pierde: se contrasta con las pistas al ponerle nombre.
    abrirRegistro(pendiente ? nuevo : iniciar(undefined, inicio.familia ? { familia: inicio.familia, matiz: inicio.palabra } : undefined))

  /** Fuera de la rueda, un momento nuevo empieza en ella; el que está a medias se retoma donde se dejó. */
  const empezarFuera = pendiente ? empezar : irAlInicio

  const seguir = () => {
    const e = avanzar(flujo!, { tipo: 'siguiente' })
    if (e.paso === flujo!.paso) return
    cambiarFlujo(e)
    abrir({ vista: 'registro', paso: e.paso, id: e.borrador.id })
  }

  const descartar = () => {
    const e = flujo!
    quitarFlujo(claveDe(e))
    salirDelRegistro()
    setAviso({
      texto: e.borrador.id ? 'Cambios descartados' : 'Registro descartado',
      accion: { etiqueta: 'Deshacer', hacer: () => abrirRegistro(e) },
    })
  }

  const terminar = async (e: EstadoFlujo) => {
    const r = cerrar(e.borrador, Date.now(), () => crypto.randomUUID())
    salirDelRegistro({ vista: 'hecho', id: r.id })
    quitarFlujo(claveDe(e))
    try {
      await diario.guardar(r)
    } catch {
      setAviso({ texto: 'No se ha guardado.', accion: { etiqueta: 'Reintentar', hacer: () => void diario.guardar(r) } })
    }
  }

  const aMedias = (r: TRegistro) => !!borradores[r.id] && haCambiado(borradores[r.id], r)

  const borrar = async (r: TRegistro) => {
    try {
      await diario.borrar(r)
      // Borrar es de verdad: tampoco queda la edición a medias, salvo que se deshaga.
      const edicion = borradoresActuales.current[r.id]
      quitarFlujo(r.id)
      setAviso({
        texto: 'Borrado',
        accion: {
          etiqueta: 'Deshacer',
          hacer: () => {
            void diario.guardar(r)
            if (edicion) cambiarFlujo(edicion)
          },
        },
      })
    } catch {
      setAviso({ texto: 'No se ha podido borrar.' })
    }
  }

  const borrarTodo = async () => {
    try {
      await diario.borrarTodo()
      ponerBorradores({})
      setAbiertos(new Set())
      // Sustituye a un posible «Deshacer» anterior, que devolvería un momento ya borrado.
      setAviso({ texto: 'Diario borrado' })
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
  const otroMomento = pendiente ? 'Seguir con el registro' : 'Registrar otro momento'
  const accionCabecera = 'min-h-11 rounded-xl px-3.5 py-2 font-semibold text-lila'

  return (
    // Solo en la portada: en medio de un registro no se interrumpe con otra cosa.
    <Pegatina visible={vista === 'rueda' && !inicio.familia} app={APP} qr={QR} tinta="#33133b" colores={COLORES}>
      <Cabecera titulo={flujo?.borrador.id ? 'Editar momento' : TITULOS[vista]} onVolver={atras}>
        {(vista === 'rueda' || vista === 'hoja') && (
          <button type="button" className={accionCabecera} onClick={() => abrir({ vista: 'diario' })}>
            Diario
          </button>
        )}
        {vista === 'hecho' && (
          <button type="button" className={accionCabecera} onClick={() => irA({ vista: 'diario' })}>
            Diario
          </button>
        )}
        {flujo && !estaVacio(flujo) && (
          <button type="button" className={accionCabecera} onClick={descartar}>
            {flujo.borrador.id ? 'Cancelar' : 'Descartar'}
          </button>
        )}
      </Cabecera>

      <main {...deslizar} className="touch-pan-y touch-pinch-zoom">
        {(vista === 'rueda' || vista === 'hoja') && (
          <section>
            <div className="bg-berenjena px-1.5 pt-1 pb-3.5 text-white">
              <Rueda
                familia={inicio.familia}
                palabra={inicio.palabra}
                onFamilia={(familia) => abrir({ vista: 'rueda', familia, palabra: null })}
                onPalabra={(palabra) => reemplazar({ ...inicio, palabra })}
                onHoja={() => abrir({ vista: 'hoja' })}
              />
              <PanelDefinicion d={d} />
              <div className="sticky bottom-0 mx-auto mt-1 max-w-[430px] bg-berenjena px-4.5 py-3 shadow-[0_0_0_2px_var(--color-berenjena)]">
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

        {flujo && (
          <Registro
            estado={flujo}
            onCambiar={cambiarFlujo}
            onSeguir={seguir}
            onTerminar={terminar}
          />
        )}

        {guardado && (
          <section className="mx-auto grid max-w-[620px] gap-4.5 px-4.5 pt-4.5">
            <Nombre r={guardado} />
            <AvisoAyuda r={guardado} />
            <FraseParaDecir r={guardado} onCopiar={copiar} />
            <h3 className="mt-2 text-guia">Así fue el proceso</h3>
            <Cadena r={guardado} />
            {/* Si toca pedir ayuda, llamar va antes que seguir escribiendo: la acción deja de ser fija y principal. */}
            {pideAyudaAhora(guardado) ? (
              <button type="button" className={`${botonSecundario} mb-10`} onClick={empezarFuera}>
                {otroMomento}
              </button>
            ) : (
              <PieFijo>
                <button type="button" className={botonPrincipal} onClick={empezarFuera}>
                  {otroMomento}
                </button>
              </PieFijo>
            )}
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
            pendiente={pendiente}
            onEmpezar={empezarFuera}
            onBorrarTodo={borrarTodo}
            aMedias={aMedias}
            onEditar={(r) => abrirRegistro(aMedias(r) ? borradores[r.id] : iniciar(r))}
            onBorrar={borrar}
            onCopiar={copiar}
            onAvisar={(texto) => setAviso({ texto })}
          />
        )}
      </main>

      {vista === 'hoja' && <Papel onCerrar={volver} />}
      <Aviso aviso={aviso} sobrePie={vista === 'registro' || vista === 'hecho' || vista === 'diario'} onCerrar={cerrarAviso} />
    </Pegatina>
  )
}
