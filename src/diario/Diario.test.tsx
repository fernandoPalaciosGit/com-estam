import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../App'
import { cerrar, iniciar } from '../registro/flujo'
import { diarioLocal } from './repo'

const enNavegador = (props: Record<string, unknown>) => {
  for (const [k, value] of Object.entries(props)) Object.defineProperty(navigator, k, { value, configurable: true })
}

afterEach(() => {
  for (const k of ['standalone', 'canShare', 'share']) Reflect.deleteProperty(navigator, k)
  vi.restoreAllMocks()
})

let n = 0
const exportar = async (props: Record<string, unknown>) => {
  const u = userEvent.setup()
  enNavegador(props)
  const descargar = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  URL.createObjectURL = vi.fn(() => 'blob:x')
  URL.revokeObjectURL = vi.fn()
  const r = diarioLocal(`exportar-${n++}`)
  await r.guardar(cerrar({ ...iniciar().borrador, hecho: 'Llegué tarde', familia: 'miedo', luego: 'dije' }, 1, () => 'a'))
  history.replaceState(null, '', '#/diario')
  render(<App repo={r} />)
  await u.click(await screen.findByRole('button', { name: 'Exportar todo' }))
  return descargar
}

it('desde la pantalla de inicio del iPhone exporta con el menú del sistema, sin descargar', async () => {
  const share = vi.fn().mockResolvedValue(undefined)
  const descargar = await exportar({ standalone: true, canShare: () => true, share })
  const [archivo] = share.mock.calls[0][0].files as File[]
  expect(archivo.name).toMatch(/^que-tens-.*\.md$/)
  expect(await archivo.text()).toContain('Llegué tarde')
  expect(descargar).not.toHaveBeenCalled()
})

it('cerrar ese menú sin elegir nada no es un fallo; que no se abra, sí', async () => {
  const share = vi.fn().mockRejectedValueOnce(new DOMException('', 'AbortError')).mockRejectedValueOnce(new Error())
  await exportar({ standalone: true, canShare: () => true, share })
  expect(screen.queryByText(/No se ha podido exportar/)).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Exportar todo' }))
  expect(await screen.findByText(/No se ha podido exportar/)).toBeInTheDocument()
})

it('en el navegador descarga el archivo', async () => {
  const share = vi.fn()
  const descargar = await exportar({ canShare: () => true, share })
  expect(descargar).toHaveBeenCalledOnce()
  expect(share).not.toHaveBeenCalled()
})
