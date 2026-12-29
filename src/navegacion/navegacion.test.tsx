import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { diarioLocal } from '../diario/repo'
import { cerrar, iniciar } from '../registro/flujo'
import { aHash, deHash, INICIO } from './ruta'

let n = 0
const repo = () => diarioLocal(`nav-${n++}`)
const titulo = (name: string) => screen.findByRole('heading', { name })
const boton = (name: string) => screen.getByRole('button', { name })

const hastaElTercerPaso = async (u: ReturnType<typeof userEvent.setup>) => {
  await u.click(boton('Registrar un momento'))
  await u.type(screen.getByRole('textbox', { name: 'Qué pasó' }), 'Perdí el hilo')
  await u.click(boton('Seguir'))
  await u.click(boton('Calor en la cara'))
  await u.click(boton('Seguir'))
}

const terminarDesdeElTercero = async (u: ReturnType<typeof userEvent.setup>) => {
  for (const b of ['Desagradable', 'Seguir', 'Explicarme o justificarme', 'Seguir', 'Me vieron como no quería que me vieran', 'Ver qué encaja', 'Era exposición', 'Me callé', 'Guardar'])
    await u.click(boton(b))
}

describe('direcciones', () => {
  it('no nombran la emoción ni el momento', () => {
    expect(aHash({ vista: 'rueda', familia: 'miedo', palabra: 'Nervios' })).toBe('#/emocion')
    expect(aHash({ vista: 'hecho', id: 'abc' })).toBe('#/hecho')
  })
  it('se leen de vuelta y lo desconocido lleva a la rueda', () => {
    expect(deHash(aHash({ vista: 'registro', paso: 3 }))).toEqual({ vista: 'registro', paso: 3 })
    for (const h of ['', '#/nada', '#/registro/99', '#/registro/x']) expect(deHash(h)).toEqual(INICIO)
  })
})

