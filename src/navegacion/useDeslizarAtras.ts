import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'

const RECORRIDO = 90
/** El borde es del gesto de volver del propio móvil: si actuaran los dos, se retrocedería dos veces. */
const BORDE = 28
const HOLGURA = 10

/** Deslizar hacia la derecha para volver, como en la Rueda de la vida. En vertical sigue haciendo scroll. */
export function useDeslizarAtras(onVolver: (() => void) | undefined) {
  const gesto = useRef<{ id: number; x: number; y: number; t: number; activo: boolean } | null>(null)
  const [dx, setDx] = useState(0)

  const dejar = () => {
    gesto.current = null
    setDx(0)
  }
  const soltar = (e: PointerEvent) => {
    const g = gesto.current
    if (!g || g.id !== e.pointerId) return
    dejar()
    if (!g.activo || e.type === 'pointercancel') return
    const total = e.clientX - g.x
    const rapido = total > 40 && total / (e.timeStamp - g.t) > 0.5
    if (total > RECORRIDO || rapido) onVolver?.()
  }

  return {
    style: (dx ? { transform: `translateX(${dx}px)` } : undefined) as CSSProperties | undefined,
    onPointerDown(e: PointerEvent) {
      // Con dos dedos es un pellizco.
      if (!e.isPrimary) return dejar()
      if (!onVolver || e.pointerType === 'mouse' || e.clientX < BORDE) return
      if ((e.target as Element).closest('textarea, input')) return
      gesto.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, activo: false }
    },
    onPointerMove(e: PointerEvent) {
      const g = gesto.current
      if (!g || g.id !== e.pointerId) return
      const x = e.clientX - g.x
      const y = Math.abs(e.clientY - g.y)
      if (!g.activo) {
        if (Math.max(Math.abs(x), y) < HOLGURA) return
        if (x < y) return dejar()
        g.activo = true
        e.currentTarget.setPointerCapture?.(e.pointerId)
      }
      setDx(Math.max(0, x))
    },
    onPointerUp: soltar,
    onPointerCancel: soltar,
  }
}
