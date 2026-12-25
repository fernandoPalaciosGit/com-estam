import { describe, expect, it } from 'vitest'
import { etiqueta, punto, sector } from './geometria'

describe('geometría de la rueda', () => {
  it('0° está arriba y 90° a la derecha', () => {
    expect(punto(100, 0).map(Math.round)).toEqual([200, 100])
    expect(punto(100, 90).map(Math.round)).toEqual([300, 200])
  })

  it('traza el mismo sector que el prototipo', () => {
    expect(sector(26, 134, -22.5, 22.5)).toBe(
      'M148.7 76.2A134 134 0 0 1 251.3 76.2L209.9 176.0A26 26 0 0 0 190.1 176.0Z',
    )
  })

  it('parte en dos líneas las etiquetas largas con espacio', () => {
    expect(etiqueta('Mala conciencia', 100, 0).map((l) => l.texto)).toEqual(['Mala', 'conciencia'])
    expect(etiqueta('Vergüenza', 100, 0)).toHaveLength(1)
  })
})
