// Lo común a las hojas en PDF: la tinta, las letras incrustadas y la impresión con Chrome.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))

export const TINTA = '#2a1230'

export const letra = (familia, peso) => {
  const datos = readFileSync(join(raiz, `node_modules/@fontsource/${familia}/files/${familia}-latin-${peso}-normal.woff2`))
  return `@font-face{font-family:${familia};font-weight:${peso};src:url(data:font/woff2;base64,${datos.toString('base64')})}`
}

/** Imprime el HTML en `public/`. Chrome se elige con la variable CHROME. */
export function imprimir(html, archivo) {
  const tmp = mkdtempSync(join(tmpdir(), 'hoja-'))
  const pagina = join(tmp, 'hoja.html')
  writeFileSync(pagina, html)
  try {
    execFileSync(
      process.env.CHROME ?? 'google-chrome',
      ['--headless', '--no-sandbox', '--no-pdf-header-footer', `--print-to-pdf=${join(raiz, 'public', archivo)}`, pathToFileURL(pagina).href],
      { stdio: 'ignore' },
    )
  } finally {
    rmSync(tmp, { recursive: true })
  }
}
