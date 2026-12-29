// El personaje de la hoja de la nevera: siempre la misma persona, para que ninguna emoción
// parezca tocarle a alguien concreto de la familia. Solo cambian el gesto y la postura.
// Lienzo de 200 × 190; el busto apoya en el borde de abajo.
import { TINTA } from '../pdf.mjs'

const PIEL = '#f2c29b'
const SOMBRA = '#dd9f78'
const RUBOR = '#ec8d78'
const PELO = '#7b4030'
const BRILLO = '#a35f45'

const linea = (d, grosor = 4.5, color = TINTA) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`
const relleno = (d, color, grosor = 4) =>
  `<path d="${d}" fill="${color}" stroke="${TINTA}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round"/>`
const elipse = (x, y, rx, ry, color, resto = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" ${resto}/>`
const trazo = (n) => `stroke="${TINTA}" stroke-width="${n}"`

/** Rizos: primero el contorno de todos y encima el relleno, para que se lean como una sola melena. */
const rizos = (lista) =>
  lista.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 2.2}" fill="${TINTA}"/>`).join('') +
  lista.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 2}" fill="${PELO}"/>`).join('')

const CARA = 'M58 78C58 42 142 42 142 78C142 112 124 136 100 136S58 112 58 78Z'
const NUCA = [[55, 62, 19], [48, 84, 15], [145, 62, 19], [152, 84, 15], [68, 38, 21], [132, 38, 21], [100, 28, 23]]
const FLEQUILLO = [[64, 47, 12.5], [81, 38, 13.5], [101, 35, 14], [120, 38, 13.5], [136, 47, 12.5]]
const brillos = linea('M84 17q8-7 18-6M56 36q3-8 9-11M120 32q6-3 10 1M86 32q6-5 12-2', 3.5, BRILLO)

/** Ojo abierto. `mira` desplaza el iris; `parpado` baja el párpado de arriba. */
const ojo = (x, y, { mira = [0, 0], rx = 9, ry = 10.5, iris = 6, parpado = 0 } = {}) => {
  const id = `ojo${x}-${y}-${mira.join('')}-${parpado}`.replaceAll('.', '_')
  return `<clipPath id="${id}">${elipse(x, y, rx, ry, '#fff')}</clipPath>
${elipse(x, y, rx, ry, '#fff')}
<g clip-path="url(#${id})">${elipse(x + mira[0], y + mira[1], iris, iris, '#5b3323')}${elipse(x + mira[0], y + mira[1], iris * 0.55, iris * 0.55, TINTA)}<circle cx="${x + mira[0] + 2}" cy="${y + mira[1] - 2.4}" r="1.9" fill="#fff"/>
${parpado ? `<rect x="${x - rx - 2}" y="${y - ry - 2}" width="${2 * rx + 4}" height="${parpado + 2}" fill="${SOMBRA}"/>` : ''}</g>
${elipse(x, y, rx, ry, 'none', trazo(2.6))}
${linea(parpado ? `M${x - rx} ${y - ry + parpado}H${x + rx}` : `M${x - rx} ${y - 3}Q${x - rx + 1.5} ${y - ry - 1} ${x} ${y - ry - 0.5}T${x + rx} ${y - 3}`, 4.2)}`
}

