import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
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

describe('Rueda', () => {
  it('muestra las 8 familias como botones', () => {
    render(<Envoltorio />)
    expect(screen.getAllByRole('button')).toHaveLength(8)
  })

  it('abre una familia, elige un matiz y vuelve', async () => {
    const u = userEvent.setup()
    render(<Envoltorio />)
    await u.click(screen.getByRole('button', { name: 'Miedo' }))
    expect(screen.getAllByRole('button')).toHaveLength(10)
    await u.click(screen.getByRole('button', { name: 'Duda' }))
    expect(screen.getByRole('button', { name: 'Duda' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Dudo de si estoy a la altura. Es un matiz de inseguridad.')).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Volver a la rueda entera' }))
    expect(screen.getAllByRole('button')).toHaveLength(8)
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
