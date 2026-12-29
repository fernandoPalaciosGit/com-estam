// Las caritas donde se pone el imán, una por sentimiento de `src/data/nevera.ts`. Lienzo de 100 × 100.
import { TINTA } from '../pdf.mjs'

const RUBOR = '#f0776b'
const linea = (d, grosor = 5) =>
  `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`
const punto = (x, y, r = 4.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${TINTA}"/>`
const OJOS = punto(34, 48) + punto(66, 48)
const rubor = (y, rx = 7) =>
  [22, 78].map((x) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="4.6" fill="${RUBOR}"/>`).join('')
const gota = (x, y, escala = 1) =>
  `<path transform="translate(${x} ${y}) scale(${escala})" d="M0-8q-7 10 0 14q7-4 0-14z" fill="#fff" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>`
const estrella = (x) => `<path d="M${x} 31l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="${TINTA}" stroke="${TINTA}" stroke-width="2" stroke-linejoin="round"/>`
const mirada = (x, y, dx, dy) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="${TINTA}" stroke-width="4"/>${punto(x + dx, y + dy, 4)}`
const ojazo = (x) => `<circle cx="${x}" cy="45" r="9.5" fill="${TINTA}"/><circle cx="${x + 3}" cy="41.5" r="3.4" fill="#fff"/>`

const RASGOS = {
  ilusión: estrella(32) + estrella(68) + `<path d="M32 60h36q-3 19-18 19T32 60z" fill="${TINTA}" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>`,
  orgullo: rubor(58) + linea('M26 45q8-11 16 0M58 45q8-11 16 0M27 28q7-5 14-3M73 28q-7-5-14-3M30 63q20 19 40 0'),
  gratitud:
    linea('M25 45q8 8 16 0M59 45q8 8 16 0M32 62q14 13 30 3') +
    `<path transform="translate(25 -12) rotate(-10 50 80)" d="M50 90c-15-9-12-19-5.5-18.5c3 0 5 2 5.5 4.5c.5-2.5 2.5-4.5 5.5-4.5c6.5-.5 9.5 9.5-5.5 18.5z" fill="${RUBOR}" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>`,
  alivio:
    linea('M25 46q8 8 16 0M59 46q8 8 16 0M27 31q6-6 13-5M73 31q-6-6-13-5') +
    `<ellipse cx="46" cy="69" rx="6" ry="5" fill="${TINTA}"/>` +
    linea('M61 68h13M60 77q8 0 10 4'),
  confianza: punto(34, 46, 5.2) + linea('M58 47q8-11 16 0M31 63q20 17 38-2'),
  ternura: rubor(60) + ojazo(34) + ojazo(66) + linea('M42 66q8 7 16 0'),
  pena: linea('M25 46q8 8 16 0M59 46q8 8 16 0M24 35l13-7M76 35l-13-7M35 78q15-14 30 0') + gota(29, 66) + gota(71, 66),
  soledad: mirada(33, 48, -3, 3) + mirada(67, 48, -3, 3) + linea('M24 34q6-5 14-6M76 34q-6-5-14-6M42 73q8-5 16 0'),
  decepción: linea('M25 46h16M59 46h16M24 35l14-5M76 35l-14-5M34 72q18-10 30 4') + punto(33, 51, 4) + punto(67, 51, 4),
  preocupación: OJOS + linea('M24 37q7-7 15-8M76 37q-7-7-15-8M37 71q6-7 13-1t13-2'),
  agobio: linea('M26 39l14 7-14 7M74 39l-14 7 14 7M31 73q4.7-7 9.5 0t9.5 0t9.5 0t9.5 0') + gota(76, 27, 1.05) + gota(24, 25, 0.8),
  vergüenza: rubor(61, 9) + mirada(34, 45, 4, 4) + mirada(66, 45, 4, 4) + linea('M43 72q3.5-5 7 0t7 0M26 30q6-5 13-4M74 30q-6-5-13-4'),
  frustración:
    punto(35, 47) + punto(65, 47) + linea('M23 35h17M77 35h-17') +
    `<rect x="30" y="61" width="40" height="16" rx="6" fill="#fff" stroke="${TINTA}" stroke-width="4"/>` +
    linea('M32 69h36M40 62v14M50 62v14M60 62v14', 2.8),
  rabia:
    punto(35, 47) + punto(65, 47) + linea('M22 27l21 12M78 27l-21 12') +
    `<path d="M30 78q2-20 20-20t20 20q-20-8-40 0z" fill="${TINTA}" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>`,
  celos: mirada(34, 48, 4.5, 0) + mirada(66, 48, 4.5, 0) + linea('M23 33l18 5M77 30l-17 7M40 74q8-7 19-3'),
  mezcla: linea('M26 47q8-11 16 0M76 36l-14-7M30 66q10 12 20 3t20 5') + punto(67, 48),
  vacío: punto(34, 50) + punto(66, 50),
  cansancio: linea('M25 47h16M59 47h16M28 57q5 3 10 0M62 57q5 3 10 0') + `<ellipse cx="50" cy="74" rx="7.5" ry="8.5" fill="${TINTA}"/>` + linea('M67 17h9l-9 10h9', 4),
}

export function carita(sentimiento) {
  if (!RASGOS[sentimiento]) throw new Error(`Falta la carita de «${sentimiento}»`)
  return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46.5" fill="var(--color)" stroke="${TINTA}" stroke-width="4"/>${RASGOS[sentimiento]}</svg>`
}
