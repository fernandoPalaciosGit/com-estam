import type { FamiliaId } from '../data/emociones'

/** Un momento registrado en el diario privado. */
export interface Registro {
  id: string
  /** Hecho en una frase, sin explicaciones. */
  hecho: string
  cuerpo: string[]
  tono: string
  energia: string
  /** Intensidad de 0 a 10 en el momento. */
  n: number
  impulso: string[]
  juego: string[]
  familia: FamiliaId | null
  /** Rama o matiz elegido en la rueda. */
  matiz: string | null
  luego: string
  /** Intensidad que queda después. */
  n2: number
  /** Milisegundos desde epoch. */
  ts: number
}

/** Lo que hace falta para proponer emociones: las pistas del registro. */
export type Pistas = Pick<Registro, 'cuerpo' | 'tono' | 'energia' | 'impulso' | 'juego'>
