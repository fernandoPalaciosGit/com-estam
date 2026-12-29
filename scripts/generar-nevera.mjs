// Genera public/emociones-para-la-nevera.pdf a partir de src/data/nevera.ts.
// Uso: CHROME=/ruta/a/chrome node scripts/generar-nevera.mjs
import { FAMILIAS } from '../src/data/emociones.ts'
import { NEVERA } from '../src/data/nevera.ts'
import { carita } from './nevera/caritas.mjs'
import { persona } from './nevera/persona.mjs'
import { imprimir, letra, TINTA } from './pdf.mjs'

const NEUTRO = '#cfc8be'

const caja = ({ nombre, gesto, familia, bien, sentimientos }) => `<section style="--color:${familia ? FAMILIAS[familia].color : NEUTRO}">
<header><div><h2>${nombre}</h2><p>Me iría bien ${bien}</p></div>${persona(gesto)}</header>
<ul>${sentimientos.map((s) => `<li>${carita(s)}<b>${s}</b></li>`).join('')}</ul></section>`

const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>¿Cómo estás hoy?</title><style>
${letra('gabarito', 800)}${letra('figtree', 400)}${letra('figtree', 700)}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{width:210mm;height:296mm;padding:12mm 12mm 10mm;color:${TINTA};font:400 12.5pt/1.2 figtree;display:flex;flex-direction:column;-webkit-print-color-adjust:exact}
h1{font:800 45pt/1 gabarito;letter-spacing:-.5pt}
h1+p{font-size:16pt;margin:2.5mm 0 6mm}
main{flex:1;display:grid;grid-template:repeat(3,1fr)/1fr 1fr;gap:5mm}
section{background:color-mix(in oklab,var(--color) 26%,#fff);border:.7mm solid ${TINTA};border-radius:5mm;overflow:hidden;display:grid;grid-template-rows:auto 1fr}
header{background:var(--color);border-bottom:.7mm solid ${TINTA};display:flex;justify-content:space-between;align-items:flex-end;padding:2.5mm 3mm 0 5mm}
header div{align-self:center;padding-bottom:2.5mm}
h2{font:800 34pt/1 gabarito;letter-spacing:-.4pt;white-space:nowrap}
header p{margin-top:1mm;white-space:nowrap}
header svg{width:29mm;height:27.55mm;flex:none;margin:0 0 -.1mm -6mm}
ul{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);align-items:center;padding:0 1.2mm}
li{display:grid;justify-items:center;gap:1.6mm;white-space:nowrap}
li svg{width:26mm;height:26mm}
footer{margin-top:5.5mm;font-size:13.5pt}
</style><body>
<h1>¿Cómo estás hoy?</h1><p>Pon tu imán en la carita que más se parezca a ti ahora mismo.</p>
<main>${NEVERA.map(caja).join('')}</main>
<footer><b>El trato:</b> ninguna emoción está mal, y el imán no obliga a dar explicaciones.</footer>
</body></html>`

imprimir(html, 'emociones-para-la-nevera.pdf')
