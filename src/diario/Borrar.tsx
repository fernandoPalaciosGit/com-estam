import { Dialogo } from '../ui/Dialogo'
import { Icono } from '../ui/Icono'
import { botonDestructivo, botonSecundario } from '../ui/estilos'

/** Mismo enlace y mismo sitio, abajo a la izquierda, que en la Rueda de la vida. */
export const EnlaceBorrar = ({ onClick }: { onClick: () => void }) => (
  <button type="button" onClick={onClick} className="flex min-h-12 items-center gap-2 self-start text-menor font-semibold text-peligro">
    <Icono trazo="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
    Borrar mis datos
  </button>
)

export const Borrar = ({ momentos, onBorrar, onCerrar }: { momentos: number; onBorrar: () => void; onCerrar: () => void }) => (
  <Dialogo titulo="¿Borrar todo tu diario?" onCerrar={onCerrar}>
    <p>
      Se {momentos === 1 ? 'borrará de este dispositivo tu momento guardado' : `borrarán de este dispositivo tus ${momentos} momentos`} y lo que
      tengas a medias. No se puede deshacer: si quieres conservarlo, expórtalo antes.
    </p>
    <div className="grid grid-cols-2 gap-2.5">
      <button type="button" autoFocus className={botonSecundario} onClick={onCerrar}>
        Cancelar
      </button>
      <button type="button" className={botonDestructivo} onClick={onBorrar}>
        Sí, borrar
      </button>
    </div>
  </Dialogo>
)