const GESTOS = {
  alegria: {
    cabeza: 'rotate(-5 100 130)',
    cejas: linea('M69 67q9-8 19-4M112 63q10-4 19 4', 5),
    ojos: linea('M70 87q10-13 20 0M110 87q10-13 20 0', 5),
    boca: `<clipPath id="risa"><path d="M76 103h48q-2 24-24 24T76 103z"/></clipPath>
<g clip-path="url(#risa)"><rect x="70" y="98" width="60" height="34" fill="#7c1f33"/><rect x="70" y="98" width="60" height="11.5" fill="#fff"/>${elipse(100, 128, 13, 8, '#f0776b')}</g>
<path d="M76 103h48q-2 24-24 24T76 103z" fill="none" ${trazo(4)} stroke-linejoin="round"/>`,
    rubor: 1,
  },
  calma: {
    cabeza: 'rotate(4 100 130)',
    cejas: linea('M71 68q9-5 18-1M111 67q9-4 18 1', 4.5),
    ojos: linea('M70 84q10 9 20 0M110 84q10 9 20 0', 5) + linea('M71 88l-4 3M129 88l4 3', 3.5),
    boca: linea('M84 109q16 13 32 0', 5),
    rubor: 1,
  },
  tristeza: {
    cabeza: 'translate(-3 8) rotate(-8 100 130)',
    hombros: 8,
    cejas: linea('M69 73q8-8 20-9M111 64q12 1 20 9', 5),
    ojos: ojo(80, 88, { mira: [-1, 4], parpado: 7 }) + ojo(120, 88, { mira: [-1, 4], parpado: 7 }),
    boca: linea('M86 119q14-13 28 0', 5) + linea('M95 125q5-2 10 0', 3, SOMBRA),
    encima: relleno('M122 102q-9 13 0 18q9-5 0-18z', '#bfe3ff', 3),
  },
  miedo: {
    hombros: -9,
    cejas: linea('M66 69q7-10 20-10M114 59q13 0 20 10', 5),
    ojos: ojo(79, 86, { rx: 11, ry: 13, iris: 4.4 }) + ojo(121, 86, { rx: 11, ry: 13, iris: 4.4 }),
    boca: `<path d="M79 115q0-7 7-7h28q7 0 7 7t-7 7h-28q-7 0-7-7z" fill="#fff" ${trazo(4)}/>${linea('M80 115q4-4 8 0t8 0t8 0t8 0t8 0', 2.8)}`,
    encima: relleno('M151 44q-10 15 0 20q10-5 0-20z', '#bfe3ff', 3),
  },
  enfado: {
    cabeza: 'translate(0 5)',
    hombros: -5,
    cejas: linea('M65 67l24 12M135 67l-24 12', 7),
    ojos: ojo(80, 90, { ry: 9, mira: [1, 0], parpado: 5 }) + ojo(120, 90, { ry: 9, mira: [-1, 0], parpado: 5 }),
    boca: linea('M82 119q18-13 36 0', 5.5) + linea('M95 73v-6M105 73v-6', 3, SOMBRA),
    rubor: 1.2,
  },
  duda: {
    cabeza: 'rotate(8 100 130)',
    cejas: linea('M68 73q9-3 20 0M111 66q11-9 21 1', 5),
    ojos: ojo(80, 87, { mira: [3, -4.5] }) + ojo(120, 87, { mira: [3, -4.5] }),
    boca: linea('M87 115q9-1 14-4t12-1', 5) + linea('M117 106q3 3 2 7', 3.5),
  },
}

export const GESTOS_IDS = Object.keys(GESTOS)

/** Busto del personaje con el gesto pedido. */
export function persona(id) {
  const { cabeza = '', hombros = 0, cejas, ojos, boca, rubor = 0.8, encima = '' } = GESTOS[id]
  const y = hombros
  const camiseta = `M22 200C22 ${166 + y} 44 ${156 + y} 80 ${149 + y}Q100 ${165 + y} 120 ${149 + y}C156 ${156 + y} 178 ${166 + y} 178 200Z`
  const rayas = [0, 11, 22, 33].map((d) => `<path d="M0 ${167 + y + d}Q100 ${181 + y + d} 200 ${167 + y + d}" fill="none" stroke="#33133b" stroke-width="4"/>`).join('')
  return `<svg viewBox="0 0 200 190">
<g transform="${cabeza}">${rizos(NUCA)}</g>
${relleno(`M83 118V${150 + y}Q100 ${168 + y} 117 ${150 + y}V118Z`, SOMBRA)}
<clipPath id="tela-${id}"><path d="${camiseta}"/></clipPath>
<path d="${camiseta}" fill="#fff"/><g clip-path="url(#tela-${id})">${rayas}</g>${relleno(camiseta, 'none')}
<g transform="${cabeza}">
${elipse(56, 90, 8, 11, PIEL, trazo(4))}${elipse(144, 90, 8, 11, PIEL, trazo(4))}
<clipPath id="cara-${id}"><path d="${CARA}"/></clipPath>
<path d="${CARA}" fill="${PIEL}"/><g clip-path="url(#cara-${id})">${elipse(68, 104, 11 * rubor, 7 * rubor, RUBOR)}${elipse(132, 104, 11 * rubor, 7 * rubor, RUBOR)}</g>${relleno(CARA, 'none')}
${rizos(FLEQUILLO)}${brillos}
${cejas}${ojos}${linea('M97 93q-4 7 3 8', 3.5, '#b8714c')}${boca}${encima}
</g></svg>`
}
