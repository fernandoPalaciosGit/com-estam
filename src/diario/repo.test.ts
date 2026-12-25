import { describe, expect, it } from 'vitest'
import type { Registro } from '../domain/registro'
import { iniciar } from '../registro/flujo'
import { diarioLocal } from './repo'

const r = (id: string, ts: number): Registro => ({
  id,
  hecho: 'h',
  cuerpo: [],
  tono: 'mal',
  energia: '',
  n: 5,
  impulso: ['huir'],
  juego: ['peligro'],
  familia: 'miedo',
  matiz: null,
  luego: 'dije',
  n2: 3,
  ts,
})

let n = 0
const nuevo = () => diarioLocal(`test-${n++}`)

describe('diario local', () => {
  it('guarda, lista del más reciente al más antiguo y borra', async () => {
    const repo = nuevo()
    await repo.guardar(r('a', 1))
    await repo.guardar(r('b', 3))
    await repo.guardar(r('c', 2))
    expect((await repo.listar()).map((x) => x.id)).toEqual(['b', 'c', 'a'])
    await repo.borrar('c')
    expect((await repo.listar()).map((x) => x.id)).toEqual(['b', 'a'])
  })

  it('guardar con el mismo id edita', async () => {
    const repo = nuevo()
    await repo.guardar(r('a', 1))
    await repo.guardar({ ...r('a', 1), hecho: 'otro' })
    expect(await repo.listar()).toHaveLength(1)
    expect((await repo.listar())[0].hecho).toBe('otro')
  })

  it('persiste entre aperturas', async () => {
    await diarioLocal('persistente').guardar(r('a', 1))
    expect(await diarioLocal('persistente').listar()).toHaveLength(1)
  })

  it('guarda y descarta el borrador', async () => {
    const repo = nuevo()
    expect(await repo.leerBorrador()).toBeNull()
    const e = { ...iniciar(), paso: 2 }
    await repo.guardarBorrador(e)
    expect(await repo.leerBorrador()).toEqual(e)
    await repo.guardarBorrador(null)
    expect(await repo.leerBorrador()).toBeNull()
  })
})
