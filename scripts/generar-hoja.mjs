// Genera public/rueda-de-las-emociones.pdf a partir de src/data/hoja.ts.
// Uso: CHROME=/ruta/a/chrome node scripts/generar-hoja.mjs
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { FAMILIAS } from '../src/data/emociones.ts'
import { HOJA, INICIO_HOJA } from '../src/data/hoja.ts'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const salida = join(raiz, 'public/rueda-de-las-emociones.pdf')

const letra = (familia, peso) => {
  const datos = readFileSync(join(raiz, `node_modules/@fontsource/${familia}/files/${familia}-latin-${peso}-normal.woff2`))
  return `@font-face{font-family:${familia};font-weight:${peso};src:url(data:font/woff2;base64,${datos.toString('base64')})}`
}

const TINTA = '#2a1230'
const [R0, R1, R2] = [27, 61, 95]
const punto = (r, a) => {
  const t = ((a - 90) * Math.PI) / 180
  return `${(r * Math.cos(t)).toFixed(3)} ${(r * Math.sin(t)).toFixed(3)}`
}
const sector = (r0, r1, a, b) =>
  `M${punto(r1, a)}A${r1} ${r1} 0 0 1 ${punto(r1, b)}L${punto(r0, b)}A${r0} ${r0} 0 0 0 ${punto(r0, a)}Z`
const porcion = (r0, r1, a, b, color, tinte, grosor) =>
  `<path d="${sector(r0, r1, a, b)}" fill="color-mix(in oklab, ${color} ${tinte}%, #fff)" stroke="${TINTA}" stroke-width="${grosor}"/>`
/** Palabra en dirección radial. En la mitad izquierda se gira para que nunca quede boca abajo. */
const palabra = (texto, r, a, tam, peso, familia = 'figtree') => {
  const giro = (((a % 360) + 360) % 360) < 180 ? a - 90 : a + 90
  const [x, y] = punto(r, a).split(' ')
  return `<text transform="translate(${x} ${y}) rotate(${giro})" dy=".35em" text-anchor="middle" font-family="${familia}" font-size="${tam}" font-weight="${peso}" fill="${TINTA}">${texto}</text>`
}

const formas = []
const textos = []
const radios = []
let a = INICIO_HOJA
for (const s of HOJA) {
  const { color } = FAMILIAS[s.familia]
  const fin = a + s.ramas.length * 10
  formas.push(porcion(0.01, R0, a, fin, color, 85, 0.3))
  textos.push(palabra(s.nombre, 16.5, (a + fin) / 2, 4.6, 700, 'gabarito'))
  radios.push(`<path d="M0 0L${punto(R2, a)}"/>`)
  for (const [rama, ...matices] of s.ramas) {
    formas.push(porcion(R0, R1, a, a + 10, color, 48, 0.3))
    textos.push(palabra(rama, (R0 + R1) / 2 + 0.5, a + 5, 3.9, 600))
    matices.forEach((m, i) => {
      formas.push(porcion(R1, R2, a + i * 5, a + i * 5 + 5, color, 24, 0.2))
      textos.push(palabra(m, (R1 + R2) / 2, a + i * 5 + 2.5, 3.7, 400))
    })
    a += 10
  }
}

const renglon = (texto) => `<div class="renglon"><b>${texto}</b><i></i></div>`
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>La rueda de las emociones</title><style>
${letra('gabarito', 700)}${letra('figtree', 400)}${letra('figtree', 600)}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0}
body{width:210mm;height:296mm;padding:13mm 10mm 9mm;color:${TINTA};font:400 11.5pt/1.4 figtree;display:flex;flex-direction:column;-webkit-print-color-adjust:exact}
h1{font:700 25pt/1 gabarito}
header{padding:0 5mm;display:grid;gap:2.5mm}
svg{display:block;width:190mm;height:190mm;margin:5mm auto 0}
.renglones{padding:0 5mm;margin-top:6mm;display:grid;gap:7.5mm}
.renglon{display:flex;gap:3mm;align-items:flex-end;line-height:1}
.renglon b{font-weight:600}
.renglon i{flex:1;border-bottom:.3mm solid #8b7a90}
footer{margin-top:auto;padding:0 5mm;font-size:8.5pt;color:#6a5570}
</style><body>
<header><h1>La rueda de las emociones</h1>
<p>Piensa en un momento concreto. Empieza por el centro, busca la emoción que más se acerca y sigue hacia fuera hasta la palabra que te haga pensar «sí, era eso». Puede haber más de una.</p></header>
<svg viewBox="-95.5 -95.5 191 191">${formas.join('')}<g stroke="${TINTA}" stroke-width=".9">${radios.join('')}</g><circle r="${R2}" fill="none" stroke="${TINTA}" stroke-width=".9"/>${textos.join('')}</svg>
<div class="renglones">${renglon('Siento')}${renglon('Lo noto en el cuerpo en')}${renglon('Lo que me iría bien, y a quién se lo digo')}</div>
<footer>Basada en la rueda de los sentimientos que Gloria Willcox publicó en 1982. Ayuda a mirar, no diagnostica.</footer>
</body></html>`

const tmp = mkdtempSync(join(tmpdir(), 'hoja-'))
const pagina = join(tmp, 'hoja.html')
writeFileSync(pagina, html)
try {
  execFileSync(
    process.env.CHROME ?? 'google-chrome',
    ['--headless', '--no-sandbox', '--no-pdf-header-footer', `--print-to-pdf=${salida}`, pathToFileURL(pagina).href],
    { stdio: 'ignore' },
  )
} finally {
  rmSync(tmp, { recursive: true })
}
