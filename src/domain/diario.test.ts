import { describe, expect, it } from 'vitest'
import { describirCambio, efectos, recuento } from './diario'
import type { Registro } from './registro'

const r = (familia: Registro['familia'], luego: string, n: number, n2: number): Registro => ({
  id: crypto.randomUUID(),
  hecho: 'h',
  cuerpo: [],
  tono: 'mal',
  energia: 'media',
  n,
  impulso: [],
  juego: [],
  familia,
  matiz: null,
  luego,
  n2,
  ts: 0,
})

const log = [r('miedo', 'dije', 8, 4), r('miedo', 'vueltas', 6, 8), r('tristeza', 'dije', 5, 4), r('miedo', 'aun', 5, 5)]

describe('diario', () => {
  it('cuenta familias de más a menos', () => {
    expect(recuento(log)).toEqual([
      { familia: 'miedo', veces: 3 },
      { familia: 'tristeza', veces: 1 },
    ])
  })

  it('calcula el cambio medio por acción e ignora «aún nada»', () => {
    const e = efectos(log)
    expect(e.map((x) => [x.accion, x.veces, x.cambioMedio])).toEqual([
      ['dije', 2, -2.5],
      ['vueltas', 1, 2],
    ])
  })

  it('describe el cambio en castellano', () => {
    expect(describirCambio(-2.5)).toBe('baja 2,5')
    expect(describirCambio(2)).toBe('sube 2')
    expect(describirCambio(0.01)).toBe('no cambia')
  })
})

describe('última semana', () => {
  it('deja fuera lo de hace más de 7 días', async () => {
    const { ultimaSemana } = await import('./diario')
    const dia = 24 * 60 * 60 * 1000
    const l = [r('miedo', 'dije', 1, 1), r('miedo', 'dije', 1, 1)]
    l[0].ts = 10 * dia
    l[1].ts = 2 * dia
    expect(ultimaSemana(l, 8 * dia)).toEqual(l)
    expect(ultimaSemana(l, 12 * dia)).toEqual([l[0]])
  })
})

describe('exportarTexto', () => {
  it('genera Markdown legible del más antiguo al más reciente', async () => {
    const { exportarTexto } = await import('./diario')
    const a = { ...r('miedo', 'dije', 8, 4), hecho: 'Primero', ts: 1 }
    const b = { ...r('tristeza', 'aisle', 5, 6), hecho: 'Segundo', ts: 2, matiz: 'Pena' }
    const t = exportarTexto([b, a], 3)
    expect(t).toMatch(/^# Què tens\? · mi diario/)
    expect(t).toContain('2 momentos')
    expect(t.indexOf('Primero')).toBeLessThan(t.indexOf('Segundo'))
    expect(t).toContain('· Tristeza (pena)')
    expect(t).toContain('- **Intensidad:** 8 de 10, después 4')
    expect(t).toContain('> Primero. Sentí miedo')
  })
})
