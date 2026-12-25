import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FamiliaId } from './data/emociones'
import type { Registro as TRegistro } from './domain/registro'
import { Diario } from './diario/Diario'
import { diarioLocal, pedirPersistencia, type DiarioRepo } from './diario/repo'
import { useDiario } from './diario/useDiario'
import { cerrar, iniciar, type EstadoFlujo } from './registro/flujo'
import { AvisoAyuda, Cadena, FraseParaDecir } from './registro/Proceso'
import { Registro } from './registro/Registro'
import { definicion } from './rueda/definicion'
import { Rueda } from './rueda/Rueda'
import { Aviso, type AvisoDatos } from './ui/Aviso'
import { botonPrincipal, botonSecundario } from './ui/estilos'

type Vista = 'rueda' | 'registro' | 'hecho' | 'diario'

export default function App({ repo: repoInicial }: { repo?: DiarioRepo }) {
  const repo = useMemo(() => repoInicial ?? diarioLocal(), [repoInicial])
  const diario = useDiario(repo)
  const [vista, setVista] = useState<Vista>('rueda')
  const [flujo, setFlujo] = useState<EstadoFlujo | null>(null)
  const [guardado, setGuardado] = useState<TRegistro | null>(null)
  const [aviso, setAviso] = useState<AvisoDatos | null>(null)
  const [inicio, setInicio] = useState<{ familia: FamiliaId | null; palabra: string | null }>({ familia: null, palabra: null })
  const cerrarAviso = useCallback(() => setAviso(null), [])

  useEffect(() => {
    void pedirPersistencia()
    repo.leerBorrador().then((b) => b && setFlujo(b), () => {})
  }, [repo])

  const cambiarFlujo = (e: EstadoFlujo | null) => {
    setFlujo(e)
    void repo.guardarBorrador(e)
  }

  const ir = (v: Vista) => {
    setVista(v)
    scrollTo(0, 0)
  }

  const empezar = () => {
    if (!flujo) cambiarFlujo(iniciar())
    ir('registro')
  }

  const terminar = async (e: EstadoFlujo) => {
    const r = cerrar(e.borrador, Date.now(), () => crypto.randomUUID())
    setGuardado(r)
    cambiarFlujo(null)
    ir('hecho')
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
  const navegacion = (v: 'rueda' | 'diario', texto: string) => (
    <button
      type="button"
      aria-current={vista === v}
      onClick={() => ir(v)}
      className="min-h-11 rounded-xl px-3.5 py-2 font-semibold text-[#e3d2e7] aria-[current=true]:bg-white aria-[current=true]:text-berenjena"
    >
      {texto}
    </button>
  )

  return (
    <>
      <header className="bg-berenjena text-white">
        <div className="mx-auto flex max-w-[620px] items-center justify-between gap-3 px-4.5 pt-3.5 pb-2.5">
          <h1 className="text-2xl">Què tens?</h1>
          <nav aria-label="Secciones" className="flex gap-1">
            {navegacion('rueda', 'Rueda')}
            {navegacion('diario', 'Diario')}
          </nav>
        </div>
      </header>

      <main>
        {vista === 'rueda' && (
          <section>
            <div className="bg-berenjena px-1.5 pt-1 pb-6.5 text-white">
              <Rueda
                familia={inicio.familia}
                palabra={inicio.palabra}
                onFamilia={(familia) => setInicio({ familia, palabra: null })}
                onPalabra={(palabra) => setInicio((s) => ({ ...s, palabra }))}
              />
              <div aria-live="polite" className="mx-auto mt-3 min-h-18 max-w-[430px] px-3.5">
                <b className="font-display text-xl">{d.titulo}</b>
                <br />
                {d.texto}
              </div>
              <div className="mx-auto mt-3.5 max-w-[430px] px-3.5">
                <button type="button" className={botonPrincipal} onClick={empezar}>
                  {flujo ? 'Seguir con el registro' : 'Registrar un momento'}
                </button>
              </div>
            </div>
            <div className="mx-auto grid max-w-[620px] gap-2.5 px-4.5 pt-6 pb-10">
              <h3 className="text-xl">Analizar no es sentir</h3>
              <p>
                Aquí no hace falta explicar nada. Eliges un momento concreto, respondes a cinco preguntas cortas y la app te
                propone una emoción a partir de tus pistas. No la adivina: la última palabra es tuya.
              </p>
              <p className="text-suave">
                Suele llevar un minuto. Escribe sobre ti y deja fuera los nombres y las historias de otras personas.
              </p>
            </div>
          </section>
        )}

        {vista === 'registro' && flujo && (
          <Registro
            estado={flujo}
            onCambiar={cambiarFlujo}
            onCancelar={() => {
              cambiarFlujo(null)
              ir('rueda')
            }}
            onTerminar={terminar}
          />
        )}

        {vista === 'hecho' && guardado && (
          <section className="mx-auto grid max-w-[620px] gap-4.5 px-4.5 pt-4.5 pb-10">
            <h2 className="text-[30px]">Así fue el proceso</h2>
            <AvisoAyuda r={guardado} />
            <Cadena r={guardado} />
            <FraseParaDecir r={guardado} onCopiar={copiar} />
            <button type="button" className={botonSecundario} onClick={() => ir('diario')}>
              Ir al diario
            </button>
          </section>
        )}

        {vista === 'diario' && (
          <Diario
            {...diario}
            onEmpezar={empezar}
            onEditar={(r) => {
              cambiarFlujo(iniciar(r))
              ir('registro')
            }}
            onBorrar={borrar}
            onCopiar={copiar}
            onAvisar={(texto) => setAviso({ texto })}
          />
        )}
      </main>

      <Aviso aviso={aviso} onCerrar={cerrarAviso} />
    </>
  )
}
