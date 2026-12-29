import { FAMILIAS } from '../data/emociones'
import { HOJA, INICIO_HOJA } from '../data/hoja'
import { NEVERA } from '../data/nevera'
import { CENTRO, sector, tinte } from '../rueda/geometria'
import type { FormatoId } from './entrega'

const TINTA = '#2a1230'
const NEUTRO = '#cfc8be'

const SECTORES = HOJA.map((s, i) => {
  const ramas = HOJA.slice(0, i).reduce((n, previo) => n + previo.ramas.length, 0)
  const inicio = INICIO_HOJA + ramas * 10
  return { nombre: s.nombre, color: FAMILIAS[s.familia].color, inicio, fin: inicio + s.ramas.length * 10 }
})

/** La rueda de la hoja, con sus sectores en el mismo sitio. */
const Rueda = () => (
  <g transform={`translate(35 45) scale(.15) translate(${-CENTRO} ${-CENTRO})`} stroke={TINTA} strokeWidth={8}>
    {SECTORES.map((s) => (
      <g key={s.nombre}>
        <path d={sector(0, 197, s.inicio, s.fin)} fill={tinte(s.color, 45)} />
        <path d={sector(0, 105, s.inicio, s.fin)} fill={s.color} />
      </g>
    ))}
  </g>
)

const Renglones = () => <path d="M9 82.5h52M9 88.5h52" stroke={TINTA} strokeWidth={1} opacity={0.45} />

/** Las seis cajas de la hoja, con sus tres caritas. */
const Nevera = () =>
  NEVERA.map((c, i) => {
    const color = c.familia ? FAMILIAS[c.familia].color : NEUTRO
    return (
      <g key={c.nombre} transform={`translate(${7 + (i % 2) * 29} ${17 + Math.floor(i / 2) * 25})`} stroke={TINTA} strokeWidth={1.2}>
        <rect width="27" height="22.5" rx="3" fill={tinte(color, 26)} />
        <path d="M0 9V3a3 3 0 0 1 3-3h21a3 3 0 0 1 3 3v6Z" fill={color} />
        {[5.5, 13.5, 21.5].map((x) => (
          <circle key={x} cx={x} cy="16" r="2.9" fill={color} strokeWidth={1} />
        ))}
      </g>
    )
  })

/** Dibujo pequeño de cada hoja, para reconocerla antes de bajarla. */
export const Miniatura = ({ formato }: { formato: FormatoId }) => (
  <svg viewBox="0 0 70 99" className="w-16 flex-none" aria-hidden="true">
    <rect x=".5" y=".5" width="69" height="98" rx="3" fill="#fff" stroke="#8b7a90" />
    <path d={formato === 'rueda' ? 'M9 9h30' : 'M8 10h34'} stroke={TINTA} strokeWidth={3.5} strokeLinecap="round" />
    {formato === 'rueda' ? (
      <>
        <Rueda />
        <Renglones />
      </>
    ) : (
      <Nevera />
    )}
  </svg>
)
