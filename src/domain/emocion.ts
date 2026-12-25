import { FAMILIAS, FAMILIAS_IDS, type FamiliaId, type Rama } from '../data/emociones'
import { PREGUNTAS, type Opcion, type PreguntaId } from '../data/preguntas'
import type { Pistas, Registro } from './registro'

export const opcion = (q: PreguntaId, id: string): Opcion | undefined =>
  PREGUNTAS[q].find((o) => o.id === id)

/** Une las frases de varias opciones con «y». */
export const frases = (q: PreguntaId, ids: readonly string[] = []): string =>
  ids
    .map((i) => opcion(q, i)?.frase)
    .filter(Boolean)
    .join(' y ')

export interface Candidata {
  familia: FamiliaId
  puntos: number
  /** Frases de las respuestas que apuntan a esta familia (peso ≥ 1). */
  pistas: string[]
}

/**
 * Suma los pesos de las respuestas y propone hasta 3 familias.
 * Heurística propia, no un test validado: la última palabra es de la persona.
 */
export function proponer(p: Pistas): Candidata[] {
  const puntos = Object.fromEntries(FAMILIAS_IDS.map((k) => [k, 0])) as Record<FamiliaId, number>
  const pistas = Object.fromEntries(FAMILIAS_IDS.map((k) => [k, [] as string[]])) as Record<
    FamiliaId,
    string[]
  >
  const sumar = (q: PreguntaId, id: string) => {
    const o = opcion(q, id)
    if (!o?.pesos) return
    for (const [k, v] of Object.entries(o.pesos) as [FamiliaId, number][]) {
      puntos[k] += v
      if (v >= 1 && o.frase) pistas[k].push(o.frase)
    }
  }
  p.cuerpo.forEach((i) => sumar('cuerpo', i))
  sumar('tono', p.tono)
  sumar('energia', p.energia)
  p.impulso.forEach((i) => sumar('impulso', i))
  p.juego.forEach((i) => sumar('juego', i))

  return FAMILIAS_IDS.map((k) => ({ familia: k, puntos: puntos[k], pistas: pistas[k] }))
    .filter((c) => c.puntos > 0 && c.pistas.length > 0)
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, 3)
}

/** Rama que sugiere lo que estaba en juego, si apunta sobre todo a esta familia. */
export function sugerirRama(juego: readonly string[], familia: FamiliaId): string | null {
  for (const id of juego) {
    const o = opcion('juego', id)
    if (!o?.pesos || o.rama === undefined) continue
    const [principal] = Object.entries(o.pesos).sort((a, b) => b[1] - a[1])[0]
    if (principal === familia) return FAMILIAS[familia].ramas[o.rama].nombre
  }
  return null
}

/** Rama a la que pertenece una palabra de la rueda (la propia rama o uno de sus matices). */
export const ramaDe = (familia: FamiliaId | null, palabra: string | null): Rama | undefined =>
  familia
    ? FAMILIAS[familia].ramas.find((r) => r.nombre === palabra || r.matices.includes(palabra ?? ''))
    : undefined

const MARCAS_NARRATIVAS = /\b(porque|ya que|es que|creo que|debido a|quiz[aá]s?|en el fondo)\b/i

/** El «hecho» se ha convertido en explicación. */
export const esNarrativa = (t: string): boolean => MARCAS_NARRATIVAS.test(t) || t.length > 160

export const nombreEmocion = (r: Pick<Registro, 'familia' | 'matiz'>): string =>
  r.matiz || (r.familia ? FAMILIAS[r.familia].nombre : 'Sin nombre')

/** Qué suele pedir la emoción registrada. */
export const necesita = (r: Pick<Registro, 'familia' | 'matiz'>): string =>
  ramaDe(r.familia, r.matiz)?.nombre === 'Culpa'
    ? 'reconocerlo y reparar lo que se pueda'
    : r.familia
      ? FAMILIAS[r.familia].pide
      : ''

/** Frase corta para decir en voz alta. */
export function frase(r: Registro): string {
  if (!r.familia) return ''
  const hecho = r.hecho.trim().replace(/[.\s]+$/, '')
  const sentido = FAMILIAS[r.familia].nombre.toLowerCase()
  const matiz = r.matiz ? ` (${r.matiz.toLowerCase()})` : ''
  const cuerpo = r.cuerpo.length
    ? ` Noté ${frases('cuerpo', r.cuerpo)}.`
    : ' En el cuerpo no noté nada.'
  return `${hecho}. Sentí ${sentido}${matiz}, ${r.n} de 10.${cuerpo} Quería ${frases('impulso', r.impulso)}, y lo que hice fue ${opcion('luego', r.luego)?.frase}. Lo que suele pedir esta emoción es ${necesita(r)}.`
}

const AGRADABLES: readonly (FamiliaId | null)[] = ['calma', 'alegria']

/** Una línea para cerrar el registro sin poner nota: que no baje no es un fracaso. */
export function cierre(r: Pick<Registro, 'familia' | 'n' | 'n2'>): string {
  if (AGRADABLES.includes(r.familia)) return 'Esto también cuenta. Quédate un momento con ello.'
  if (r.n2 < r.n) return 'La intensidad ha bajado. Fíjate en qué te ha ayudado.'
  if (r.n2 > r.n) return 'Ha subido, y a veces pasa al mirar de cerca. No lo lleves a solas.'
  return 'Sigue igual, y no pasa nada: ponerle nombre no obliga a arreglarlo.'
}

/** El registro apunta a buscar a alguien ahora, no a guardarlo solo aquí. */
export const pideAyudaAhora = (r: Pick<Registro, 'familia' | 'impulso' | 'luego' | 'n2'>): boolean =>
  r.impulso.includes('aliviar') || r.luego === 'rapido' || (r.n2 >= 8 && !AGRADABLES.includes(r.familia))
