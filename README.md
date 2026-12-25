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

## Publicación

Cloudflare Workers sirve `dist` (`wrangler.jsonc`). Con el repositorio conectado, cada subida a `main` se publica sola:

- Build command: `pnpm test && pnpm build`
- Deploy command: `npx wrangler deploy`
