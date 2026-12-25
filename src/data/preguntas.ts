import type { FamiliaId } from './emociones'

export type Pesos = Partial<Record<FamiliaId, number>>

export interface Opcion {
  id: string
  /** Texto del botón. */
  texto: string
  /** Fragmento para la frase final y las pistas. Vacío si no aplica. */
  frase: string
  pesos?: Pesos
  /** Rama sugerida (0, 1 o 2) para la familia con más peso. */
  rama?: 0 | 1 | 2
}

/** Si la sensación era agradable, las opciones agradables van primero. */
export const ordenar = (ops: readonly Opcion[], tono: string): readonly Opcion[] => {
  if (tono !== 'bien') return ops
  const grata = (o: Opcion) => +!!(o.pesos?.alegria || o.pesos?.calma)
  return ops.toSorted((a, b) => grata(b) - grata(a))
}

export type PreguntaId = 'cuerpo' | 'tono' | 'energia' | 'impulso' | 'juego' | 'luego'

export const PREGUNTAS: Record<PreguntaId, readonly Opcion[]> = {
  cuerpo: [
    { id: 'cara', texto: 'Calor en la cara', frase: 'calor en la cara', pesos: { verguenza: 2, enfado: 1 } },
    { id: 'pecho', texto: 'Presión en el pecho', frase: 'presión en el pecho', pesos: { miedo: 2, tristeza: 1 } },
    { id: 'estomago', texto: 'Nudo en el estómago', frase: 'un nudo en el estómago', pesos: { miedo: 2, verguenza: 1, rechazo: 1 } },
    { id: 'garganta', texto: 'Nudo en la garganta', frase: 'un nudo en la garganta', pesos: { tristeza: 2, verguenza: 1 } },
    { id: 'mandibula', texto: 'Mandíbula o puños tensos', frase: 'la mandíbula o los puños tensos', pesos: { enfado: 2 } },
    { id: 'piernas', texto: 'Piernas inquietas', frase: 'las piernas inquietas', pesos: { miedo: 1, enfado: 1, alegria: 1 } },
    { id: 'peso', texto: 'Peso, cansancio', frase: 'peso y cansancio', pesos: { tristeza: 2 } },
    { id: 'cabeza', texto: 'Cabeza nublada', frase: 'la cabeza nublada', pesos: { desconcierto: 2, miedo: 1 } },
    { id: 'arcada', texto: 'Ganas de apartarme', frase: 'ganas de apartarme', pesos: { rechazo: 2 } },
    { id: 'suelto', texto: 'Cuerpo suelto', frase: 'el cuerpo suelto', pesos: { calma: 2, alegria: 1 } },
  ],
  tono: [
    { id: 'mal', texto: 'Desagradable', frase: '', pesos: { miedo: 1, verguenza: 1, enfado: 1, tristeza: 1, rechazo: 1, calma: -5, alegria: -5 } },
    { id: 'mezcla', texto: 'Mezcla', frase: '', pesos: { desconcierto: 1 } },
    { id: 'bien', texto: 'Agradable', frase: '', pesos: { alegria: 3, calma: 3, miedo: -3, verguenza: -3, enfado: -3, tristeza: -3, rechazo: -3 } },
  ],
  energia: [
    { id: 'alta', texto: 'Acelerado', frase: '', pesos: { miedo: 1, enfado: 1, alegria: 1 } },
    { id: 'media', texto: 'Normal', frase: '', pesos: {  } },
    { id: 'baja', texto: 'Apagado', frase: '', pesos: { tristeza: 1, calma: 1, verguenza: 0.5 } },
  ],
  impulso: [
    { id: 'esconder', texto: 'Esconderme, que no me miraran', frase: 'esconderme', pesos: { verguenza: 3, miedo: 1 } },
    { id: 'huir', texto: 'Irme de allí', frase: 'irme de allí', pesos: { miedo: 3, rechazo: 1 } },
    { id: 'explicar', texto: 'Explicarme o justificarme', frase: 'explicarme', pesos: { verguenza: 2, miedo: 1.5 } },
    { id: 'atacar', texto: 'Contestar, atacar', frase: 'contestar o atacar', pesos: { enfado: 3 } },
    { id: 'juzgar', texto: 'Juzgar a quien tenía delante', frase: 'juzgar a quien tenía delante', pesos: { rechazo: 2.5, verguenza: 1, enfado: 1 } },
    { id: 'parar', texto: 'No hacer nada, quedarme quieto', frase: 'quedarme quieto', pesos: { tristeza: 2, desconcierto: 2 } },
    { id: 'llorar', texto: 'Llorar o que me abrazaran', frase: 'llorar o que me abrazaran', pesos: { tristeza: 3 } },
    { id: 'reparar', texto: 'Pedir perdón, arreglarlo', frase: 'arreglarlo', pesos: { verguenza: 3 } },
    { id: 'aliviar', texto: 'Aliviarme rápido con lo que fuera', frase: 'aliviarme rápido', pesos: { miedo: 1, tristeza: 1, verguenza: 1 } },
    { id: 'acercar', texto: 'Acercarme, quedarme cerca', frase: 'acercarme', pesos: { calma: 3, alegria: 1 } },
    { id: 'celebrar', texto: 'Seguir, contarlo, celebrar', frase: 'celebrarlo', pesos: { alegria: 3 } },
  ],
  juego: [
    { id: 'visto', texto: 'Me vieron como no quería que me vieran', frase: 'me vieron como no quería', pesos: { verguenza: 4 }, rama: 0 },
    { id: 'reflejo', texto: 'Me reconocí en algo que no me gusta', frase: 'me reconocí en algo que no me gusta', pesos: { verguenza: 3, miedo: 2, rechazo: 2 }, rama: 1 },
    { id: 'altura', texto: 'Podía no estar a la altura', frase: 'podía no estar a la altura', pesos: { miedo: 4, verguenza: 1 }, rama: 1 },
    { id: 'peligro', texto: 'Algo podía salir mal', frase: 'algo podía salir mal', pesos: { miedo: 4 }, rama: 0 },
    { id: 'falta', texto: 'Hice, o no hice, algo que me pesa', frase: 'me pesaba algo mío', pesos: { verguenza: 4 }, rama: 2 },
    { id: 'injusto', texto: 'Me pareció injusto conmigo', frase: 'me pareció injusto', pesos: { enfado: 4 }, rama: 2 },
    { id: 'bloqueo', texto: 'Quería algo y no podía conseguirlo', frase: 'quería algo y no podía', pesos: { enfado: 4, tristeza: 1 }, rama: 1 },
    { id: 'perdida', texto: 'Perdí algo, o me faltaba', frase: 'me faltaba algo', pesos: { tristeza: 4 }, rama: 2 },
    { id: 'solo', texto: 'Estaba solo con ello', frase: 'estaba solo con ello', pesos: { tristeza: 4, miedo: 1 }, rama: 1 },
    { id: 'inaceptable', texto: 'Vi algo que me parece inaceptable', frase: 'vi algo inaceptable', pesos: { rechazo: 4, enfado: 1.5 }, rama: 1 },
    { id: 'nose', texto: 'No entendía qué estaba pasando', frase: 'no entendía qué pasaba', pesos: { desconcierto: 4 }, rama: 0 },
    { id: 'logro', texto: 'Algo me salió bien', frase: 'algo me salió bien', pesos: { alegria: 4 }, rama: 2 },
    { id: 'salvo', texto: 'Me sentí a salvo o acompañado', frase: 'me sentí acompañado', pesos: { calma: 4 }, rama: 2 },
  ],
  luego: [
    { id: 'dije', texto: 'Lo dije o pedí ayuda', frase: 'decirlo o pedir ayuda' },
    { id: 'estuve', texto: 'Me quedé con la sensación hasta que bajó', frase: 'quedarme con la sensación' },
    { id: 'explique', texto: 'Lo expliqué o lo analicé', frase: 'explicarlo o analizarlo' },
    { id: 'calle', texto: 'Me callé', frase: 'callarme' },
    { id: 'vueltas', texto: 'Le di vueltas una y otra vez', frase: 'darle vueltas' },
    { id: 'aisle', texto: 'Me aislé', frase: 'aislarme' },
    { id: 'refugio', texto: 'Me metí en el trabajo, un libro o a correr', frase: 'meterme en el trabajo, un libro o a correr' },
    { id: 'rapido', texto: 'Busqué un alivio rápido', frase: 'buscar un alivio rápido' },
    { id: 'discuti', texto: 'Discutí', frase: 'discutir' },
    { id: 'aun', texto: 'Aún no he hecho nada', frase: 'nada todavía' },
  ],
}
