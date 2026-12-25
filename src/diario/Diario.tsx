import type { Dispatch, SetStateAction } from 'react'
import { FAMILIAS } from '../data/emociones'
import { describirCambio, efectos, fechaCorta, exportarTexto, MINIMO_PATRONES, recuento, ultimaSemana } from '../domain/diario'
import { frase, nombreEmocion } from '../domain/emocion'
import type { Registro } from '../domain/registro'
import { Cadena, FraseParaDecir } from '../registro/Proceso'
import { botonPrincipal, botonSecundario } from '../ui/estilos'


export function Diario({
  registros,
  cargando,
  error,
  abiertos,
  setAbiertos,
  aMedias,
  onEmpezar,
  onEditar,
  onBorrar,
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
  onEmpezar: () => void
  onEditar: (r: Registro) => void
  onBorrar: (r: Registro) => void
  onCopiar: (t: string) => void
  onAvisar: (t: string) => void
}) {
  if (!registros.length) {
    if (cargando) return <p className="mx-auto max-w-[620px] px-4.5 pt-6">Cargando tu diario…</p>
    return (
      <section className="mx-auto grid max-w-[620px] gap-3.5 px-4.5 pt-6">
        <h2 className="text-titulo">{error ? 'Diario sin conexión' : 'Aún no hay momentos'}</h2>
        <p>
          {error ??
            'Empieza por el último en que te quedaste sin palabras. Con tres registros verás qué emociones se repiten y qué haces con ellas.'}
        </p>
        <button type="button" className={botonPrincipal} onClick={onEmpezar}>
          Registrar un momento
        </button>
      </section>
    )
  }

  const cuenta = recuento(registros)
  const max = cuenta[0]?.veces ?? 1
  const empate = cuenta[1]?.veces === max
  const exportar = () => {
    const ahora = Date.now()
    const blob = new Blob([exportarTexto(registros, ahora)], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = Object.assign(document.createElement('a'), {
      href: url,
      download: `que-tens-${new Date(ahora).toISOString().slice(0, 10)}.md`,
    })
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
    <section className="mx-auto grid max-w-[620px] gap-6.5 px-4.5 pt-5.5 pb-12">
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

      <div className="grid gap-2.5">
        <button type="button" className={botonSecundario} onClick={copiarSemana}>
          Copiar los últimos 7 días
        </button>
        <button type="button" className={botonSecundario} onClick={exportar}>
          Exportar en texto
        </button>
        <p className="text-menor text-suave">
          El fichero no va cifrado: cualquiera que lo abra puede leerlo. Guárdalo en un sitio solo tuyo y bórralo cuando
          ya no lo necesites.
        </p>
      </div>
    </section>
  )
}
