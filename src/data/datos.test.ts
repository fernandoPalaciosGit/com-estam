import { describe, expect, it } from 'vitest'
import { FAMILIAS, FAMILIAS_IDS } from './emociones'
import { PREGUNTAS } from './preguntas'

describe('datos de la rueda', () => {
  it('tiene 8 familias con 3 ramas y 2 matices por rama', () => {
    expect(Object.keys(FAMILIAS)).toEqual([...FAMILIAS_IDS])
    for (const f of Object.values(FAMILIAS)) {
      expect(f.ramas).toHaveLength(3)
      for (const r of f.ramas) expect(r.matices).toHaveLength(2)
      expect(f.color).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it('no repite palabras en toda la rueda', () => {
    const palabras = Object.values(FAMILIAS).flatMap((f) => [
      f.nombre,
      ...f.ramas.flatMap((r) => [r.nombre, ...r.matices]),
    ])
    expect(new Set(palabras).size).toBe(palabras.length)
  })
})

describe('preguntas', () => {
  it('no repite ids dentro de una pregunta', () => {
    for (const ops of Object.values(PREGUNTAS)) {
      const ids = ops.map((o) => o.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('solo pesa familias que existen y con números finitos', () => {
    for (const ops of Object.values(PREGUNTAS))
      for (const o of ops)
        for (const [k, v] of Object.entries(o.pesos ?? {})) {
          expect(FAMILIAS_IDS).toContain(k)
          expect(Number.isFinite(v)).toBe(true)
        }
  })

  it('cada «qué estaba en juego» sugiere una rama válida', () => {
    for (const o of PREGUNTAS.juego) expect([0, 1, 2]).toContain(o.rama)
  })

  it('«qué hice después» no pesa en el diagnóstico', () => {
    for (const o of PREGUNTAS.luego) expect(o.pesos).toBeUndefined()
  })
})
