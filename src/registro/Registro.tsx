import { useEffect, useRef, type ReactNode } from 'react'
import { FAMILIAS } from '../data/emociones'
import { ordenar, PREGUNTAS } from '../data/preguntas'
import { esNarrativa, proponer } from '../domain/emocion'
import { definicion } from '../rueda/definicion'
import { PanelDefinicion } from '../rueda/PanelDefinicion'
import { Rueda } from '../rueda/Rueda'
import { avisoCaja, botonPrincipal, campo } from '../ui/estilos'
import { esIntuicion, flujo, MAXIMOS, PASOS, puedeSeguir, ULTIMO_PASO, type Accion, type EstadoFlujo } from './flujo'
import { Intensidad, Opciones } from './Opciones'

/** «Ahora» en el formato de datetime-local (hora local, sin segundos). */
const ahoraLocal = () => {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export function Registro({
  estado,
  onCambiar,
  onSeguir,
  onTerminar,
}: {
  estado: EstadoFlujo
  onCambiar: (e: EstadoFlujo) => void
  onSeguir: () => void
  onTerminar: (e: EstadoFlujo) => void
}) {
  const { paso, borrador: b } = estado
  const titulo = useRef<HTMLHeadingElement>(null)
  const hacer = (a: Accion) => onCambiar(flujo(estado, a))

  // Cada paso nuevo empieza arriba y con el foco en su pregunta.
  useEffect(() => {
    scrollTo(0, 0)
    titulo.current?.focus({ preventScroll: true })
  }, [paso])

  const alternar = (pregunta: 'cuerpo' | 'impulso' | 'juego') => (id: string) => hacer({ tipo: 'alternar', pregunta, id })
  const elegir = (pregunta: 'tono' | 'energia' | 'luego') => (id: string) => hacer({ tipo: 'elegir', pregunta, id })

  let cuerpo: ReactNode = null
  let siguiente = 'Seguir'

  if (paso === 0)
    cuerpo = (
      <>
        <p className="text-suave">Un hecho que se podría grabar con una cámara. Una frase basta.</p>
        <textarea
          aria-label="Qué pasó"
          maxLength={280}
          placeholder="Me preguntaron en grupo y perdí el hilo"
          value={b.hecho}
          onChange={(e) => hacer({ tipo: 'hecho', valor: e.target.value })}
          className={`${campo} min-h-26 resize-y`}
        />
        {esNarrativa(b.hecho) && <p className={avisoCaja}>Esto ya es una explicación. ¿Puedes dejar solo lo que pasó?</p>}
      </>
    )

  if (paso === 1)
    cuerpo = (
      <>
        <p className="text-suave">Marca todas las que quieras. Si no notaste nada, sigue: también es un dato.</p>
        <Opciones etiqueta="Dónde lo notaste" opciones={PREGUNTAS.cuerpo} elegidas={b.cuerpo} onElegir={alternar('cuerpo')} cols="dos" />
      </>
    )

  if (paso === 2)
    cuerpo = (
      <>
        <Opciones etiqueta="Tono" opciones={PREGUNTAS.tono} elegidas={b.tono} onElegir={elegir('tono')} cols="tres" />
        <p className="font-semibold">¿Y la energía?</p>
        <Opciones etiqueta="Energía" opciones={PREGUNTAS.energia} elegidas={b.energia} onElegir={elegir('energia')} cols="tres" />
        <p className="font-semibold">Intensidad, de 0 a 10</p>
        <Intensidad id="n" valor={b.n} onCambiar={(v) => hacer({ tipo: 'intensidad', campo: 'n', valor: v })} />
      </>
    )

  if (paso === 3)
    cuerpo = (
      <>
        <p className="text-suave">El impulso, no lo que hiciste. Hasta {MAXIMOS.impulso}.</p>
        <Opciones etiqueta="Impulso" opciones={ordenar(PREGUNTAS.impulso, b.tono)} elegidas={b.impulso} onElegir={alternar('impulso')} />
      </>
    )

  if (paso === 4) {
    siguiente = 'Ver qué encaja'
    cuerpo = (
      <>
        <p className="text-suave">Lo que más se acerque. Hasta {MAXIMOS.juego}.</p>
        <Opciones etiqueta="Qué estaba en juego" opciones={ordenar(PREGUNTAS.juego, b.tono)} elegidas={b.juego} onElegir={alternar('juego')} />
      </>
    )
  }

  if (paso === 5) {
    const propuestas = proponer(b)
    const actual = propuestas.find((p) => p.familia === b.familia)
    const d = definicion(b.familia, b.matiz)
    siguiente = b.matiz ? `Era ${b.matiz.toLowerCase()}` : b.familia ? `Era ${FAMILIAS[b.familia].nombre.toLowerCase()}` : 'Elige una'
    cuerpo = (
      <>
        {b.intuicion && (
          <p>
            Al empezar señalaste{' '}
            <button
              type="button"
              aria-pressed={esIntuicion(b)}
              onClick={() => hacer({ tipo: 'intuicion' })}
              className="-my-2.5 py-2.5 font-semibold underline decoration-2 underline-offset-4"
            >
              {(b.intuicion.matiz ?? FAMILIAS[b.intuicion.familia].nombre).toLowerCase()}
            </button>
            . ¿Sigue encajando?
          </p>
        )}
        {propuestas.length ? (
          <>
            <p>{b.intuicion ? 'Tus pistas apuntan también aquí:' : 'Tus pistas apuntan aquí. Tú decides:'}</p>
            <div className="flex flex-wrap gap-2">
              {propuestas.map((p) => (
                <button
                  key={p.familia}
                  type="button"
                  aria-pressed={b.familia === p.familia}
                  onClick={() => hacer({ tipo: 'candidata', familia: p.familia })}
                  style={{ background: FAMILIAS[p.familia].color }}
                  className="min-h-11 rounded-2xl border-3 border-transparent px-4 py-2 font-display text-guia font-bold text-tinta aria-pressed:border-texto"
                >
                  {FAMILIAS[p.familia].nombre}
                </button>
              ))}
            </div>
          </>
        ) : (
          <p>Tus pistas no apuntan a nada claro. Busca en la rueda.</p>
        )}
        {actual && (
          <p>
            <b className="font-semibold">Por qué:</b> {actual.pistas.join(' · ')}.
          </p>
        )}
        <div className="-mx-4.5 bg-berenjena pt-2.5 pb-5 text-white">
          <Rueda
            familia={b.familia}
            palabra={b.matiz}
            onFamilia={(f) => hacer({ tipo: 'familia', familia: f })}
            onPalabra={(m) => hacer({ tipo: 'matiz', matiz: m })}
          />
          <PanelDefinicion d={d} />
          {b.familia && (
            <div className="mx-auto mt-3 max-w-[430px] px-4.5">
              <button
                type="button"
                className="min-h-11 w-full rounded-2xl border-[1.5px] border-lila px-4 py-2.5 font-semibold"
                onClick={() => hacer({ tipo: 'familia', familia: null })}
              >
                Buscar en otra emoción
              </button>
            </div>
          )}
        </div>
        <p className="text-suave">Elige el matiz que te haga pensar «sí, era eso». Si ninguno encaja, busca en otra emoción.</p>
      </>
    )
  }

  if (paso === 6) {
    siguiente = 'Guardar'
    cuerpo = (
      <>
        <Opciones etiqueta="Qué hiciste después" opciones={PREGUNTAS.luego} elegidas={b.luego} onElegir={elegir('luego')} />
        <p className="font-semibold">¿Cuánta intensidad queda ahora?</p>
        <Intensidad id="n2" valor={b.n2 ?? b.n} onCambiar={(v) => hacer({ tipo: 'intensidad', campo: 'n2', valor: v })} />
        <label htmlFor="cuando" className="font-semibold">
          ¿Cuándo fue? <span className="font-normal text-suave">Déjalo vacío si ha sido ahora</span>
        </label>
        <input id="cuando" type="datetime-local" max={ahoraLocal()} value={b.cuando} onChange={(e) => hacer({ tipo: 'cuando', valor: e.target.value })} className={campo} />
      </>
    )
  }

  const ok = puedeSeguir(estado)
  return (
    <section className="mx-auto grid max-w-[620px] gap-4.5 px-4.5 pt-4.5 pb-6">
      <div role="img" aria-label={`Paso ${paso + 1} de ${PASOS.length}`} className="flex gap-1.5">
        {PASOS.map((_, i) => (
          <i key={i} className={`h-1.5 flex-1 rounded-sm ${i <= paso ? 'bg-accion' : 'bg-linea'}`} />
        ))}
      </div>
      <h2 ref={titulo} tabIndex={-1} className="text-titulo outline-none">
        {PASOS[paso]}
      </h2>
      {cuerpo}
      {/* Siempre a mano, aunque la lista de opciones sea larga. */}
      <div className="sticky bottom-0 -mx-4.5 bg-fondo px-4.5 pt-3 pb-4">
        <button
          type="button"
          className={botonPrincipal}
          disabled={!ok}
          onClick={() => (paso === ULTIMO_PASO ? onTerminar(estado) : onSeguir())}
        >
          {siguiente}
        </button>
      </div>
    </section>
  )
}
