# Com estam?

Web app para un grupo familiar: **Què tens?** (registro emocional privado) y **Com estam?** (tablero de lo que cada uno decide compartir). Especificación completa y decisiones en `docs/especificacion.md`: mantenla al día con cada decisión.

## Reglas no negociables

1. Lo privado es privado para todos, también para el administrador. El hecho, el cuerpo, el impulso y el diario nunca llegan en claro a un servidor.
2. Compartir es un acto explícito, con vista previa de lo que verán los demás.
3. Se comparte lo mínimo: familia, matiz opcional y «qué me iría bien».
4. Lo compartido caduca a las 24 h (borrado real) y se puede retirar antes. Sin historial ni comparaciones de otros.
5. No compartir no se nota: sin última conexión, rachas ni quién falta.
6. Nadie registra ni interpreta la emoción de otro.
7. Solo adultos en la v1.
8. Sin analítica, sin rastreadores y sin enviar emociones a ningún modelo de IA (excepción aceptada: Google Fonts).
9. No es un canal de urgencias: «Necesito hablar hoy» propone llamar a una persona concreta y recuerda el 112.

## Trabajo

- pnpm, React, TypeScript, Vite, Tailwind v4, Vitest + Testing Library, oxlint.
- `pnpm test`, `pnpm build` y `pnpm lint` en verde antes de cada commit.
- La lógica de dominio (`rank`, `narr`, frase final…) va en funciones puras con tests. Los datos de la rueda y las preguntas van en `src/data/`, separados de los componentes.
- Nada de `dangerouslySetInnerHTML`. CSP estricta.
- Sin datos reales en el repo, los tests ni las capturas.
- Interfaz en castellano, textos cortos, sin jerga psicológica.
- Repositorio público: nada privado en el código, los textos ni los commits. Cada push a `main` se publica.
- Pregunta antes de dar de alta servicios o invitar a alguien.
