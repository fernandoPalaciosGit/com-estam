import { useEffect } from 'react'

export interface AvisoDatos {
  texto: string
  accion?: { etiqueta: string; hacer: () => void }
}

/** Mensaje temporal en la parte inferior, con una acción opcional (p. ej. deshacer). */
export function Aviso({ aviso, sobrePie, onCerrar }: { aviso: AvisoDatos | null; /** Hay un pie fijo: el mensaje va encima, sin taparlo. */ sobrePie?: boolean; onCerrar: () => void }) {
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(onCerrar, aviso.accion ? 7000 : 2600)
    return () => clearTimeout(t)
  }, [aviso, onCerrar])

  return (
    <div role="status" className={`pointer-events-none fixed inset-x-4 z-10 mx-auto max-w-[430px] ${sobrePie ? 'bottom-22' : 'bottom-4'}`}>
      {aviso && (
        <div className="pointer-events-auto flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-[#6d4b75] bg-tinta py-2 pr-2 pl-4.5 text-white">
          <span>{aviso.texto}</span>
          {aviso.accion && (
            <button
              className="min-h-11 px-3 font-semibold text-amarillo"
              onClick={() => {
                aviso.accion!.hacer()
                onCerrar()
              }}
            >
              {aviso.accion.etiqueta}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
