/**
 * En una web abierta desde la pantalla de inicio del iPhone, una descarga deja una vista previa sin
 * botón de volver (WebKit 236943 y 290847). Ahí los archivos se guardan desde el menú del sistema.
 */
export const desdeInicio = () => (navigator as { standalone?: boolean }).standalone === true

export const sePuedeCompartir = (archivo: File) => !!navigator.canShare?.({ files: [archivo] })

/** Abre el menú del sistema. Devuelve false si se cierra sin elegir nada. */
export async function compartir(archivo: File): Promise<boolean> {
  try {
    await navigator.share({ files: [archivo] })
    return true
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return false
    throw e
  }
}
