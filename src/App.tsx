import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FamiliaId } from './data/emociones'
import type { Registro as TRegistro } from './domain/registro'
import { Diario } from './diario/Diario'
import { diarioLocal, pedirPersistencia, type DiarioRepo } from './diario/repo'
import { useDiario } from './diario/useDiario'
import { cerrar, iniciar, type EstadoFlujo } from './registro/flujo'
import { AvisoAyuda, Cadena, FraseParaDecir, Nombre } from './registro/Proceso'
import { Registro } from './registro/Registro'
import { Papel } from './papel/Papel'
import { definicion } from './rueda/definicion'
import { PanelDefinicion } from './rueda/PanelDefinicion'
import { Rueda } from './rueda/Rueda'
import { Aviso, type AvisoDatos } from './ui/Aviso'
import { botonClaro, botonSecundario } from './ui/estilos'

type Vista = 'rueda' | 'registro' | 'hecho' | 'diario'

export default function App({ repo: repoInicial }: { repo?: DiarioRepo }) {
  const repo = useMemo(() => repoInicial ?? diarioLocal(), [repoInicial])
  const diario = useDiario(repo)
  const [vista, setVista] = useState<Vista>('rueda')
  const [flujo, setFlujo] = useState<EstadoFlujo | null>(null)
  const [guardado, setGuardado] = useState<TRegistro | null>(null)
  const [aviso, setAviso] = useState<AvisoDatos | null>(null)
  const [inicio, setInicio] = useState<{ familia: FamiliaId | null; palabra: string | null }>({ familia: null, palabra: null })
  const [papel, setPapel] = useState(false)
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
    // Lo señalado en la rueda no se pierde: se contrasta con las pistas al ponerle nombre.
    if (!flujo) cambiarFlujo(iniciar(undefined, vista === 'rueda' && inicio.familia ? { familia: inicio.familia, matiz: inicio.palabra } : undefined))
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
      className="min-h-11 rounded-xl px-3.5 py-2 font-semibold text-lila aria-[current=true]:bg-white aria-[current=true]:text-berenjena"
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
                onHoja={() => setPapel(true)}
              />
              <PanelDefinicion d={d} />
              <div className="mx-auto mt-3.5 max-w-[430px] px-4.5">
                <button type="button" className={botonClaro} onClick={empezar}>
                  {flujo ? 'Seguir con el registro' : inicio.familia ? `Registrar un momento de ${d.titulo.toLowerCase()}` : 'Registrar un momento'}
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
            onCancelar={() => {
              cambiarFlujo(null)
              ir('rueda')
            }}
            onTerminar={terminar}
          />
        )}

        {vista === 'hecho' && guardado && (
          <section className="mx-auto grid max-w-[620px] gap-4.5 px-4.5 pt-4.5 pb-10">
            <Nombre r={guardado} />
            <AvisoAyuda r={guardado} />
            <FraseParaDecir r={guardado} onCopiar={copiar} />
            <h3 className="mt-2 text-guia">Así fue el proceso</h3>
            <Cadena r={guardado} />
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

      {papel && <Papel onCerrar={() => setPapel(false)} />}
      <Aviso aviso={aviso} onCerrar={cerrarAviso} />
    </>
  )
}
