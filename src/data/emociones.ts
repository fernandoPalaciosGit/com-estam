// Vocabulario de la rueda, contrastado con la hoja de papel (`hoja.ts`).
// Editar aquí, nunca en los componentes.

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
  /** Cómo llama a esto la hoja de papel (ver `hoja.ts`). */
  hoja: readonly string[]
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
      { nombre: 'Serenidad', definicion: 'El cuerpo baja la guardia.', matices: ['Alivio', 'Descanso'], hoja: ['pacífico', 'liberado', 'satisfecho'] },
      { nombre: 'Aceptación', definicion: 'Dejo de pelear con lo que hay.', matices: ['Seguridad', 'Esperanza'], hoja: ['aceptado', 'seguro', 'esperanzado'] },
      { nombre: 'Vínculo', definicion: 'Me siento cerca de alguien.', matices: ['Ternura', 'Cercanía'], hoja: ['íntimo', 'cariñoso', 'sensible'] },
    ],
  },
  alegria: {
    nombre: 'Alegría',
    color: '#ffd23f',
    definicion: 'Algo bueno pasa y quiero que siga.',
    pide: 'compartirla con alguien',
    ramas: [
      { nombre: 'Ilusión', definicion: 'Me atrae lo que viene.', matices: ['Entusiasmo', 'Curiosidad'], hoja: ['optimista', 'inspirado', 'interesado', 'curioso'] },
      { nombre: 'Disfrute', definicion: 'Lo paso bien en el presente.', matices: ['Diversión', 'Gratitud'], hoja: ['alegre', 'eufórico', 'entretenido', 'bromista'] },
      { nombre: 'Orgullo', definicion: 'Reconozco algo mío que vale.', matices: ['Logro', 'Confianza'], hoja: ['orgulloso', 'valiente', 'respetado', 'importante'] },
    ],
  },
  desconcierto: {
    nombre: 'Desconcierto',
    color: '#ffa45f',
    definicion: 'Lo que pasa no encaja con lo que esperaba.',
    pide: 'tiempo y una pregunta, antes que una explicación',
    ramas: [
      { nombre: 'Confusión', definicion: 'Pierdo el hilo o no sé dónde estoy.', matices: ['Extrañeza', 'Bloqueo'], hoja: ['confundido', 'perplejo'] },
      { nombre: 'Ambivalencia', definicion: 'Siento dos cosas opuestas a la vez.', matices: ['Indecisión', 'Contradicción'], hoja: ['vacilante', 'reacio'] },
      { nombre: 'Sorpresa', definicion: 'Algo llega sin avisar.', matices: ['Asombro', 'Sobresalto'], hoja: ['sorprendido', 'asombrado', 'estupefacto', 'conmocionado'] },
    ],
  },
  miedo: {
    nombre: 'Miedo',
    color: '#8b93a5',
    definicion: 'Algo que me importa puede salir dañado.',
    pide: 'decir en voz alta qué temo que pase',
    ramas: [
      { nombre: 'Inquietud', definicion: 'Anticipo algo que aún no ha ocurrido.', matices: ['Preocupación', 'Nervios'], hoja: ['ansioso', 'preocupado'] },
      { nombre: 'Inseguridad', definicion: 'Dudo de si estoy a la altura.', matices: ['Duda', 'Inferioridad'], hoja: ['inseguro', 'insuficiente', 'inferior', 'inútil'] },
      { nombre: 'Peligro', definicion: 'Percibo una amenaza cercana.', matices: ['Alarma', 'Pánico'], hoja: ['asustado', 'amenazado', 'aterrado'] },
    ],
  },
  enfado: {
    nombre: 'Enfado',
    color: '#ff7a68',
    definicion: 'Algo cruza un límite o me bloquea el paso.',
    pide: 'poner un límite o pedir algo concreto',
    ramas: [
      { nombre: 'Irritación', definicion: 'Algo me roza y me sobra.', matices: ['Impaciencia', 'Fastidio'], hoja: ['irritado', 'crítico', 'sarcástico'] },
      { nombre: 'Frustración', definicion: 'Quiero llegar y no puedo.', matices: ['Impotencia', 'Decepción'], hoja: ['frustrado', 'decepcionado', 'enfurecido'] },
      { nombre: 'Agravio', definicion: 'Siento que me han tratado mal.', matices: ['Rencor', 'Rabia'], hoja: ['herido', 'resentido', 'furioso', 'hostil'] },
    ],
  },
  rechazo: {
    nombre: 'Rechazo',
    color: '#b5ad4e',
    definicion: 'Quiero distancia de algo o de alguien.',
    pide: 'distancia de la conducta, sin despreciar a la persona',
    ramas: [
      { nombre: 'Aversión', definicion: 'El cuerpo se aparta solo.', matices: ['Asco', 'Repulsión'], hoja: ['repugnante', 'odioso'] },
      { nombre: 'Desagrado', definicion: 'Juzgo que eso no está bien.', matices: ['Desdén', 'Desconfianza'], hoja: ['disconforme', 'distante', 'desconfiado', 'escéptico'] },
      { nombre: 'Agobio', definicion: 'Es demasiado y necesito aire.', matices: ['Hartazgo', 'Saturación'], hoja: ['agobiado'] },
    ],
  },
  verguenza: {
    nombre: 'Vergüenza',
    color: '#ff9fc6',
    definicion: 'Temo lo que se ve, o lo que veo, de mí.',
    pide: 'contárselo a alguien de confianza en vez de esconderlo',
    ramas: [
      { nombre: 'Exposición', definicion: 'Me han visto como no quería.', matices: ['Apuro', 'Ridículo'], hoja: ['ridiculizado', 'vulnerable'] },
      { nombre: 'Indignidad', definicion: 'Siento que el fallo soy yo.', matices: ['Humillación', 'Autodesprecio'], hoja: ['humillado', 'rechazado', 'insignificante'] },
      { nombre: 'Culpa', definicion: 'Hice, o no hice, algo que me pesa.', matices: ['Pesar', 'Mala conciencia'], hoja: ['culpable', 'arrepentido', 'avergonzado'] },
    ],
  },
  tristeza: {
    nombre: 'Tristeza',
    color: '#7fbcf5',
    definicion: 'Falta algo o alguien que me importa.',
    pide: 'compañía y consuelo, sin prisa por arreglarlo',
    ramas: [
      { nombre: 'Desánimo', definicion: 'No encuentro fuerzas ni motivo.', matices: ['Vacío', 'Apatía'], hoja: ['deprimido', 'apático', 'abatido', 'desesperado'] },
      { nombre: 'Soledad', definicion: 'Me falta alguien con quien estar.', matices: ['Aislamiento', 'Abandono'], hoja: ['solo', 'ignorado', 'abandonado', 'aislado'] },
      { nombre: 'Pérdida', definicion: 'Algo se ha ido o se ha roto.', matices: ['Pena', 'Nostalgia'], hoja: ['apenado', 'melancólico', 'devastado', 'desilusionado'] },
    ],
  },
}
