import { describe, expect, it } from 'vitest'
import { DESCRIPCIONES } from './descripciones'
import { FAMILIAS, FAMILIAS_IDS } from './emociones'
import { HOJA } from './hoja'
import { NEVERA } from './nevera'
import { ordenar, PREGUNTAS } from './preguntas'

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

describe('descripciones', () => {
  it('cada palabra de la rueda tiene la suya, y no sobra ninguna', () => {
    for (const id of FAMILIAS_IDS) {
      const { ramas } = FAMILIAS[id]
      expect(Object.keys(DESCRIPCIONES[id].ramas)).toEqual(ramas.map((r) => r.nombre))
      expect(Object.keys(DESCRIPCIONES[id].matices)).toEqual(ramas.flatMap((r) => r.matices))
    }
  })

  it('la clave completa la frase «Matiz si…» y el resto son frases cerradas', () => {
    for (const d of Object.values(DESCRIPCIONES))
      for (const m of Object.values(d.matices)) {
        expect(m.clave).toMatch(/^si .*[^.]$/)
        for (const t of [m.texto, m.distinto]) expect(t).toMatch(/\.$/)
      }
  })

  it('cuando un matiz manda a mirar otra palabra, esa palabra existe', () => {
    const rueda = Object.values(FAMILIAS).flatMap((f) => [f.nombre, ...f.ramas.flatMap((r) => [r.nombre, ...r.matices])]).map((p) => p.toLowerCase())
    for (const d of Object.values(DESCRIPCIONES))
      for (const m of Object.values(d.matices)) {
        const destino = /\bmira ([^,.]+)/.exec(m.distinto)?.[1]
        for (const p of destino?.split(' o ') ?? []) expect(rueda).toContain(p)
      }
  })
})

describe('hoja de papel', () => {
  const palabras = HOJA.flatMap((s) => s.ramas.flat())

  it('tiene 6 emociones, 36 ramas que cierran el círculo y 72 matices', () => {
    expect(HOJA).toHaveLength(6)
    expect(HOJA.flatMap((s) => s.ramas)).toHaveLength(36)
    expect(new Set(palabras).size).toBe(36 * 3)
  })

  it('la rueda solo cita palabras que están en la hoja, y cada una en un sitio', () => {
    const citadas = Object.values(FAMILIAS).flatMap((f) => f.ramas.flatMap((r) => r.hoja))
    const enHoja = palabras.map((p) => p.toLowerCase())
    for (const c of citadas) expect(enHoja).toContain(c)
    expect(new Set(citadas).size).toBe(citadas.length)
  })
})

describe('hoja de la nevera', () => {
  it('tiene 6 cajas y 18 sentimientos distintos', () => {
    expect(NEVERA).toHaveLength(6)
    expect(new Set(NEVERA.flatMap((c) => c.sentimientos)).size).toBe(18)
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

  it('con una sensación agradable, lo agradable va primero', () => {
    expect(ordenar(PREGUNTAS.juego, 'bien').slice(0, 2).map((o) => o.id)).toEqual(['logro', 'salvo'])
    expect(ordenar(PREGUNTAS.juego, 'mal')).toBe(PREGUNTAS.juego)
  })

  it('«qué hice después» no pesa en el diagnóstico', () => {
    for (const o of PREGUNTAS.luego) expect(o.pesos).toBeUndefined()
  })
})
