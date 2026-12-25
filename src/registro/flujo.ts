import type { FamiliaId } from '../data/emociones'
import type { PreguntaId } from '../data/preguntas'
import { proponer, sugerirRama } from '../domain/emocion'
import type { Registro } from '../domain/registro'

export const PASOS = [
  '¿Qué pasó?',
  '¿Dónde lo notaste?',
  '¿Cómo era la sensación?',
  '¿Qué te pedía el cuerpo?',
  '¿Qué estaba en juego?',
  'Ponle nombre',
  '¿Qué hiciste después?',
] as const

export const ULTIMO_PASO = PASOS.length - 1

export type Borrador = Omit<Registro, 'id' | 'ts' | 'n2'> & {
  /** Presente al editar un registro existente. */
  id?: string
  ts?: number
  n2: number | null
  /** Valor de datetime-local; vacío = ahora. */
  cuando: string
  /** Lo que se señaló en la rueda antes de empezar, para contrastarlo con las pistas. */
  intuicion?: Intuicion
}

export interface Intuicion {
  familia: FamiliaId
  matiz: string | null
}

export interface EstadoFlujo {
  paso: number
  borrador: Borrador
}

/** Registros sin terminar: uno nuevo y, aparte, la edición de cada momento, para que ninguno pise a otro. */
export type Borradores = Record<string, EstadoFlujo>
export const NUEVO = 'nuevo'
export const claveDe = (e: EstadoFlujo) => e.borrador.id ?? NUEVO

export const borradorVacio = (): Borrador => ({
  hecho: '',
  cuerpo: [],
  tono: '',
  energia: '',
  n: 5,
  impulso: [],
  juego: [],
  familia: null,
  matiz: null,
  luego: '',
  n2: null,
  cuando: '',
})

export const iniciar = (r?: Registro, intuicion?: Intuicion): EstadoFlujo => ({
  paso: 0,
  borrador: r ? { ...structuredClone(r), cuando: '' } : { ...borradorVacio(), ...(intuicion && { intuicion }) },
})

/** La edición ha cambiado algo de lo guardado. */
export const haCambiado = (e: EstadoFlujo, r: Registro) => JSON.stringify(e.borrador) !== JSON.stringify(iniciar(r).borrador)

type Multiple = 'cuerpo' | 'impulso' | 'juego'
type Simple = Exclude<PreguntaId, Multiple>

export const MAXIMOS: Record<Multiple, number> = { cuerpo: 9, impulso: 2, juego: 2 }

export type Accion =
  | { tipo: 'hecho'; valor: string }
  | { tipo: 'alternar'; pregunta: Multiple; id: string }
  | { tipo: 'elegir'; pregunta: Simple; id: string }
  | { tipo: 'intensidad'; campo: 'n' | 'n2'; valor: number }
  | { tipo: 'candidata'; familia: FamiliaId }
  | { tipo: 'intuicion' }
  | { tipo: 'familia'; familia: FamiliaId | null }
  | { tipo: 'matiz'; matiz: string | null }
  | { tipo: 'cuando'; valor: string }
  | { tipo: 'siguiente' }
  | { tipo: 'ir'; paso: number }

/** No hay nada que conservar: se abrió el registro y no se contestó. */
export const estaVacio = ({ borrador: b }: EstadoFlujo) =>
  !b.id && !b.hecho.trim() && !b.cuerpo.length && !b.tono && !b.energia && !b.impulso.length && !b.juego.length

/** La elección actual es la misma que se señaló al principio. */
export const esIntuicion = (b: Borrador) =>
  !!b.intuicion && b.familia === b.intuicion.familia && b.matiz === b.intuicion.matiz

export function puedeSeguir({ paso, borrador: b }: EstadoFlujo): boolean {
  switch (paso) {
    case 0:
      return b.hecho.trim().length > 0
    case 2:
      return !!b.tono
    case 3:
      return b.impulso.length > 0
    case 4:
      return b.juego.length > 0
    case 5:
      return !!b.familia
    case 6:
      return !!b.luego
    default:
      return true
  }
}

export function flujo(estado: EstadoFlujo, accion: Accion): EstadoFlujo {
  const b = estado.borrador
  const con = (cambios: Partial<Borrador>) => ({ ...estado, borrador: { ...b, ...cambios } })

  switch (accion.tipo) {
    case 'hecho':
      return con({ hecho: accion.valor })
    case 'alternar': {
      const actual = b[accion.pregunta]
      let nuevo = actual.includes(accion.id) ? actual.filter((x) => x !== accion.id) : [...actual, accion.id]
      // Al pasarse del máximo se cae la elección más antigua, como en el prototipo.
      if (nuevo.length > MAXIMOS[accion.pregunta]) nuevo = nuevo.slice(1)
      return con({ [accion.pregunta]: nuevo })
    }
    case 'elegir':
      return con({ [accion.pregunta]: b[accion.pregunta] === accion.id ? '' : accion.id })
    case 'intensidad':
      return con({ [accion.campo]: Math.max(0, Math.min(10, Math.round(accion.valor))) })
    case 'candidata':
      return con({ familia: accion.familia, matiz: sugerirRama(b.juego, accion.familia) })
    case 'intuicion':
      return b.intuicion ? con(b.intuicion) : estado
    case 'familia':
      return con({ familia: accion.familia, matiz: null })
    case 'matiz':
      return con({ matiz: accion.matiz })
    case 'cuando':
      return con({ cuando: accion.valor })
    case 'ir': {
      if (accion.paso <= estado.paso) return { ...estado, paso: Math.max(0, accion.paso) }
      // Hacia delante se pasa por cada paso: si algo ha cambiado, la propuesta se recalcula.
      const e = flujo(estado, { tipo: 'siguiente' })
      return e.paso === estado.paso ? estado : flujo(e, accion)
    }
    case 'siguiente': {
      if (!puedeSeguir(estado) || estado.paso >= ULTIMO_PASO) return estado
      let borrador = b
      if (estado.paso === 4) {
        // Al llegar a «Ponle nombre», preselecciona la mejor candidata si la elección
        // anterior ya no está entre las propuestas o no tenía matiz.
        const propuestas = proponer(b)
        // Lo que la persona señaló al principio va por delante de la propuesta de la app.
        if (b.intuicion && !b.familia) borrador = { ...b, ...b.intuicion }
        // Al editar, el nombre que ya se puso no se cambia solo.
        else if (!(b.id && b.familia) && !esIntuicion(b) && (!propuestas.some((p) => p.familia === b.familia) || !b.matiz)) {
          const familia = propuestas[0]?.familia ?? null
          borrador = { ...b, familia, matiz: familia ? sugerirRama(b.juego, familia) : null }
        }
      }
      return { paso: estado.paso + 1, borrador }
    }
  }
}

/** Convierte el borrador terminado en un registro para guardar. */
export function cerrar(b: Borrador, ahora: number, nuevoId: () => string): Registro {
  const { cuando, intuicion: _, ...resto } = b
  const t = cuando ? new Date(cuando).getTime() : NaN
  return {
    ...resto,
    id: b.id ?? nuevoId(),
    n2: b.n2 ?? b.n,
    // Una fecha futura no tiene sentido en un diario: se recorta a «ahora».
    ts: Number.isNaN(t) ? (b.ts ?? ahora) : Math.min(t, ahora),
  }
}
