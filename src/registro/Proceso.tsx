import type { CSSProperties, ReactNode } from 'react'
import { FAMILIAS } from '../data/emociones'
import { cierre, frase, frases, nombreEmocion, opcion, pideAyudaAhora } from '../domain/emocion'
import type { Registro } from '../domain/registro'
import { avisoCaja } from '../ui/estilos'

function Eslabon({ titulo, color, children }: { titulo: string; color?: string; children: ReactNode }) {
  return (
    <li
      style={{ '--c': color } as CSSProperties}
      className="relative grid grid-cols-[20px_1fr] gap-3.5 pb-4 before:z-[1] before:mt-1 before:ml-0.5 before:size-4 before:rounded-full before:bg-(--c,var(--color-linea)) before:content-[''] not-last:after:absolute not-last:after:top-2.5 not-last:after:-bottom-2 not-last:after:left-[9px] not-last:after:w-0.5 not-last:after:bg-linea not-last:after:content-['']"
    >
      <div>
        <small className="block text-menor text-suave">{titulo}</small>
        {children}
      </div>
    </li>
  )
}

/** La cadena del momento: hecho, cuerpo, juego, emoción, impulso, acción y resultado. */
export function Cadena({ r }: { r: Registro }) {
  const c = r.familia ? FAMILIAS[r.familia].color : undefined
  const cambio = r.n2 < r.n ? ', bajó' : r.n2 > r.n ? ', subió' : ', igual'
  return (
    <ol className="m-0 grid list-none p-0">
      <Eslabon titulo="Pasó">
        <span className="wrap-anywhere">{r.hecho}</span>
      </Eslabon>
      <Eslabon titulo="El cuerpo avisó">{frases('cuerpo', r.cuerpo) || 'No noté nada'}</Eslabon>
      <Eslabon titulo="Estaba en juego">{frases('juego', r.juego)}</Eslabon>
      <Eslabon titulo="Sentí" color={c}>
        <b className="font-display text-guia leading-tight">{r.familia && FAMILIAS[r.familia].nombre}</b>
        {r.matiz && ` · ${r.matiz.toLowerCase()}`}, {r.n} de 10
      </Eslabon>
      <Eslabon titulo="El impulso era">{frases('impulso', r.impulso)}</Eslabon>
      <Eslabon titulo="Lo que hice">{opcion('luego', r.luego)?.frase}</Eslabon>
      <Eslabon titulo="Cómo quedó" color={c}>
        {r.n2} de 10{cambio}
      </Eslabon>
    </ol>
  )
}

/** El nombre, en grande, y el cierre: lo primero que se ve al terminar. */
export function Nombre({ r }: { r: Registro }) {
  return (
    <div className="grid gap-2">
      <h2 className="text-titulo">Era {nombreEmocion(r).toLowerCase()}</h2>
      <p>{cierre(r)}</p>
    </div>
  )
}

export function FraseParaDecir({ r, onCopiar }: { r: Registro; onCopiar: (t: string) => void }) {
  const texto = frase(r)
  return (
    <div className="grid gap-3 rounded-[18px] p-4.5 text-tinta" style={{ background: r.familia ? FAMILIAS[r.familia].color : undefined }}>
      <b className="font-display text-guia leading-tight">Para decírselo a alguien</b>
      <p className="wrap-anywhere">{texto}</p>
      <button type="button" onClick={() => onCopiar(texto)} className="min-h-11 justify-self-start rounded-xl bg-tinta px-4.5 py-2.5 font-semibold text-white">
        Copiar para decirlo
      </button>
    </div>
  )
}

export function AvisoAyuda({ r }: { r: Registro }) {
  if (!pideAyudaAhora(r)) return null
  return (
    <p className={avisoCaja}>
      <b>Esto no es para guardarlo solo aquí.</b> Llama o busca ahora a tu persona de apoyo y léele la frase. Si corres
      peligro, llama al{' '}
      <a href="tel:112" className="font-semibold underline">
        112
      </a>
      .
    </p>
  )
}
