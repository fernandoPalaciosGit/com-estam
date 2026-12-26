import { FAMILIAS, type FamiliaId } from '../data/emociones'
import { ULTIMO_PASO } from '../registro/flujo'

export type Ruta =
  | { vista: 'rueda'; familia: FamiliaId | null; palabra: string | null }
  | { vista: 'hoja' }
  /** Con id, la edición de ese momento; sin él, el registro nuevo. */
  | { vista: 'registro'; paso: number; id?: string }
  | { vista: 'hecho'; id: string }
  | { vista: 'diario' }

/** Lo que se guarda en cada entrada del historial. */
export interface Entrada {
  ruta: Ruta
  /** Posición dentro de la app: 0 es la primera pantalla que se abrió. */
  i: number
  /** En un registro, posición de su primer paso, para poder salir de todos a la vez. */
  tramo?: number
  /** Pantalla de la entrada anterior, para volver a ella en vez de abrirla otra vez. */
  antes?: Ruta['vista']
}

export const INICIO: Extract<Ruta, { vista: 'rueda' }> = { vista: 'rueda', familia: null, palabra: null }

/**
 * La dirección solo dice en qué pantalla se está. La emoción y el momento van en el estado de la
 * entrada: el historial del navegador se sincroniza con otros dispositivos y no debe contarlos.
 * Va tras la almohadilla, así que tampoco llega al servidor.
 */
export function aHash(r: Ruta): string {
  switch (r.vista) {
    case 'rueda':
      return r.familia ? '#/emocion' : '#/'
    case 'registro':
      return `#/registro/${r.paso + 1}`
    default:
      return `#/${r.vista}`
  }
}

/** Para direcciones escritas o guardadas a mano, sin estado. Lo que no se reconoce lleva a la rueda. */
export function deHash(hash: string): Ruta {
  const [, vista, paso] = hash.split('/')
  if (vista === 'diario' || vista === 'hoja') return { vista }
  if (vista === 'registro') {
    const n = Number(paso ?? 1) - 1
    if (Number.isInteger(n) && n >= 0 && n <= ULTIMO_PASO) return { vista, paso: n }
  }
  return INICIO
}

/** A dónde se vuelve cuando no hay ninguna pantalla anterior de la app. */
export const madre = (r: Ruta): Ruta => (r.vista === 'registro' && r.paso > 0 ? { ...r, paso: r.paso - 1 } : INICIO)

export function leerEntrada(estado: unknown): Entrada | null {
  const e = estado as Partial<Entrada> | null
  if (typeof e?.i !== 'number' || !e.ruta) return null
  // El vocabulario puede haber cambiado desde que se guardó.
  if (e.ruta.vista === 'rueda' && e.ruta.familia && !(e.ruta.familia in FAMILIAS)) return { i: e.i, ruta: INICIO }
  return e as Entrada
}
