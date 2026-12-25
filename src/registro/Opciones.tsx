import type { Opcion } from '../data/preguntas'

const columnas = { una: '', dos: 'grid-cols-2', tres: 'grid-cols-3' } as const

export function Opciones({
  opciones,
  elegidas,
  onElegir,
  etiqueta,
  cols = 'una',
}: {
  opciones: readonly Opcion[]
  elegidas: readonly string[] | string
  onElegir: (id: string) => void
  etiqueta: string
  cols?: keyof typeof columnas
}) {
  const marcada = (id: string) => (Array.isArray(elegidas) ? elegidas.includes(id) : elegidas === id)
  return (
    <div role="group" aria-label={etiqueta} className={`grid gap-2 ${columnas[cols]}`}>
      {opciones.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={marcada(o.id)}
          onClick={() => onElegir(o.id)}
          className={`min-h-11 rounded-2xl border-2 border-transparent bg-relleno py-2.5 leading-snug aria-pressed:bg-accion aria-pressed:font-semibold aria-pressed:text-sobre-accion ${cols === 'tres' ? 'text-center text-menor' : 'px-3.5 text-left'}`}
        >
          {o.texto}
        </button>
      ))}
    </div>
  )
}

export function Intensidad({ valor, onCambiar, id }: { valor: number; onCambiar: (v: number) => void; id: string }) {
  return (
    <div className="grid grid-cols-[76px_1fr] items-center gap-x-3">
      <output htmlFor={id} className="text-center font-display text-5xl leading-none font-bold">
        {valor}
      </output>
      <input
        id={id}
        type="range"
        min={0}
        max={10}
        value={valor}
        aria-label="Intensidad de 0 a 10"
        onChange={(e) => onCambiar(+e.target.value)}
        className="h-11 w-full accent-accion"
      />
      <p aria-hidden="true" className="col-start-2 flex justify-between text-menor text-suave">
        <span>Apenas se nota</span>
        <span>Lo llena todo</span>
      </p>
    </div>
  )
}
