// Vocabulario de la rueda. Pendiente de contrastar con la ruleta en papel:
// editar aquí, nunca en los componentes.

export const FAMILIAS_IDS = [
  'calma',
  'alegria',
  'desconcierto',
  'miedo',
  'enfado',
  'rechazo',
  'verguenza',
  'tristeza',
] as const

export type FamiliaId = (typeof FAMILIAS_IDS)[number]

export interface Rama {
  nombre: string
  definicion: string
  matices: readonly [string, string]
}

export interface Familia {
  nombre: string
  color: string
  definicion: string
  /** Qué suele pedir esta emoción. */
  pide: string
  ramas: readonly [Rama, Rama, Rama]
}

export const FAMILIAS: Record<FamiliaId, Familia> = {
  calma: {
    nombre: 'Calma',
    color: '#8fd8c6',
    definicion: 'No hay nada que resolver ahora mismo.',
    pide: 'quedarme un momento en ella',
    ramas: [
      { nombre: 'Serenidad', definicion: 'El cuerpo baja la guardia.', matices: ['Alivio', 'Descanso'] },
      { nombre: 'Aceptación', definicion: 'Dejo de pelear con lo que hay.', matices: ['Seguridad', 'Esperanza'] },
      { nombre: 'Vínculo', definicion: 'Me siento cerca de alguien.', matices: ['Ternura', 'Cercanía'] },
    ],
  },
  alegria: {
    nombre: 'Alegría',
    color: '#ffd23f',
    definicion: 'Algo bueno pasa y quiero que siga.',
    pide: 'compartirla con alguien',
    ramas: [
      { nombre: 'Ilusión', definicion: 'Me atrae lo que viene.', matices: ['Entusiasmo', 'Curiosidad'] },
      { nombre: 'Disfrute', definicion: 'Lo paso bien en el presente.', matices: ['Diversión', 'Gratitud'] },
      { nombre: 'Orgullo', definicion: 'Reconozco algo mío que vale.', matices: ['Logro', 'Confianza'] },
    ],
  },
  desconcierto: {
    nombre: 'Desconcierto',
    color: '#ffa45f',
    definicion: 'Lo que pasa no encaja con lo que esperaba.',
    pide: 'tiempo y una pregunta, antes que una explicación',
    ramas: [
      { nombre: 'Confusión', definicion: 'Pierdo el hilo o no sé dónde estoy.', matices: ['Extrañeza', 'Bloqueo'] },
      { nombre: 'Ambivalencia', definicion: 'Siento dos cosas opuestas a la vez.', matices: ['Indecisión', 'Contradicción'] },
      { nombre: 'Sorpresa', definicion: 'Algo llega sin avisar.', matices: ['Asombro', 'Sobresalto'] },
    ],
  },
  miedo: {
    nombre: 'Miedo',
    color: '#b9a3f7',
    definicion: 'Algo que me importa puede salir dañado.',
    pide: 'decir en voz alta qué temo que pase',
    ramas: [
      { nombre: 'Inquietud', definicion: 'Anticipo algo que aún no ha ocurrido.', matices: ['Preocupación', 'Nervios'] },
      { nombre: 'Inseguridad', definicion: 'Dudo de si estoy a la altura.', matices: ['Duda', 'Inferioridad'] },
      { nombre: 'Peligro', definicion: 'Percibo una amenaza cercana.', matices: ['Alarma', 'Pánico'] },
    ],
  },
  enfado: {
    nombre: 'Enfado',
    color: '#ff7a68',
    definicion: 'Algo cruza un límite o me bloquea el paso.',
    pide: 'poner un límite o pedir algo concreto',
    ramas: [
      { nombre: 'Irritación', definicion: 'Algo me roza y me sobra.', matices: ['Impaciencia', 'Fastidio'] },
      { nombre: 'Frustración', definicion: 'Quiero llegar y no puedo.', matices: ['Impotencia', 'Decepción'] },
      { nombre: 'Agravio', definicion: 'Siento que me han tratado mal.', matices: ['Rencor', 'Rabia'] },
    ],
  },
  rechazo: {
    nombre: 'Rechazo',
    color: '#acd354',
    definicion: 'Quiero distancia de algo o de alguien.',
    pide: 'distancia de la conducta, sin despreciar a la persona',
    ramas: [
      { nombre: 'Aversión', definicion: 'El cuerpo se aparta solo.', matices: ['Asco', 'Repulsión'] },
      { nombre: 'Desagrado', definicion: 'Juzgo que eso no está bien.', matices: ['Desdén', 'Desconfianza'] },
      { nombre: 'Agobio', definicion: 'Es demasiado y necesito aire.', matices: ['Hartazgo', 'Saturación'] },
    ],
  },
  verguenza: {
    nombre: 'Vergüenza',
    color: '#ff9fc6',
    definicion: 'Temo lo que se ve, o lo que veo, de mí.',
    pide: 'contárselo a alguien de confianza en vez de esconderlo',
    ramas: [
      { nombre: 'Exposición', definicion: 'Me han visto como no quería.', matices: ['Apuro', 'Ridículo'] },
      { nombre: 'Indignidad', definicion: 'Siento que el fallo soy yo.', matices: ['Humillación', 'Autodesprecio'] },
      { nombre: 'Culpa', definicion: 'Hice, o no hice, algo que me pesa.', matices: ['Pesar', 'Mala conciencia'] },
    ],
  },
  tristeza: {
    nombre: 'Tristeza',
    color: '#7fbcf5',
    definicion: 'Falta algo o alguien que me importa.',
    pide: 'compañía y consuelo, sin prisa por arreglarlo',
    ramas: [
      { nombre: 'Desánimo', definicion: 'No encuentro fuerzas ni motivo.', matices: ['Vacío', 'Apatía'] },
      { nombre: 'Soledad', definicion: 'Me falta alguien con quien estar.', matices: ['Aislamiento', 'Abandono'] },
      { nombre: 'Pérdida', definicion: 'Algo se ha ido o se ha roto.', matices: ['Pena', 'Nostalgia'] },
    ],
  },
}
