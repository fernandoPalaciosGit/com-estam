import { describe, expect, it } from 'vitest'
import type { FamiliaId } from '../data/emociones'
import casos from './__fixtures__/prototipo.json'
import {
  cierre,
  esNarrativa,
  frase,
  necesita,
  nombreEmocion,
  pideAyudaAhora,
  proponer,
  ramaDe,
  sugerirRama,
} from './emocion'
import type { Registro } from './registro'

const base: Registro = {
  id: 'x',
  hecho: 'Me preguntaron en grupo y perdí el hilo',
  cuerpo: ['cara'],
  tono: 'mal',
  energia: 'alta',
  n: 7,
  impulso: ['explicar'],
  juego: ['visto'],
  familia: 'verguenza',
  matiz: 'Exposición',
  luego: 'explique',
  n2: 5,
  ts: 0,
}

describe('igual que el prototipo (60 casos generados)', () => {
  it.each(casos.map((c, i) => [i, c] as const))('caso %i', (_, c) => {
    expect(proponer(c.pistas)).toEqual(c.rank)
    const top = c.rank[0]?.familia as FamiliaId | undefined
    expect(top ? sugerirRama(c.pistas.juego, top) : null).toBe(c.sugerida)
    if (c.registro) {
      const r: Registro = {
        ...base,
        ...c.pistas,
        ...c.registro,
        familia: c.registro.familia as FamiliaId,
      }
      expect(frase(r)).toBe(c.frase)
      // Diferencia a propósito: el prototipo también alarmaba por una calma o una alegría intensas.
      const soloPorIntensaYGrata =
        ['calma', 'alegria'].includes(c.registro.familia) && !r.impulso.includes('aliviar') && r.luego !== 'rapido'
      expect(pideAyudaAhora(r)).toBe(soloPorIntensaYGrata ? false : c.urgente)
    }
  })
})

describe('proponer', () => {
  it('sin pistas no propone nada', () => {
    expect(proponer({ cuerpo: [], tono: '', energia: '', impulso: [], juego: [] })).toEqual([])
  })

  it('no propone más de 3 familias', () => {
    const r = proponer({
      cuerpo: ['estomago', 'pecho'],
      tono: 'mal',
      energia: 'alta',
      impulso: ['juzgar', 'aliviar'],
      juego: ['reflejo', 'injusto'],
    })
    expect(r.length).toBeLessThanOrEqual(3)
  })

  it('un tono agradable descarta las familias desagradables', () => {
    const r = proponer({ cuerpo: ['suelto'], tono: 'bien', energia: 'media', impulso: ['celebrar'], juego: ['logro'] })
    expect(r.map((c) => c.familia)).toEqual(['alegria', 'calma'])
  })
})

describe('esNarrativa', () => {
  it.each(['Lo dije porque estaba cansado', 'Creo que me miraron mal', 'Quizás exageré', 'a'.repeat(161)])(
    'detecta explicación: %s',
    (t) => expect(esNarrativa(t)).toBe(true),
  )
  it.each(['Me preguntaron en grupo y perdí el hilo', 'Porquería de día'])('acepta hechos: %s', (t) =>
    expect(esNarrativa(t)).toBe(false),
  )
})

describe('rueda y frase', () => {
  it('encuentra la rama de un matiz', () => {
    expect(ramaDe('verguenza', 'Pesar')?.nombre).toBe('Culpa')
    expect(ramaDe(null, 'Pesar')).toBeUndefined()
  })

  it('la culpa pide reparar, no esconderse', () => {
    expect(necesita({ familia: 'verguenza', matiz: 'Mala conciencia' })).toBe('reconocerlo y reparar lo que se pueda')
    expect(necesita({ familia: 'verguenza', matiz: 'Apuro' })).toMatch(/^contárselo/)
  })

  it('nombra por el matiz y, si no hay, por la familia', () => {
    expect(nombreEmocion(base)).toBe('Exposición')
    expect(nombreEmocion({ familia: 'miedo', matiz: null })).toBe('Miedo')
  })

  it('compone la frase completa', () => {
    expect(frase(base)).toBe(
      'Me preguntaron en grupo y perdí el hilo. Sentí vergüenza (exposición), 7 de 10. Noté calor en la cara. Quería explicarme, y lo que hice fue explicarlo o analizarlo. Lo que suele pedir esta emoción es contárselo a alguien de confianza en vez de esconderlo.',
    )
  })

  it('dice cuando el cuerpo no avisó', () => {
    expect(frase({ ...base, cuerpo: [] })).toContain('En el cuerpo no noté nada.')
  })
})

describe('pideAyudaAhora', () => {
  it('salta con alivio rápido o intensidad alta al final', () => {
    expect(pideAyudaAhora(base)).toBe(false)
    expect(pideAyudaAhora({ ...base, impulso: ['aliviar'] })).toBe(true)
    expect(pideAyudaAhora({ ...base, luego: 'rapido' })).toBe(true)
    expect(pideAyudaAhora({ ...base, n2: 8 })).toBe(true)
  })

  it('una alegría intensa no es una alarma', () => {
    expect(pideAyudaAhora({ ...base, familia: 'alegria', impulso: ['celebrar'], n2: 9 })).toBe(false)
  })
})

describe('cierre', () => {
  it('acompaña sin poner nota', () => {
    expect(cierre({ familia: 'miedo', n: 7, n2: 4 })).toMatch(/ha bajado/)
    expect(cierre({ familia: 'miedo', n: 7, n2: 7 })).toMatch(/no pasa nada/)
    expect(cierre({ familia: 'miedo', n: 5, n2: 7 })).toMatch(/a solas/)
    expect(cierre({ familia: 'calma', n: 5, n2: 3 })).toMatch(/también cuenta/)
  })
})
