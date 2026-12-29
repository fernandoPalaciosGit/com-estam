import { desdeInicio, sePuedeCompartir } from '../ui/compartir'

/** Las hojas que se ofrecen, en orden. Para añadir otra: su PDF en `public/`, una línea aquí y su `Miniatura`. */
export const FORMATOS = [
  {
    id: 'rueda',
    nombre: 'La rueda completa',
    uso: 'Más de cien palabras y sitio para escribir. Para pararte un rato o llevarla al grupo.',
    archivo: 'rueda-de-las-emociones.pdf',
  },
  {
    id: 'nevera',
    nombre: 'Para la nevera',
    uso: 'Dieciocho caritas para elegir con un imán, de paso y en familia.',
    archivo: 'emociones-para-la-nevera.pdf',
  },
] as const

export type Formato = (typeof FORMATOS)[number]
export type FormatoId = Formato['id']

export const direccion = (f: Formato) => `/${f.archivo}`

const fichero = (contenido: BlobPart, nombre: string) => new File([contenido], nombre, { type: 'application/pdf' })

/** Qué se puede hacer con una hoja en este dispositivo. Siempre hay al menos una opción. */
export function opcionesHoja() {
  const compartir = sePuedeCompartir(fichero('', FORMATOS[0].archivo))
  return { compartir, descargar: !compartir || !desdeInicio() }
}

export async function pedirHoja(f: Formato): Promise<File> {
  const r = await fetch(direccion(f))
  if (!r.ok) throw new Error(`La hoja ha respondido ${r.status}`)
  return fichero(await r.blob(), f.archivo)
}
