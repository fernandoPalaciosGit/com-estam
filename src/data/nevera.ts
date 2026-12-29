// La hoja de la nevera: pocas palabras, para elegir de paso con un imán.
// Agrupa a su manera (seis cajas, no las ocho familias de la app) para que se lea de lejos.

import type { FamiliaId } from './emociones'

export interface CajaNevera {
  nombre: string
  /** Gesto del personaje que la encabeza (`scripts/nevera/persona.mjs`). */
  gesto: 'alegria' | 'calma' | 'tristeza' | 'miedo' | 'enfado' | 'duda'
  /** Familia de la app que le presta el color. Sin ella, va en neutro. */
  familia?: FamiliaId
  /** Completa «Me iría bien…». */
  bien: string
  /** Cada uno tiene su carita en `scripts/nevera/caritas.mjs`. */
  sentimientos: readonly [string, string, string]
}

export const NEVERA: readonly CajaNevera[] = [
  { nombre: 'Alegría', gesto: 'alegria', familia: 'alegria', bien: 'compartirla', sentimientos: ['ilusión', 'orgullo', 'gratitud'] },
  { nombre: 'Calma', gesto: 'calma', familia: 'calma', bien: 'disfrutarla', sentimientos: ['alivio', 'confianza', 'ternura'] },
  { nombre: 'Tristeza', gesto: 'tristeza', familia: 'tristeza', bien: 'compañía', sentimientos: ['pena', 'soledad', 'decepción'] },
  { nombre: 'Miedo', gesto: 'miedo', familia: 'miedo', bien: 'sentir apoyo', sentimientos: ['preocupación', 'agobio', 'vergüenza'] },
  { nombre: 'Enfado', gesto: 'enfado', familia: 'enfado', bien: 'hablarlo', sentimientos: ['frustración', 'rabia', 'celos'] },
  { nombre: 'No lo sé', gesto: 'duda', bien: 'descansar', sentimientos: ['mezcla', 'vacío', 'cansancio'] },
]
