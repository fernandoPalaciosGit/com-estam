import { FAMILIAS, type FamiliaId } from '../data/emociones'
import { necesita, ramaDe } from '../domain/emocion'

export interface Definicion {
  titulo: string
  texto: string
  /** Palabras de la hoja de papel que apuntan a lo mismo. */
  otras?: string
  /** Lo que suele pedir esta emoción. */
  pide?: string
}

/** Texto que acompaña a la rueda según lo que esté seleccionado. */
export function definicion(familia: FamiliaId | null, palabra: string | null): Definicion {
  if (!familia) return { titulo: '¿Qué familia se acerca más?', texto: 'Toca un color para abrir sus matices.' }
  const r = ramaDe(familia, palabra)
  const pide = necesita({ familia, matiz: palabra })
  if (r && palabra)
    return {
      titulo: palabra,
      texto: r.definicion + (palabra !== r.nombre ? ` Es un matiz de ${r.nombre.toLowerCase()}.` : ''),
      otras: r.hoja.join(', '),
      pide,
    }
  return { titulo: FAMILIAS[familia].nombre, texto: FAMILIAS[familia].definicion, pide }
}
