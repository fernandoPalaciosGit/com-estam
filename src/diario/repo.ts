import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { FAMILIAS } from '../data/emociones'
import type { Registro } from '../domain/registro'
import { claveDe, NUEVO, type Borradores, type EstadoFlujo } from '../registro/flujo'

/**
 * Acceso al diario privado. Hoy vive en IndexedDB; la sincronización cifrada
 * con Cloudflare se añadirá detrás de esta misma interfaz.
 */
export interface DiarioRepo {
  /** Registros de más reciente a más antiguo. */
  listar(): Promise<Registro[]>
  guardar(r: Registro): Promise<void>
  borrar(id: string): Promise<void>
  /** Vacía el diario entero, también lo que quedó a medias. */
  borrarTodo(): Promise<void>
  leerBorradores(): Promise<Borradores>
  guardarBorrador(e: EstadoFlujo): Promise<void>
  quitarBorrador(clave: string): Promise<void>
}

interface Esquema extends DBSchema {
  registros: { key: string; value: Registro; indexes: { ts: number } }
  estado: { key: string; value: unknown }
}

const NOMBRE = 'com-estam'
const VERSION = 1

const EDICION = 'edicion:'
const enEstado = (clave: string) => (clave === NUEVO ? 'borrador' : EDICION + clave)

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
    async borrarTodo() {
      const tx = (await conexion()).transaction(['registros', 'estado'], 'readwrite')
      await Promise.all([tx.objectStore('registros').clear(), tx.objectStore('estado').clear(), tx.done])
    },
    async leerBorradores() {
      const tx = (await conexion()).transaction('estado', 'readwrite')
      const leidos: Borradores = {}
      for (const k of await tx.store.getAllKeys()) {
        if (k !== 'borrador' && !k.startsWith(EDICION)) continue
        const e = (await tx.store.get(k)) as EstadoFlujo
        const clave = claveDe(e)
        // Antes las ediciones ocupaban el sitio del registro nuevo: se pasan al suyo.
        if (k !== enEstado(clave)) {
          await tx.store.delete(k)
          await tx.store.put(e, enEstado(clave))
        }
        leidos[clave] = e
      }
      await tx.done
      return leidos
    },
    async guardarBorrador(e) {
      await (await conexion()).put('estado', e, enEstado(claveDe(e)))
    },
    async quitarBorrador(clave) {
      await (await conexion()).delete('estado', enEstado(clave))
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
