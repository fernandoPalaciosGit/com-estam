// Geometría de la rueda en un lienzo de 400×400 con el centro en (200, 200).
// Ángulos en grados, 0 arriba y en sentido horario.

export const CENTRO = 200

export const punto = (r: number, angulo: number): [number, number] => {
  const t = ((angulo - 90) * Math.PI) / 180
  return [CENTRO + r * Math.cos(t), CENTRO + r * Math.sin(t)]
}

const fmt = (p: [number, number]) => p.map((v) => v.toFixed(1)).join(' ')

/** Trazado de un sector de corona entre los radios r0 y r1 y los ángulos a0 y a1. */
export function sector(r0: number, r1: number, a0: number, a1: number): string {
  const largo = a1 - a0 > 180 ? 1 : 0
  return `M${fmt(punto(r1, a0))}A${r1} ${r1} 0 ${largo} 1 ${fmt(punto(r1, a1))}L${fmt(punto(r0, a1))}A${r0} ${r0} 0 ${largo} 0 ${fmt(punto(r0, a0))}Z`
}

/** Mezcla un color con blanco: p = porcentaje del color. */
export const tinte = (color: string, p: number) => `color-mix(in oklab, ${color} ${p}%, #fff)`

export interface Linea {
  texto: string
  x: number
  y: number
}

/** Coloca una etiqueta en (r, ángulo), partiéndola en dos líneas si es larga. */
export function etiqueta(texto: string, r: number, angulo: number): Linea[] {
  const [x, y] = punto(r, angulo)
  const corte = texto.lastIndexOf(' ')
  const partes = corte > 0 && texto.length > 9 ? [texto.slice(0, corte), texto.slice(corte + 1)] : [texto]
  return partes.map((t, i) => ({
    texto: t,
    x: +x.toFixed(1),
    y: +(y + 5 + (i - (partes.length - 1) / 2) * 17).toFixed(1),
  }))
}
