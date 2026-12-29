// Las palabras de la hoja de papel, en su mismo orden: en sentido horario y de dentro afuera.
// Parten de la hoja repartida en el grupo, con seis correcciones: tres palabras mal traducidas
// y tres que juzgaban a la persona en vez de nombrar lo que siente (ver `docs/especificacion.md`).

import type { FamiliaId } from './emociones'

export interface SectorHoja {
  nombre: string
  /** Familia de la app que le presta el color. */
  familia: FamiliaId
  ramas: readonly (readonly [rama: string, matiz1: string, matiz2: string])[]
}

/** Grados en los que empieza el primer sector (0 arriba). Cada rama ocupa 10. */
export const INICIO_HOJA = -10

export const HOJA: readonly SectorHoja[] = [
  {
    nombre: 'Tristeza',
    familia: 'tristeza',
    ramas: [
      ['Culpable', 'Arrepentido', 'Avergonzado'],
      ['Abandonado', 'Ignorado', 'Victimizado'],
      ['Desesperado', 'Desvalido', 'Vulnerable'],
      ['Deprimido', 'Melancólico', 'Vacío'],
      ['Solo', 'Desamparado', 'Aislado'],
      ['Aburrido', 'Apático', 'Indiferente'],
    ],
  },
  {
    nombre: 'Felicidad',
    familia: 'alegria',
    ramas: [
      ['Optimista', 'Inspirado', 'Abierto'],
      ['Íntimo', 'Bromista', 'Sensible'],
      ['Pacífico', 'Esperanzado', 'Cariñoso'],
      ['Poderoso', 'Provocativo', 'Valiente'],
      ['Aceptado', 'Satisfecho', 'Respetado'],
      ['Orgulloso', 'Seguro', 'Importante'],
      ['Interesado', 'Curioso', 'Entretenido'],
      ['Alegre', 'Eufórico', 'Liberado'],
    ],
  },
  {
    nombre: 'Sorpresa',
    familia: 'desconcierto',
    ramas: [
      ['Entusiasmado', 'Enérgico', 'Entusiasta'],
      ['Asombrado', 'Impresionado', 'Estupefacto'],
      ['Confundido', 'Perplejo', 'Desilusionado'],
      ['Sorprendido', 'Abatido', 'Conmocionado'],
    ],
  },
  {
    nombre: 'Miedo',
    familia: 'miedo',
    ramas: [
      ['Asustado', 'Aterrado', 'Espantado'],
      ['Ansioso', 'Agobiado', 'Preocupado'],
      ['Inseguro', 'Insuficiente', 'Cohibido'],
      ['Sumiso', 'Intimidado', 'Empequeñecido'],
      ['Rechazado', 'Marginado', 'Alienado'],
      ['Humillado', 'Irrespetado', 'Ridiculizado'],
    ],
  },
  {
    nombre: 'Ira',
    familia: 'enfado',
    ramas: [
      ['Herido', 'Apenado', 'Devastado'],
      ['Amenazado', 'Atacado', 'Celoso'],
      ['Lleno de odio', 'Resentido', 'Ultrajado'],
      ['Enfadado', 'Furioso', 'Rabioso'],
      ['Agresivo', 'Provocador', 'Hostil'],
      ['Frustrado', 'Enfurecido', 'Irritado'],
      ['Distante', 'Introvertido', 'Desconfiado'],
      ['Crítico', 'Escéptico', 'Sarcástico'],
    ],
  },
  {
    nombre: 'Asco',
    familia: 'rechazo',
    ramas: [
      ['Disconforme', 'Moralista', 'Reacio'],
      ['Decepcionado', 'Repugnante', 'Asqueado'],
      ['Horrible', 'Asco', 'Odioso'],
      ['Evitación', 'Aversión', 'Vacilante'],
    ],
  },
]
