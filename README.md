# Com estam?

Registro guiado de emociones: eliges un momento, respondes a cinco preguntas cortas y le pones nombre a lo que sentiste. En línea en https://comestam.estoyenello.app

El diario se guarda solo en el navegador (IndexedDB). No hay servidor propio, cuentas ni analítica. No diagnostica ni sustituye a un profesional; en una urgencia, llama al 112.

El tablero para compartir y la sincronización cifrada están diseñados, pero no implementados: ver `docs/especificacion.md` y `docs/arquitectura.md`.

## Desarrollo

Requiere Node 24 y pnpm 10.

```sh
pnpm install
pnpm dev
pnpm test && pnpm lint && pnpm build
```

## Hojas para imprimir

Los PDF de `public/` se generan con Chrome y se suben al repositorio. Al cambiar sus palabras o su dibujo, hay que volver a generarlos:

```sh
node scripts/generar-hoja.mjs    # la rueda completa
node scripts/generar-nevera.mjs  # la de la nevera
```

## Compartir la app

`src/compartir/` es la pegatina de la esquina, que se despega y enseña el QR. Es la misma que en parada, pobles, barris y mi-rueda: un arreglo hay que llevarlo a todas. De cada app son solo `qr.ts`, los textos y los colores.

## Buscadores y asistentes de IA

Al compilar, `src/prerender.tsx` escribe `src/Entrada.tsx` en el HTML, porque muchos robots no ejecutan JavaScript. Título, descripción y datos estructurados están en `index.html`; los permisos, en `public/robots.txt`; las páginas, en `public/sitemap.xml`; el resumen para asistentes, en `public/llms.txt`.

## Publicación

Cloudflare Workers sirve `dist` (`wrangler.jsonc`). Con el repositorio conectado, cada subida a `main` se publica sola:

- Build command: `pnpm test && pnpm build`
- Deploy command: `npx wrangler deploy`
