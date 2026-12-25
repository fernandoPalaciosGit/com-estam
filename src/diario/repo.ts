import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { FAMILIAS } from '../data/emociones'
import type { Registro } from '../domain/registro'
import type { EstadoFlujo } from '../registro/flujo'

/**
 * Acceso al diario privado. Hoy vive en IndexedDB; la sincronización cifrada
 * con Cloudflare se añadirá detrás de esta misma interfaz.
 */
export interface DiarioRepo {
  /** Registros de más reciente a más antiguo. */
  listar(): Promise<Registro[]>
  guardar(r: Registro): Promise<void>
  borrar(id: string): Promise<void>
  leerBorrador(): Promise<EstadoFlujo | null>
  guardarBorrador(e: EstadoFlujo | null): Promise<void>
}

interface Esquema extends DBSchema {
  registros: { key: string; value: Registro; indexes: { ts: number } }
  estado: { key: string; value: unknown }
}

const NOMBRE = 'com-estam'
const VERSION = 1

const abrir = (nombre: string) =>
  openDB<Esquema>(nombre, VERSION, {
    upgrade(db) {
      db.createObjectStore('registros', { keyPath: 'id' }).createIndex('ts', 'ts')
      db.createObjectStore('estado')
    },
  })

export function diarioLocal(nombre = NOMBRE): DiarioRepo {
  let db: Promise<IDBPDatabase<Esquema>> | null = null
  const conexion = () => (db ??= abrir(nombre))

  return {
    async listar() {
      const todos = await (await conexion()).getAllFromIndex('registros', 'ts')
      // Ignora registros de familias que ya no existen si cambia el vocabulario.
      return todos.filter((r) => !r.familia || r.familia in FAMILIAS).reverse()
    },
    async guardar(r) {
      await (await conexion()).put('registros', r)
    },
    async borrar(id) {
      await (await conexion()).delete('registros', id)
    },
    async leerBorrador() {
      return ((await (await conexion()).get('estado', 'borrador')) as EstadoFlujo | undefined) ?? null
    },
    async guardarBorrador(e) {
      const c = await conexion()
      if (e) await c.put('estado', e, 'borrador')
      else await c.delete('estado', 'borrador')
    },
  }
}

/**
 * Pide al navegador que no borre los datos por falta de espacio o de uso.
 * Safari solo lo concede de verdad con la app instalada en la pantalla de inicio.
 */
export async function pedirPersistencia(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}
