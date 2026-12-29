import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { FORMATOS } from './entrega'
import { Papel } from './Papel'

const PDFS = Object.keys(import.meta.glob('../../public/*.pdf', { query: '?url' }))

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

it('se baja y se comparte la hoja elegida', async () => {
  const { share } = abrir({})
  expect(screen.getByRole('radio', { name: 'La rueda completa' })).toBeChecked()
  await userEvent.click(screen.getByRole('radio', { name: 'Para la nevera' }))
  expect(screen.getByRole('link', { name: 'Descargar' })).toHaveAttribute('href', '/emociones-para-la-nevera.pdf')
  await userEvent.click(screen.getByRole('button', { name: 'Compartir' }))
  await vi.waitFor(() => expect(share).toHaveBeenCalledWith({ files: [expect.objectContaining({ name: 'emociones-para-la-nevera.pdf' })] }))
})

it('si una hoja no llega, el siguiente intento la vuelve a pedir', async () => {
  const { share } = abrir({})
  vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 503 }))
  await userEvent.click(screen.getByRole('radio', { name: 'Para la nevera' }))
  await userEvent.click(screen.getByRole('button', { name: 'Compartir' }))
  await userEvent.click(screen.getByRole('button', { name: 'Compartir' }))
  await vi.waitFor(() => expect(share).toHaveBeenCalledWith({ files: [expect.objectContaining({ name: 'emociones-para-la-nevera.pdf' })] }))
})

it('cada formato tiene su PDF publicado', () => {
  for (const f of FORMATOS) expect(PDFS).toContain(`../../public/${f.archivo}`)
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
