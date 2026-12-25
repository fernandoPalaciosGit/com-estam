import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Papel } from './Papel'

afterEach(() => vi.unstubAllGlobals())

function abrir(extra: object, share = vi.fn(() => Promise.resolve())) {
  const onCerrar = vi.fn()
  vi.stubGlobal('navigator', { share, canShare: () => true, ...extra })
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('%PDF'))))
  render(<Papel onCerrar={onCerrar} />)
  return { onCerrar, share }
}

it('compartir abre el menú con el PDF; descargar es un enlace aparte', async () => {
  const { onCerrar, share } = abrir({})
  expect(screen.getByRole('link', { name: 'Descargar' })).toHaveAttribute('download')
  await userEvent.click(screen.getByRole('button', { name: 'Compartir' }))
  await vi.waitFor(() => expect(onCerrar).toHaveBeenCalledOnce())
  expect(share).toHaveBeenCalledWith({ files: [expect.objectContaining({ name: 'rueda-de-las-emociones.pdf', type: 'application/pdf' })] })
})

it('si el navegador no comparte archivos, solo se descarga', () => {
  abrir({ canShare: undefined })
  expect(screen.getByRole('link', { name: 'Descargar' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Compartir' })).toBeNull()
})

it('desde la pantalla de inicio del iPhone hay un solo botón, que dice lo que hace', () => {
  abrir({ standalone: true })
  expect(screen.queryByRole('link', { name: 'Descargar' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Guardar o compartir' })).toBeInTheDocument()
})

it('cerrar el menú no avisa de nada; un fallo sí', async () => {
  const share = vi.fn().mockRejectedValueOnce(new DOMException('', 'AbortError')).mockRejectedValueOnce(new DOMException('', 'NotAllowedError'))
  const { onCerrar } = abrir({}, share)
  const boton = screen.getByRole('button', { name: 'Compartir' })
  await userEvent.click(boton)
  await vi.waitFor(() => expect(share).toHaveBeenCalledOnce())
  expect(screen.queryByRole('alert')).toBeNull()
  await userEvent.click(boton)
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  expect(onCerrar).not.toHaveBeenCalled()
})
