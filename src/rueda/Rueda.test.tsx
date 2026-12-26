import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { DESCRIPCIONES } from '../data/descripciones'
import type { FamiliaId } from '../data/emociones'
import { definicion } from './definicion'
import { Rueda } from './Rueda'

function Envoltorio() {
  const [familia, setFamilia] = useState<FamiliaId | null>(null)
  const [palabra, setPalabra] = useState<string | null>(null)
  const d = definicion(familia, palabra)
  return (
    <>
      <Rueda
        familia={familia}
        palabra={palabra}
        onFamilia={(f) => {
          setFamilia(f)
          setPalabra(null)
        }}
        onPalabra={setPalabra}
      />
      <p>{d.titulo}</p>
      <p>{d.texto}</p>
    </>
  )
}

describe('definicion', () => {
  it('acompaña el matiz con las palabras de la hoja y lo que suele pedir', () => {
    expect(definicion('miedo', 'Nervios')).toMatchObject({ otras: 'ansioso, preocupado', pide: 'decir en voz alta qué temo que pase' })
  })
  it('la rama ayuda a elegir entre sus dos matices', () => {
    expect(definicion('desconcierto', 'Ambivalencia').elegir?.map((e) => e.matiz)).toEqual(['Indecisión', 'Contradicción'])
  })
  it('la culpa pide reparar', () => {
    expect(definicion('verguenza', 'Pesar').pide).toBe('reconocerlo y reparar lo que se pueda')
  })
})

describe('Rueda', () => {
  it('muestra las 8 familias como botones', () => {
    render(<Envoltorio />)
    expect(screen.getAllByRole('button')).toHaveLength(8)
  })

  it('abre una familia, elige un matiz y el centro vuelve a explicar la familia', async () => {
    const u = userEvent.setup()
    render(<Envoltorio />)
    await u.click(screen.getByRole('button', { name: 'Miedo' }))
    expect(screen.getAllByRole('button')).toHaveLength(10)
    await u.click(screen.getByRole('button', { name: 'Duda' }))
    expect(screen.getByRole('button', { name: 'Duda' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(DESCRIPCIONES.miedo.matices.Duda.texto)).toBeInTheDocument()
    expect(screen.getByText('?')).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Miedo: qué es' }))
    expect(screen.queryByText('?')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Miedo: qué es' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(DESCRIPCIONES.miedo.texto)).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(10)
  })

  it('se maneja con el teclado', async () => {
    const u = userEvent.setup()
    render(<Envoltorio />)
    await u.tab()
    expect(screen.getByRole('button', { name: 'Calma' })).toHaveFocus()
    await u.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'Serenidad' })).toBeInTheDocument()
  })
})
