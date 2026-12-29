import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { diarioLocal } from './diario/repo'
import { cerrar, iniciar } from './registro/flujo'

let n = 0
const repo = () => diarioLocal(`app-${n++}`)

describe('App', () => {
  it('muestra el nombre de la parte privada', () => {
    render(<App repo={repo()} />)
    expect(screen.getByRole('heading', { name: 'Què tens?' })).toBeInTheDocument()
  })

  it('registra un momento de principio a fin y lo guarda en el diario', async () => {
    const u = userEvent.setup()
    const r = repo()
    render(<App repo={r} />)

    await u.click(screen.getByRole('button', { name: 'Registrar un momento' }))
    await u.type(screen.getByRole('textbox', { name: 'Qué pasó' }), 'Me preguntaron en grupo y perdí el hilo')
    await u.click(screen.getByRole('button', { name: 'Seguir' }))
    await u.click(screen.getByRole('button', { name: 'Calor en la cara' }))
    await u.click(screen.getByRole('button', { name: 'Seguir' }))
    await u.click(screen.getByRole('button', { name: 'Desagradable' }))
    await u.click(screen.getByRole('button', { name: 'Seguir' }))
    await u.click(screen.getByRole('button', { name: 'Explicarme o justificarme' }))
    await u.click(screen.getByRole('button', { name: 'Seguir' }))
    await u.click(screen.getByRole('button', { name: 'Me vieron como no quería que me vieran' }))
    await u.click(screen.getByRole('button', { name: 'Ver qué encaja' }))

    expect(screen.getByRole('heading', { name: 'Ponle nombre' })).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Era exposición' }))
    await u.click(screen.getByRole('button', { name: 'Me callé' }))
    await u.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(screen.getByRole('heading', { name: 'Así fue el proceso' })).toBeInTheDocument()
    expect(screen.getByText(/Sentí vergüenza \(exposición\)/)).toBeInTheDocument()
    expect(await r.listar()).toHaveLength(1)
    expect(await r.leerBorradores()).toEqual({})

    await u.click(screen.getByRole('button', { name: 'Diario' }))
    const momentos = screen.getByRole('heading', { name: 'Momentos' }).parentElement!
    expect(within(momentos).getByText('Exposición')).toBeInTheDocument()
  })

  it('borra todo el diario solo tras confirmarlo, también lo que está a medias', async () => {
    const u = userEvent.setup()
    const r = repo()
    const b = { ...iniciar().borrador, hecho: 'Llegué tarde', tono: 'mal', impulso: ['huir'], juego: ['visto'], familia: 'miedo' as const, luego: 'dije' }
    await r.guardar(cerrar(b, 1, () => 'a'))
    await r.guardarBorrador({ paso: 0, borrador: { ...iniciar().borrador, hecho: 'A medias' } })
    history.replaceState(null, '', '#/diario')
    render(<App repo={r} />)

    expect(await screen.findByRole('button', { name: 'Seguir con el registro' })).toBeInTheDocument()
    await u.click(await screen.findByRole('button', { name: 'Borrar mis datos' }))
    await u.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(await r.listar()).toHaveLength(1)

    await u.click(screen.getByRole('button', { name: 'Borrar mis datos' }))
    await u.click(screen.getByRole('button', { name: 'Sí, borrar' }))
    expect(await screen.findByRole('heading', { name: 'Aún no hay momentos' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Registrar un momento' })).toBeInTheDocument()
    expect(await r.listar()).toEqual([])
    expect(await r.leerBorradores()).toEqual({})
  })

  it('si toca pedir ayuda, registrar otro momento no compite con el aviso', async () => {
    const r = repo()
    const b = { ...iniciar().borrador, hecho: 'h', tono: 'mal', impulso: ['aliviar'], juego: ['visto'], familia: 'miedo' as const, n: 9, luego: 'dije' }
    const m = cerrar({ ...b, n2: 9 }, 1, () => 'a')
    await r.guardar(m)
    history.replaceState({ i: 0, ruta: { vista: 'hecho', id: 'a' } }, '', '#/hecho')
    render(<App repo={r} />)
    expect(await screen.findByText(/persona de apoyo/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Registrar otro momento' }).parentElement).not.toHaveClass('sticky')
  })

  it('lleva al registro lo que se señaló en la rueda', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    await u.click(screen.getByRole('button', { name: 'Miedo' }))
    await u.click(screen.getByRole('button', { name: 'Nervios' }))
    expect(screen.getByText('También: ansioso, preocupado.')).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Registrar un momento de nervios' }))
    expect(screen.getByRole('heading', { name: '¿Qué pasó?' })).toBeInTheDocument()
  })

  it('ofrece las hojas para imprimir desde el centro de la rueda', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    await u.click(screen.getByRole('button', { name: 'Hojas para imprimir' }))
    const enlace = screen.getByRole('link', { name: 'Descargar' })
    expect(enlace).toHaveAttribute('href', '/rueda-de-las-emociones.pdf')
    expect(enlace).toHaveAttribute('download')
    await u.click(screen.getByRole('button', { name: 'Cerrar' }))
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Descargar' })).not.toBeInTheDocument())
  })

  it('avisa de que el hecho se ha convertido en explicación', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    await u.click(screen.getByRole('button', { name: 'Registrar un momento' }))
    await u.type(screen.getByRole('textbox', { name: 'Qué pasó' }), 'Me callé porque me daba vergüenza')
    expect(screen.getByText(/Esto ya es una explicación/)).toBeInTheDocument()
  })

  it('conserva el borrador si se sale a medias', async () => {
    const u = userEvent.setup()
    const r = repo()
    const { unmount } = render(<App repo={r} />)
    await u.click(screen.getByRole('button', { name: 'Registrar un momento' }))
    await u.type(screen.getByRole('textbox', { name: 'Qué pasó' }), 'Llegué tarde')
    await u.click(screen.getByRole('button', { name: 'Seguir' }))
    unmount()
    // Otra visita, desde la dirección de siempre.
    history.replaceState(null, '', '/')

    render(<App repo={r} />)
    expect(await screen.findByRole('button', { name: 'Seguir con el registro' })).toBeInTheDocument()
  })
})
