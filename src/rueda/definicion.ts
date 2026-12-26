import { DESCRIPCIONES } from '../data/descripciones'
import { FAMILIAS, type FamiliaId } from '../data/emociones'
import { necesita, ramaDe } from '../domain/emocion'

export interface Definicion {
  titulo: string
  texto: string
  /** Dónde se suele notar la emoción general. */
  cuerpo?: string
  /** Los dos matices de una rama y cuándo elegir cada uno. */
  elegir?: { matiz: string; clave: string }[]
  /** Cómo suena por dentro un matiz. */
  suena?: string
  /** Con qué se confunde un matiz. */
  distinto?: string
  ayuda?: string
  /** Palabras de la hoja de papel que apuntan a lo mismo. */
  otras?: string
  /** Lo que suele pedir esta emoción. */
  pide?: string
}

/** Texto que acompaña a la rueda, más concreto cuanto más afuera se toca: familia, rama y matiz. */
export function definicion(familia: FamiliaId | null, palabra: string | null): Definicion {
  if (!familia) return { titulo: '¿Qué familia se acerca más?', texto: 'Toca un color para saber qué es y abrir sus matices.' }
  const f = FAMILIAS[familia]
  const d = DESCRIPCIONES[familia]
  const pide = necesita({ familia, matiz: palabra })
  const r = ramaDe(familia, palabra)
  if (!r || !palabra) return { titulo: f.nombre, texto: d.texto, cuerpo: d.cuerpo, pide }
  const otras = r.hoja.join(', ')
  if (palabra === r.nombre)
    return {
      titulo: palabra,
      texto: d.ramas[palabra],
      elegir: r.matices.map((matiz) => ({ matiz, clave: d.matices[matiz].clave })),
      otras,
      pide,
    }
  const { texto, suena, distinto, ayuda } = d.matices[palabra]
  return { titulo: palabra, texto, suena, distinto, ayuda, otras, pide }
}
