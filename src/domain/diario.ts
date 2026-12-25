import { FAMILIAS, FAMILIAS_IDS, type FamiliaId } from '../data/emociones'
import { frase, frases, opcion } from './emocion'
import { PREGUNTAS } from '../data/preguntas'
import type { Registro } from './registro'

/** Mínimo de registros para enseñar patrones. */
export const MINIMO_PATRONES = 3

export interface Recuento {
  familia: FamiliaId
  veces: number
}

/** Cuántas veces aparece cada familia, de más a menos. */
export const recuento = (log: readonly Registro[]): Recuento[] =>
  FAMILIAS_IDS.map((familia) => ({ familia, veces: log.filter((e) => e.familia === familia).length }))
    .filter((r) => r.veces > 0)
    .sort((a, b) => b.veces - a.veces)

export interface EfectoAccion {
  accion: string
  texto: string
  veces: number
  /** Cambio medio de intensidad (negativo = baja). */
  cambioMedio: number
}

/** Qué se hace después y cómo cambia la intensidad. Las 4 más frecuentes. */
export const efectos = (log: readonly Registro[]): EfectoAccion[] =>
  PREGUNTAS.luego
    .filter((o) => o.id !== 'aun')
    .map((o) => {
      const l = log.filter((e) => e.luego === o.id)
      return {
        accion: o.id,
        texto: o.texto,
        veces: l.length,
        cambioMedio: l.reduce((s, e) => s + (e.n2 - e.n), 0) / (l.length || 1),
      }
    })
    .filter((x) => x.veces > 0)
    .sort((a, b) => b.veces - a.veces)
    .slice(0, 4)

export const describirCambio = (v: number): string =>
  Math.abs(v) < 0.05
    ? 'no cambia'
    : `${v < 0 ? 'baja' : 'sube'} ${Math.abs(v).toLocaleString('es-ES', { maximumFractionDigits: 1 })}`

export const fechaCorta = (ts: number) =>
  new Date(ts).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const SEMANA = 7 * 24 * 60 * 60 * 1000

/** Registros de los últimos 7 días respecto a `ahora`. */
export const ultimaSemana = (log: readonly Registro[], ahora: number) => log.filter((r) => r.ts > ahora - SEMANA)

/** Diario completo en Markdown legible, del más antiguo al más reciente. */
export function exportarTexto(log: readonly Registro[], generado: number): string {
  const momentos = [...log]
    .sort((a, b) => a.ts - b.ts)
    .map((r) => {
      const familia = r.familia ? FAMILIAS[r.familia].nombre : 'Sin nombre'
      const lineas = [
        `## ${fechaCorta(r.ts)} · ${familia}${r.matiz ? ` (${r.matiz.toLowerCase()})` : ''}`,
        '',
        `- **Pasó:** ${r.hecho.trim()}`,
        `- **El cuerpo avisó:** ${frases('cuerpo', r.cuerpo) || 'no noté nada'}`,
        `- **Estaba en juego:** ${frases('juego', r.juego)}`,
        `- **Intensidad:** ${r.n} de 10, después ${r.n2}`,
        `- **El impulso era:** ${frases('impulso', r.impulso)}`,
        `- **Lo que hice:** ${opcion('luego', r.luego)?.frase ?? ''}`,
        '',
        `> ${frase(r)}`,
      ]
      return lineas.join('\n')
    })
  return [`# Què tens? · mi diario`, '', `Exportado el ${fechaCorta(generado)}. ${log.length} momentos.`, '', ...momentos.flatMap((m) => [m, ''])].join('\n')
}
