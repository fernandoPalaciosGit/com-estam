export const HOJA = '/rueda-de-las-emociones.pdf'

const fichero = (contenido: BlobPart) => new File([contenido], HOJA.slice(1), { type: 'application/pdf' })

/** Qué se puede hacer con la hoja en este dispositivo. Siempre hay al menos una opción. */
export function opcionesHoja() {
  const compartir = !!navigator.canShare?.({ files: [fichero('')] })
  // En una web abierta desde la pantalla de inicio del iPhone, una descarga deja una vista previa sin
  // botón de volver (WebKit 236943 y 290847). Ahí se guarda desde el menú del sistema.
  const desdeInicio = (navigator as { standalone?: boolean }).standalone === true
  return { compartir, descargar: !compartir || !desdeInicio }
}

export async function pedirHoja(): Promise<File> {
  const r = await fetch(HOJA)
  if (!r.ok) throw new Error(`La hoja ha respondido ${r.status}`)
  return fichero(await r.blob())
}

/** Abre el menú del sistema. Devuelve false si se cierra sin elegir nada. */
export async function compartir(hoja: File): Promise<boolean> {
  try {
    await navigator.share({ files: [hoja] })
    return true
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return false
    throw e
  }
}
