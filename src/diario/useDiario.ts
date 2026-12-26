import { useCallback, useEffect, useState } from 'react'
import type { Registro } from '../domain/registro'
import type { DiarioRepo } from './repo'

const ordenar = (l: Registro[]) => [...l].sort((a, b) => b.ts - a.ts)

/** Estado del diario en memoria, sincronizado con el repositorio. */
export function useDiario(repo: DiarioRepo) {
  const [registros, setRegistros] = useState<Registro[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let vivo = true
    repo
      .listar()
      .then((l) => vivo && setRegistros(l))
      .catch(() => vivo && setError('No he podido abrir tu diario en este dispositivo. Vuelve a abrir la app.'))
      .finally(() => vivo && setCargando(false))
    return () => {
      vivo = false
    }
  }, [repo])

  const guardar = useCallback(
    async (r: Registro) => {
      setRegistros((l) => ordenar([r, ...l.filter((x) => x.id !== r.id)]))
      await repo.guardar(r)
    },
    [repo],
  )

  const borrar = useCallback(
    async (r: Registro) => {
      setRegistros((l) => l.filter((x) => x.id !== r.id))
      try {
        await repo.borrar(r.id)
      } catch (e) {
        setRegistros((l) => ordenar([r, ...l]))
        throw e
      }
    },
    [repo],
  )

  const borrarTodo = useCallback(async () => {
    await repo.borrarTodo()
    setRegistros([])
  }, [repo])

  return { registros, cargando, error, guardar, borrar, borrarTodo }
}
