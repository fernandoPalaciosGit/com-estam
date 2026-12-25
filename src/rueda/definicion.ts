import { FAMILIAS, type FamiliaId } from '../data/emociones'
import { ramaDe } from '../domain/emocion'

export interface Definicion {
  titulo: string
  texto: string
}

/** Texto que acompaña a la rueda según lo que esté seleccionado. */
export function definicion(familia: FamiliaId | null, palabra: string | null): Definicion {
  if (!familia) return { titulo: '¿Qué familia se acerca más?', texto: 'Toca un color para abrir sus matices.' }
  const r = ramaDe(familia, palabra)
  if (r && palabra)
    return {
      titulo: palabra,
      texto: r.definicion + (palabra !== r.nombre ? ` Es un matiz de ${r.nombre.toLowerCase()}.` : ''),
    }
  return { titulo: FAMILIAS[familia].nombre, texto: FAMILIAS[familia].definicion }
}
