import { desdeInicio, sePuedeCompartir } from '../ui/compartir'

export const HOJA = '/rueda-de-las-emociones.pdf'

const fichero = (contenido: BlobPart) => new File([contenido], HOJA.slice(1), { type: 'application/pdf' })

/** Qué se puede hacer con la hoja en este dispositivo. Siempre hay al menos una opción. */
export function opcionesHoja() {
  const compartir = sePuedeCompartir(fichero(''))
  return { compartir, descargar: !compartir || !desdeInicio() }
}

export async function pedirHoja(): Promise<File> {
  const r = await fetch(HOJA)
  if (!r.ok) throw new Error(`La hoja ha respondido ${r.status}`)
  return fichero(await r.blob())
}
