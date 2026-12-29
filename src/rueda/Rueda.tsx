import type { KeyboardEvent, ReactNode } from 'react'
import { FAMILIAS, FAMILIAS_IDS, type FamiliaId } from '../data/emociones'
import { etiqueta, sector, tinte } from './geometria'

export interface RuedaProps {
  familia: FamiliaId | null
  /** Rama o matiz seleccionado dentro de la familia abierta. */
  palabra: string | null
  onFamilia: (f: FamiliaId) => void
  /** Con null, el centro: se vuelve a la emoción general. */
  onPalabra: (p: string | null) => void
  /** Si está, el centro de la rueda entera ofrece las hojas para imprimir. */
  onHoja?: () => void
}

const PLUM = '#33133b'

function Texto({ t, r, a, negrita, justo }: { t: string; r: number; a: number; negrita?: boolean; /** Va en un hueco estrecho. */ justo?: boolean }) {
  return etiqueta(t, r, a).map((l) => (
    <text
      key={l.texto + l.y}
      x={l.x}
      y={l.y}
      textAnchor="middle"
      fill="#2a1230"
      pointerEvents="none"
      className={`${justo ? 'text-[15px]' : 'text-[16px]'} ${negrita ? 'font-display font-bold' : 'font-semibold'}`}
    >
      {l.texto}
    </text>
  ))
}

function Boton({
  etiqueta: label,
  activo,
  onActivar,
  children,
}: {
  etiqueta: string
  activo?: boolean
  onActivar: () => void
  children: ReactNode
}) {
  const tecla = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onActivar()
    }
  }
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={activo}
      onClick={onActivar}
      onKeyDown={tecla}
      className="group cursor-pointer outline-none"
      data-activo={activo || undefined}
    >
      {children}
    </g>
  )
}

/** Una hoja con la rueda dibujada, centrada en el lienzo. */
const IconoHoja = () => (
  <g transform="translate(187 184) scale(.88)" fill="none" stroke={PLUM} strokeWidth={2} strokeLinejoin="round" pointerEvents="none">
    <path d="M4 1.5h15l7.5 7.5v23a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 32V4A2.5 2.5 0 0 1 4 1.5Z" />
    <path d="M19 1.5V9h7.5" />
    <g transform="translate(14 21)" strokeWidth={1.5}>
      <circle r="7.5" />
      <path d="M0-7.5v15M-7.5 0h15M-5.3-5.3 5.3 5.3M5.3-5.3-5.3 5.3" strokeWidth={1} />
    </g>
  </g>
)

const trazo = 'stroke-[2.5] group-focus-visible:stroke-white group-focus-visible:stroke-[5] group-data-activo:stroke-white group-data-activo:stroke-[5]'

/** Rueda de emociones de tres anillos: familias, ramas y matices. */
export function Rueda({ familia, palabra, onFamilia, onPalabra, onHoja }: RuedaProps) {
  let contenido: ReactNode

  if (!familia) {
    const familias = FAMILIAS_IDS.map((k, i) => {
      const f = FAMILIAS[k]
      const a = i * 45 - 22.5
      return (
        <Boton key={k} etiqueta={f.nombre} onActivar={() => onFamilia(k)}>
          <path d={sector(33, 134, a, a + 45)} fill={f.color} stroke={PLUM} className={trazo} />
          {[0, 1, 2].map((j) => (
            <path key={j} d={sector(134, 166, a + j * 15, a + j * 15 + 15)} fill={tinte(f.color, 72 - j * 9)} stroke={PLUM} strokeWidth={2.5} />
          ))}
          {[0, 1, 2, 3, 4, 5].map((j) => (
            <path key={j} d={sector(166, 197, a + j * 7.5, a + j * 7.5 + 7.5)} fill={tinte(f.color, 50 - j * 5)} stroke={PLUM} strokeWidth={2.5} />
          ))}
          <Texto t={f.nombre} r={i % 4 === 2 ? 84 : 92} a={i * 45} negrita />
        </Boton>
      )
    })
    contenido = (
      <>
        {familias}
        {onHoja && (
          <Boton etiqueta="Hojas para imprimir" onActivar={onHoja}>
            <circle cx={200} cy={200} r={29} fill="#fff" stroke={PLUM} className={trazo} />
            <IconoHoja />
          </Boton>
        )}
      </>
    )
  } else {
    const f = FAMILIAS[familia]
    const normales: ReactNode[] = []
    const encima: ReactNode[] = []
    const poner = (nombre: string, nodo: ReactNode) => (palabra === nombre ? encima : normales).push(nodo)
    const alternar = (p: string) => onPalabra(palabra === p ? null : p)

    f.ramas.forEach((r, j) => {
      const a = j * 120 - 30
      poner(
        r.nombre,
        <Boton key={r.nombre} etiqueta={r.nombre} activo={palabra === r.nombre} onActivar={() => alternar(r.nombre)}>
          <path d={sector(50, 114, a, a + 120)} fill={tinte(f.color, 80)} stroke={PLUM} className={trazo} />
          <Texto t={r.nombre} r={j === 2 ? 82 : 80} a={[22, 158, 270][j]} negrita justo />
        </Boton>,
      )
      r.matices.forEach((m, i) =>
        poner(
          m,
          <Boton key={m} etiqueta={m} activo={palabra === m} onActivar={() => alternar(m)}>
            <path d={sector(114, 197, a + i * 60, a + i * 60 + 60)} fill={tinte(f.color, 48)} stroke={PLUM} className={trazo} />
            <Texto t={m} r={155} a={a + 30 + i * 60} />
          </Boton>,
        ),
      )
    })
    contenido = (
      <>
        {normales}
        {encima}
        <Boton etiqueta={`${f.nombre}: qué es`} activo={!palabra} onActivar={() => onPalabra(null)}>
          <circle cx={200} cy={200} r={49} fill={f.color} stroke={PLUM} className={trazo} />
          <Texto t={f.nombre} r={0} a={0} negrita justo />
          {/* Solo si hay otra palabra elegida: invita a volver a la emoción general sin añadir texto. */}
          {palabra && (
            <text x={200} y={227} textAnchor="middle" fill="#2a1230" className="font-display text-[17px] font-bold" pointerEvents="none">
              ?
            </text>
          )}
        </Boton>
      </>
    )
  }

  return (
    <svg viewBox="0 0 400 400" role="group" aria-label="Rueda de emociones" className="mx-auto block w-full max-w-[430px] touch-manipulation">
      {contenido}
    </svg>
  )
}