describe('navegación', () => {
  it('atrás y adelante recorren los pasos sin perder lo escrito', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    await hastaElTercerPaso(u)
    history.back()
    await titulo('¿Dónde lo notaste?')
    expect(boton('Calor en la cara')).toHaveAttribute('aria-pressed', 'true')
    await u.click(boton('Volver'))
    await titulo('¿Qué pasó?')
    expect(screen.getByRole('textbox', { name: 'Qué pasó' })).toHaveValue('Perdí el hilo')
    history.go(2)
    await titulo('¿Cómo era la sensación?')
    history.go(-3)
    await u.click(await screen.findByRole('button', { name: 'Seguir con el registro' }))
    await titulo('¿Cómo era la sensación?')
    await u.click(boton('Volver'))
    await titulo('¿Dónde lo notaste?')
  })

  it('adelante no salta una pregunta que se ha quedado sin contestar', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    await hastaElTercerPaso(u)
    history.go(-2)
    await titulo('¿Qué pasó?')
    await u.clear(screen.getByRole('textbox', { name: 'Qué pasó' }))
    let saltos = 0
    const contar = () => saltos++
    addEventListener('popstate', contar)
    history.forward()
    // Uno de ida y otro que lo deshace.
    await waitFor(() => expect(saltos).toBe(2))
    removeEventListener('popstate', contar)
    expect(location.hash).toBe('#/registro/1')
    expect(screen.getByRole('heading', { name: '¿Qué pasó?' })).toBeInTheDocument()
  })

  it('tras guardar, volver lleva a la rueda y no a un registro ya cerrado', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    await hastaElTercerPaso(u)
    await terminarDesdeElTercero(u)
    await titulo('Así fue el proceso')
    await waitFor(() => expect(location.hash).toBe('#/hecho'))
    await u.click(boton('Volver'))
    await titulo('Què tens?')
    expect(location.hash).toBe('#/')
    expect(boton('Registrar un momento')).toBeInTheDocument()
  })

  it('un momento nuevo empieza siempre en la rueda, sin nada señalado ni pasos acumulados', async () => {
    const u = userEvent.setup()
    const r = repo()
    render(<App repo={r} />)
    const enLaRueda = async () => {
      await waitFor(() => expect(history.state).toMatchObject({ i: 0, ruta: INICIO }))
      expect(location.hash).toBe('#/')
      expect(boton('Miedo')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Volver' })).not.toBeInTheDocument()
    }

    // Desde el diario vacío, aunque antes se hubiera señalado una emoción.
    await u.click(boton('Miedo'))
    await u.click(boton('Diario'))
    await titulo('Aún no hay momentos')
    await u.click(boton('Registrar un momento'))
    await enLaRueda()

    await hastaElTercerPaso(u)
    await terminarDesdeElTercero(u)
    await waitFor(() => expect(location.hash).toBe('#/hecho'))

    // Tras guardar.
    await u.click(boton('Registrar otro momento'))
    await enLaRueda()
    await hastaElTercerPaso(u)
    await terminarDesdeElTercero(u)
    await waitFor(() => expect(location.hash).toBe('#/hecho'))
    expect(await r.listar()).toHaveLength(2)

    // Desde el diario con momentos.
    await u.click(boton('Diario'))
    await titulo('Momentos')
    await u.click(boton('Registrar un momento'))
    await enLaRueda()
  })

  it('un registro a medias se retoma desde el diario donde se dejó', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    await hastaElTercerPaso(u)
    history.go(-3)
    await u.click(await screen.findByRole('button', { name: 'Diario' }))
    await titulo('Aún no hay momentos')
    await u.click(boton('Seguir con el registro'))
    await titulo('¿Cómo era la sensación?')
  })

  it('si la app se abrió en el diario, registrar también lleva a la rueda', async () => {
    const u = userEvent.setup()
    history.replaceState(null, '', '#/diario')
    render(<App repo={repo()} />)
    await titulo('Aún no hay momentos')
    await u.click(boton('Registrar un momento'))
    await titulo('Què tens?')
    expect(location.hash).toBe('#/')
  })

  it('al recargar sigue en la misma pantalla', async () => {
    const u = userEvent.setup()
    const r = repo()
    const { unmount } = render(<App repo={r} />)
    await hastaElTercerPaso(u)
    unmount()
    const segunda = render(<App repo={r} />)
    await titulo('¿Cómo era la sensación?')
    await terminarDesdeElTercero(u)
    await waitFor(() => expect(location.hash).toBe('#/hecho'))
    segunda.unmount()
    render(<App repo={r} />)
    await titulo('Así fue el proceso')
  })

  it('la dirección de un paso sin registro a medias lleva a la rueda', async () => {
    history.replaceState(null, '', '#/registro/4')
    render(<App repo={repo()} />)
    await titulo('Què tens?')
    expect(location.hash).toBe('#/')
  })

  it('descartar sale del registro y se puede deshacer', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    await hastaElTercerPaso(u)
    await u.click(boton('Descartar'))
    expect(await screen.findByRole('button', { name: 'Registrar un momento' })).toBeInTheDocument()
    await u.click(boton('Deshacer'))
    await titulo('¿Cómo era la sensación?')
    await u.click(boton('Volver'))
    await titulo('¿Dónde lo notaste?')
  })

  it('abrir una emoción, la hoja o el diario se deshace con atrás', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    expect(screen.queryByRole('button', { name: 'Volver' })).not.toBeInTheDocument()
    await u.click(boton('Miedo'))
    await u.click(boton('Nervios'))
    await u.click(boton('Diario'))
    await titulo('Aún no hay momentos')
    history.back()
    await waitFor(() => expect(boton('Nervios')).toHaveAttribute('aria-pressed', 'true'))
    await u.click(boton('Volver'))
    await u.click(await screen.findByRole('button', { name: 'Hojas para imprimir' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    history.back()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(boton('Miedo')).toBeInTheDocument()
  })

  it('editar no pisa el registro a medias, y la edición también se conserva', async () => {
    const u = userEvent.setup()
    const r = repo()
    const guardado = (id: string, hecho: string, ts: number) =>
      r.guardar(cerrar({ ...iniciar().borrador, hecho, tono: 'mal', impulso: ['huir'], juego: ['visto'], familia: 'miedo', luego: 'dije' }, ts, () => id))
    await guardado('a', 'Primero', 2)
    await guardado('b', 'Segundo', 1)
    const { unmount } = render(<App repo={r} />)
    await hastaElTercerPaso(u)
    history.go(-3)
    await u.click(await screen.findByRole('button', { name: 'Diario' }))
    await screen.findByText('Primero', { selector: 'summary *' })

    const editar = () => screen.getAllByRole('button', { name: 'Editar', hidden: true })
    await u.click(editar()[0])
    await u.type(screen.getByRole('textbox', { name: 'Qué pasó' }), ' cambiado')
    await u.click(boton('Volver'))
    await screen.findByRole('button', { name: 'Seguir editando', hidden: true })
    // Editar otro no toca el anterior; mirarlo sin cambiar nada no deja rastro.
    await u.click(editar()[0])
    expect(screen.getByRole('textbox', { name: 'Qué pasó' })).toHaveValue('Segundo')
    await u.click(boton('Volver'))
    await screen.findByRole('button', { name: 'Seguir editando', hidden: true })
    expect(editar()).toHaveLength(1)
    unmount()

    render(<App repo={r} />)
    await u.click(await screen.findByRole('button', { name: 'Seguir editando', hidden: true }))
    expect(screen.getByRole('textbox', { name: 'Qué pasó' })).toHaveValue('Primero cambiado')
    for (const b of ['Seguir', 'Seguir', 'Seguir', 'Seguir', 'Ver qué encaja', 'Era miedo', 'Guardar']) await u.click(boton(b))
    await waitFor(() => expect(location.hash).toBe('#/hecho'))
    expect((await r.listar()).map((x) => x.hecho)).toEqual(['Primero cambiado', 'Segundo'])

    await u.click(boton('Volver'))
    await titulo('Momentos')
    await u.click(boton('Volver'))
    await u.click(await screen.findByRole('button', { name: 'Seguir con el registro' }))
    await titulo('¿Cómo era la sensación?')
    await u.click(boton('Volver'))
    await u.click(await screen.findByRole('button', { name: 'Calor en la cara' }))
    await u.click(boton('Volver'))
    await titulo('¿Qué pasó?')
    expect(screen.getByRole('textbox', { name: 'Qué pasó' })).toHaveValue('Perdí el hilo')
  })

  it('deslizar a la derecha vuelve; en vertical, desde el borde o sobre un control, no', async () => {
    const u = userEvent.setup()
    render(<App repo={repo()} />)
    await hastaElTercerPaso(u)
    const deslizar = (en: Element, [x, y]: number[], [x2, y2]: number[]) => {
      const p = { pointerId: 1, isPrimary: true, pointerType: 'touch' }
      fireEvent.pointerDown(en, { ...p, clientX: x, clientY: y })
      fireEvent.pointerMove(en, { ...p, clientX: x2, clientY: y2 })
      fireEvent.pointerUp(en, { ...p, clientX: x2, clientY: y2 })
    }
    const main = screen.getByRole('main')
    deslizar(main, [100, 100], [130, 300])
    deslizar(main, [5, 100], [200, 100])
    deslizar(screen.getByRole('slider'), [100, 100], [250, 100])
    await new Promise((r) => setTimeout(r, 50))
    expect(location.hash).toBe('#/registro/3')
    deslizar(main, [100, 100], [250, 110])
    await titulo('¿Dónde lo notaste?')
  })
})
