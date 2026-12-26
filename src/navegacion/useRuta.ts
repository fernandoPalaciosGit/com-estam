import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { aHash, deHash, INICIO, leerEntrada, madre, type Entrada, type Ruta } from './ruta'

const actual = (i: number): Entrada => {
  const guardada = leerEntrada(history.state)
  if (guardada) return guardada
  const ruta = deHash(location.hash)
  return { ruta, i, ...(ruta.vista === 'registro' && { tramo: i }) }
}

/**
 * Cada pantalla ocupa una entrada del historial, así que atrás y adelante (botones, gestos del
 * móvil o la flecha de la cabecera) recorren la app en vez de sacar de ella.
 *
 * `alLlegar` decide si se puede entrar en una pantalla del historial; si no, se deshace el salto.
 */
export function useRuta(alLlegar: (r: Ruta) => boolean) {
  const [entrada, setEntrada] = useState(() => actual(0))
  const aqui = useRef(entrada)
  /** Hay un salto en marcha: un segundo toque no debe retroceder dos veces. */
  const saltando = useRef(false)
  const alAterrizar = useRef<(() => void) | null>(null)
  /** Altura a la que se dejó cada pantalla. La lleva la app: la del navegador llega tarde y pisa la de la pantalla nueva. */
  const alturas = useRef(new Map<number, number>())
  const permitir = useRef(alLlegar)
  useEffect(() => {
    permitir.current = alLlegar
  })

  const poner = useCallback((e: Entrada, modo: 'pushState' | 'replaceState') => {
    history[modo](e, '', aHash(e.ruta))
    aqui.current = e
    setEntrada(e)
  }, [])

  useLayoutEffect(() => {
    scrollTo(0, alturas.current.get(entrada.i) ?? 0)
  }, [entrada.i])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    if (!leerEntrada(history.state)) history.replaceState(aqui.current, '', aHash(aqui.current.ruta))

    const alNavegar = () => {
      saltando.current = false
      alturas.current.set(aqui.current.i, scrollY)
      const nueva = actual(aqui.current.i + 1)
      const luego = alAterrizar.current
      if (luego) {
        alAterrizar.current = null
        aqui.current = nueva
        return luego()
      }
      if (!permitir.current(nueva.ruta)) {
        const salto = nueva.i - aqui.current.i
        if (salto) history.go(-salto)
        else poner({ i: nueva.i, ruta: INICIO }, 'replaceState')
        return
      }
      if (!leerEntrada(history.state)) history.replaceState(nueva, '', aHash(nueva.ruta))
      aqui.current = nueva
      setEntrada(nueva)
    }
    addEventListener('popstate', alNavegar)
    return () => removeEventListener('popstate', alNavegar)
  }, [poner])

  const abrir = useCallback(
    (ruta: Ruta) => {
      const { i, tramo, ruta: de } = aqui.current
      alturas.current.set(i, scrollY)
      alturas.current.delete(i + 1)
      poner({ ruta, i: i + 1, antes: de.vista, ...(ruta.vista === 'registro' && { tramo: tramo ?? i + 1 }) }, 'pushState')
    },
    [poner],
  )

  /** Cambia la pantalla actual sin añadir un paso atrás. */
  const reemplazar = useCallback(
    (ruta: Ruta) => {
      const { i, tramo, antes } = aqui.current
      poner({ ruta, i, antes, ...(ruta.vista === 'registro' && { tramo: tramo ?? i }) }, 'replaceState')
    },
    [poner],
  )

  const volver = useCallback(() => {
    if (saltando.current) return
    if (aqui.current.i > 0) {
      saltando.current = true
      history.back()
    } else reemplazar(madre(aqui.current.ruta))
  }, [reemplazar])

  /** Abre una pantalla; si es la anterior, vuelve a ella para no repetirla en el historial. */
  const irA = useCallback(
    (ruta: Ruta) => (aqui.current.antes === ruta.vista ? volver() : abrir(ruta)),
    [abrir, volver],
  )

  /** Vuelve a la rueda sin nada señalado, en la primera entrada: lo recorrido hasta aquí no se acumula. */
  const irAlInicio = useCallback(() => {
    if (saltando.current) return
    const { i } = aqui.current
    alturas.current.delete(0)
    if (i === 0) {
      reemplazar(INICIO)
      scrollTo(0, 0)
      return
    }
    saltando.current = true
    alAterrizar.current = () => reemplazar(INICIO)
    // Se ve ya, sin esperar a que el navegador acabe de retroceder.
    setEntrada({ ruta: INICIO, i: 0 })
    history.go(-i)
  }, [reemplazar])

  /** Sale de todos los pasos del registro a la vez y, si se indica, abre otra pantalla en su lugar. */
  const salirDelRegistro = useCallback(
    (destino?: Ruta) => {
      const { i, tramo } = aqui.current
      if (tramo === undefined || saltando.current) return
      const origen = Math.max(0, tramo - 1)
      const terminar = () => {
        // Se entró por la dirección de un paso: no había pantalla anterior a la que volver.
        if (tramo === 0) reemplazar(INICIO)
        else setEntrada(aqui.current)
        if (!destino) return
        // Un momento guardado ocupa el sitio del anterior: volver no los recorre uno a uno.
        if (aqui.current.ruta.vista === destino.vista) {
          alturas.current.delete(aqui.current.i)
          reemplazar(destino)
        } else abrir(destino)
      }
      if (i === origen) return terminar()
      saltando.current = true
      alAterrizar.current = terminar
      // Se ve ya, sin esperar a que el navegador acabe de retroceder.
      if (destino) {
        alturas.current.delete(origen + 1)
        setEntrada({ ruta: destino, i: origen + 1 })
      }
      history.go(origen - i)
    },
    [abrir, reemplazar],
  )

  return { ruta: entrada.ruta, abrir, irA, irAlInicio, reemplazar, volver, salirDelRegistro }
}
