import { useState, type Dispatch, type SetStateAction } from 'react'
import { FAMILIAS } from '../data/emociones'
import { describirCambio, efectos, fechaCorta, exportarTexto, MINIMO_PATRONES, recuento, ultimaSemana } from '../domain/diario'
import { frase, nombreEmocion } from '../domain/emocion'
import type { Registro } from '../domain/registro'
import { Cadena, FraseParaDecir } from '../registro/Proceso'
import { compartir, desdeInicio, sePuedeCompartir } from '../ui/compartir'
import { Icono } from '../ui/Icono'
import { PieFijo } from '../ui/PieFijo'
import { botonPrincipal, botonSecundario } from '../ui/estilos'
import { Borrar, EnlaceBorrar } from './Borrar'

const salida = `${botonSecundario} flex items-center justify-center gap-2 px-2! whitespace-nowrap max-[359px]:[&>svg]:hidden`

export function Diario({
  registros,
  cargando,
  error,
  abiertos,
  setAbiertos,
  aMedias,
  pendiente,
  onEmpezar,
  onEditar,
  onBorrar,
  onBorrarTodo,
  onCopiar,
  onAvisar,
}: {
  registros: Registro[]
  cargando: boolean
  error: string | null
  /** Momentos desplegados. Vive fuera para encontrarlos igual al volver. */
  abiertos: Set<string>
  setAbiertos: Dispatch<SetStateAction<Set<string>>>
  /** Si este momento tiene una edición sin guardar. */
  aMedias: (r: Registro) => boolean
  /** Hay un registro nuevo sin terminar. */
  pendiente: boolean
  onEmpezar: () => void
  onEditar: (r: Registro) => void
  onBorrar: (r: Registro) => void
  onBorrarTodo: () => void
  onCopiar: (t: string) => void
  onAvisar: (t: string) => void
}) {
  const [borrando, setBorrando] = useState(false)
  const registrar = (
    <button type="button" className={botonPrincipal} onClick={onEmpezar}>
      {pendiente ? 'Seguir con el registro' : 'Registrar un momento'}
    </button>
  )

  if (!registros.length) {
    if (cargando) return <p className="mx-auto max-w-[620px] px-4.5 pt-6">Cargando tu diario…</p>
    return (
      <section className="mx-auto grid max-w-[620px] gap-3.5 px-4.5 pt-6">
        <h2 className="text-titulo">{error ? 'Diario sin conexión' : 'Aún no hay momentos'}</h2>
        <p>
          {error ??
            'Empieza por el último en que te quedaste sin palabras. Con tres registros verás qué emociones se repiten y qué haces con ellas.'}
        </p>
        {registrar}
      </section>
    )
  }

  const cuenta = recuento(registros)
  const max = cuenta[0]?.veces ?? 1
  const empate = cuenta[1]?.veces === max
  const exportar = async () => {
    const ahora = Date.now()
    const nombre = `que-tens-${new Date(ahora).toISOString().slice(0, 10)}.md`
    const archivo = new File([exportarTexto(registros, ahora)], nombre, { type: 'text/markdown;charset=utf-8' })
    if (desdeInicio() && sePuedeCompartir(archivo)) {
      try {
        await compartir(archivo)
      } catch {
        onAvisar('No se ha podido exportar. Vuelve a intentarlo.')
      }
      return
    }
    const url = URL.createObjectURL(archivo)
    const a = Object.assign(document.createElement('a'), { href: url, download: nombre })
    a.click()
    URL.revokeObjectURL(url)
  }

  const copiarSemana = () => {
    const semana = ultimaSemana(registros, Date.now())
    return semana.length
      ? onCopiar(semana.map((r) => `${fechaCorta(r.ts)}\n${frase(r)}`).join('\n\n'))
      : onAvisar('No hay registros en los últimos 7 días.')
  }

  return (
    <section className="mx-auto flex min-h-[calc(100dvh-64px)] max-w-[620px] flex-col gap-6.5 px-4.5 pt-5.5">
      {registros.length >= MINIMO_PATRONES ? (
        <>
          <div>
            <h2 className="text-titulo">
              {empate ? 'Tus emociones hasta ahora' : `Lo que más aparece es ${FAMILIAS[cuenta[0].familia].nombre.toLowerCase()}`}
            </h2>
            {cuenta.map(({ familia, veces }) => (
              <div key={familia} className="mt-2 grid grid-cols-[112px_1fr_26px] items-center gap-2.5">
                <span>{FAMILIAS[familia].nombre}</span>
                <i className="block h-5.5 rounded-md" style={{ width: `${(veces / max) * 100}%`, background: FAMILIAS[familia].color }} />
                <span className="text-right font-semibold">{veces}</span>
              </div>
            ))}
          </div>
          <div>
            <h3 className="text-guia">Qué haces después, y cómo cambia la intensidad</h3>
            <p className="mt-1 text-menor text-suave">Son pistas de pocos momentos, no reglas.</p>
            {efectos(registros).map((e) => (
              <p key={e.accion} className="mt-2.5 flex justify-between gap-4">
                <span>
                  {e.texto} <span className="text-suave">({e.veces})</span>
                </span>
                <b className="whitespace-nowrap">{describirCambio(e.cambioMedio)}</b>
              </p>
            ))}
          </div>
        </>
      ) : (
        <div>
          <h2 className="text-titulo">Tu diario</h2>
          <p className="mt-2 text-suave">Con tres registros empiezan a verse patrones.</p>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-guia">Momentos</h3>
        {registros.map((r) => (
          <details
            key={r.id}
            open={abiertos.has(r.id)}
            onToggle={(e) => {
              const abierto = e.currentTarget.open
              setAbiertos((s) => {
                const n = new Set(s)
                if (abierto) n.add(r.id)
                else n.delete(r.id)
                return n
              })
            }}
            className="border-t border-linea last:border-b"
          >
            <summary className="grid cursor-pointer list-none grid-cols-[16px_1fr_auto] items-baseline gap-3 py-3.5 [&::-webkit-details-marker]:hidden">
              <i className="size-4 self-center rounded-full" style={{ background: r.familia ? FAMILIAS[r.familia].color : undefined }} />
              <span className="wrap-anywhere">
                <b className="font-display text-guia">{nombreEmocion(r)}</b>
                <br />
                {r.hecho}
              </span>
              <span className="text-right text-menor text-suave">{fechaCorta(r.ts)}</span>
            </summary>
            <Cadena r={r} />
            <FraseParaDecir r={r} onCopiar={onCopiar} />
            <div className="flex flex-wrap gap-2.5 pt-3 pb-4">
              <button type="button" className={botonSecundario} onClick={() => onEditar(r)}>
                {aMedias(r) ? 'Seguir editando' : 'Editar'}
              </button>
              <button type="button" className={botonSecundario} onClick={() => onBorrar(r)}>
                Borrar
              </button>
            </div>
          </details>
        ))}
      </div>

      <div className="grid gap-3">
        <h3 className="text-guia">Llévate tu diario</h3>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" className={salida} onClick={copiarSemana}>
            <Icono trazo="M9 9h11v11H9zM5 15H4V4h11v1" />
            Copiar 7 días
          </button>
          <button type="button" className={salida} onClick={exportar}>
            <Icono trazo="M12 3v12M7.5 10.5 12 15l4.5-4.5M4 20h16" />
            Exportar todo
          </button>
        </div>
        <p className="text-menor text-suave">
          Lo que copies o exportes sale sin cifrar: cualquiera que lo abra puede leerlo. Guárdalo en un sitio solo tuyo y
          bórralo cuando ya no lo necesites.
        </p>
      </div>

      <EnlaceBorrar onClick={() => setBorrando(true)} />
      <PieFijo>{registrar}</PieFijo>

      {borrando && (
        <Borrar
          momentos={registros.length}
          onCerrar={() => setBorrando(false)}
          onBorrar={() => {
            setBorrando(false)
            onBorrarTodo()
          }}
        />
      )}
    </section>
  )
}
