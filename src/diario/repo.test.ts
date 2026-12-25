import { openDB } from 'idb'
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

  it('guarda el registro nuevo y cada edición por separado', async () => {
    const repo = nuevo()
    expect(await repo.leerBorradores()).toEqual({})
    const e = { ...iniciar(), paso: 2 }
    const edicion = iniciar(r('a', 1))
    await repo.guardarBorrador(e)
    await repo.guardarBorrador(edicion)
    expect(await repo.leerBorradores()).toEqual({ nuevo: e, a: edicion })
    await repo.quitarBorrador('a')
    expect(await repo.leerBorradores()).toEqual({ nuevo: e })
    await repo.quitarBorrador('nuevo')
    expect(await repo.leerBorradores()).toEqual({})
  })

  it('pasa a su sitio una edición guardada como antes', async () => {
    const nombre = `test-${n++}`
    const repo = diarioLocal(nombre)
    await repo.listar()
    const edicion = iniciar(r('a', 1))
    const db = await openDB(nombre)
    await db.put('estado', edicion, 'borrador')
    expect(await repo.leerBorradores()).toEqual({ a: edicion })
    expect(await db.getAllKeys('estado')).toEqual(['edicion:a'])
    db.close()
  })
})
