import { describe, expect, it } from 'vitest'
import { cerrar, flujo, iniciar, puedeSeguir, type Accion, type EstadoFlujo } from './flujo'

const aplicar = (e: EstadoFlujo, ...as: Accion[]) => as.reduce(flujo, e)

describe('flujo de registro', () => {
  it('no avanza sin hecho', () => {
    const e = iniciar()
    expect(puedeSeguir(e)).toBe(false)
    expect(flujo(e, { tipo: 'siguiente' }).paso).toBe(0)
    expect(aplicar(e, { tipo: 'hecho', valor: 'Perdí el hilo' }, { tipo: 'siguiente' }).paso).toBe(1)
  })

  it('el cuerpo es opcional', () => {
    const e = aplicar(iniciar(), { tipo: 'hecho', valor: 'x' }, { tipo: 'siguiente' })
    expect(puedeSeguir(e)).toBe(true)
  })

  it('limita impulso y juego a dos, soltando el más antiguo', () => {
    const e = aplicar(
      iniciar(),
      { tipo: 'alternar', pregunta: 'impulso', id: 'huir' },
      { tipo: 'alternar', pregunta: 'impulso', id: 'explicar' },
      { tipo: 'alternar', pregunta: 'impulso', id: 'atacar' },
    )
    expect(e.borrador.impulso).toEqual(['explicar', 'atacar'])
    expect(flujo(e, { tipo: 'alternar', pregunta: 'impulso', id: 'atacar' }).borrador.impulso).toEqual(['explicar'])
  })

  it('elegir dos veces lo mismo lo desmarca', () => {
    const e = aplicar(iniciar(), { tipo: 'elegir', pregunta: 'tono', id: 'mal' }, { tipo: 'elegir', pregunta: 'tono', id: 'mal' })
    expect(e.borrador.tono).toBe('')
  })

  it('al llegar a «Ponle nombre» preselecciona la mejor candidata y su rama', () => {
    const e = aplicar(
      iniciar(),
      { tipo: 'hecho', valor: 'Me preguntaron en grupo y perdí el hilo' },
      { tipo: 'siguiente' },
      { tipo: 'alternar', pregunta: 'cuerpo', id: 'cara' },
      { tipo: 'siguiente' },
      { tipo: 'elegir', pregunta: 'tono', id: 'mal' },
      { tipo: 'siguiente' },
      { tipo: 'alternar', pregunta: 'impulso', id: 'explicar' },
      { tipo: 'siguiente' },
      { tipo: 'alternar', pregunta: 'juego', id: 'visto' },
      { tipo: 'siguiente' },
    )
    expect(e.paso).toBe(5)
    expect(e.borrador.familia).toBe('verguenza')
    expect(e.borrador.matiz).toBe('Exposición')
  })

  it('respeta lo que se señaló en la rueda antes de empezar y no lo guarda aparte', () => {
    let e = iniciar(undefined, { familia: 'miedo', matiz: 'Nervios' })
    e = aplicar(
      { ...e, paso: 4 },
      { tipo: 'alternar', pregunta: 'juego', id: 'visto' },
      { tipo: 'siguiente' },
    )
    expect(e.borrador).toMatchObject({ familia: 'miedo', matiz: 'Nervios' })
    e = flujo(e, { tipo: 'candidata', familia: 'verguenza' })
    expect(e.borrador.matiz).toBe('Exposición')
    expect(flujo(e, { tipo: 'intuicion' }).borrador.matiz).toBe('Nervios')
    expect(cerrar(e.borrador, 1, () => 'n')).not.toHaveProperty('intuicion')
  })

  it('al editar no cambia el nombre que ya se puso', () => {
    const guardado = cerrar({ ...iniciar().borrador, hecho: 'x', tono: 'mal', juego: ['visto'], familia: 'tristeza', luego: 'dije' }, 1, () => 'a')
    const e = flujo({ ...iniciar(guardado), paso: 4 }, { tipo: 'siguiente' })
    expect(e.borrador).toMatchObject({ familia: 'tristeza', matiz: null })
  })

  it('cerrar usa la intensidad inicial si no se movió la final y respeta id y fecha al editar', () => {
    const b = { ...iniciar().borrador, hecho: 'x', familia: 'miedo' as const, luego: 'dije', n: 6 }
    const r = cerrar(b, 1000, () => 'nuevo')
    expect(r).toMatchObject({ id: 'nuevo', n2: 6, ts: 1000 })
    expect(r).not.toHaveProperty('cuando')
    expect(cerrar({ ...b, id: 'viejo', ts: 5 }, 1000, () => 'nuevo')).toMatchObject({ id: 'viejo', ts: 5 })
    const despues = new Date('2027-01-01').getTime()
    expect(cerrar({ ...b, cuando: '2026-12-15T10:30' }, despues, () => 'n').ts).toBe(new Date('2026-12-15T10:30').getTime())
  })

  it('no acepta fechas futuras', () => {
    const b = { ...iniciar().borrador, cuando: '2099-01-01T10:00' }
    expect(cerrar(b, 1000, () => 'n').ts).toBe(1000)
  })

  it('limita la intensidad entre 0 y 10', () => {
    expect(flujo(iniciar(), { tipo: 'intensidad', campo: 'n', valor: 14 }).borrador.n).toBe(10)
  })
})
