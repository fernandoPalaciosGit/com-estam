import type { ReactNode } from 'react'

/** Título de la pantalla, con la flecha de volver arriba a la izquierda y una acción opcional a la derecha. */
export function Cabecera({ titulo, onVolver, children }: { titulo: string; onVolver?: () => void; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 bg-berenjena text-white">
      <div className="mx-auto flex min-h-16 max-w-[620px] items-center gap-2 px-4.5 py-2">
        {onVolver && (
          <button type="button" aria-label="Volver" onClick={onVolver} className="-ml-2 grid size-12 flex-none place-items-center rounded-full bg-white/12">
            <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
        )}
        <h1 className="mr-auto text-2xl">{titulo}</h1>
        {children}
      </div>
    </header>
  )
}
