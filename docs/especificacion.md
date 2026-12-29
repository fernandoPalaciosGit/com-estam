# Especificación: Com estam?

> Documento vivo. Cada decisión se anota en «Registro de decisiones» y se refleja en el texto.

## Registro de decisiones

| Fecha | Decisión |
|---|---|
| 2026-12-15 | Diario privado: opción A, local primero (IndexedDB) detrás de la interfaz `DiarioRepo`. La persistencia en servidor está en deliberación (ver «Persistencia»). |
| 2026-12-15 | No se migran los registros del prototipo de claude.ai. Se empieza de cero. |
| 2026-12-15 | El bloqueo propio de la app (biometría o código) queda fuera de la v1 y pasa a «Iteraciones posteriores». |
| 2026-12-15 | Se acepta cargar Google Fonts desde su CDN. Es una excepción consciente a la regla 8. |
| 2026-12-15 | Exportación del diario en texto legible (Markdown, sin cifrar), con aviso de dónde guardarlo. No hay exportación cifrada: la copia de seguridad es la sincronización con la clave de recuperación. |
| 2026-12-25 | La fase 1 se publica en `comestam.estoyenello.app` como web estática. El origen no debe cambiar: IndexedDB y las passkeys quedan ligados a él. |
| 2026-12-15 | Persistencia y autenticación: Cloudflare (Pages + Workers + D1) con passkeys. La passkey (extensión PRF) deriva la clave que cifra el diario en el cliente; el servidor solo guarda blobs cifrados. Sustituye a Supabase en la arquitectura. |
| 2026-12-25 | Vocabulario contrastado con la hoja de papel (`src/data/hoja.ts`). Se mantienen las 8 familias, para no romper registros guardados, y cada rama cita las palabras equivalentes de la hoja. Se quedan fuera de la app las que no nombran una emoción (p. ej. «introvertido») o parecen mala traducción («abstinencia»). |
| 2026-12-25 | El color queda reservado para las emociones: botones y opciones elegidas van en berenjena o blanco, nunca en amarillo (es el de Alegría). Escala de letra: 15, 17, 21 y 30. |
| 2026-12-25 | Lo señalado en la rueda antes de registrar se conserva y se contrasta con las pistas en «Ponle nombre». Va por delante de la propuesta de la app. |
| 2026-12-25 | El aviso de pedir ayuda por intensidad alta ya no salta con calma o alegría. Sí salta siempre que hay alivio rápido. |
| 2026-12-25 | Hoja en PDF desde el centro de la rueda. Es un archivo estático que genera `scripts/generar-hoja.mjs`. |
| 2026-12-25 | La hoja ofrece «Descargar» y «Compartir» por separado. Desde la pantalla de inicio del iPhone solo hay «Guardar o compartir»: allí una descarga deja una vista previa sin botón de volver. |
| 2026-12-25 | Cada pantalla y cada paso del registro ocupa una entrada del historial (`src/navegacion/`): atrás, adelante y los gestos del móvil recorren la app sin perder lo escrito. Se vuelve con la flecha de arriba a la izquierda o deslizando a la derecha; desaparecen el botón «Rueda» y el «Atrás» de abajo. |
| 2026-12-25 | Las direcciones van tras `#` y solo dicen la pantalla, nunca la emoción ni el momento: no llegan al servidor ni al historial sincronizado del navegador. |
| 2026-12-25 | El registro nuevo y la edición de cada momento se guardan por separado hasta terminarlos: editar ya no sustituye lo que estaba a medias. Al editar, la app no cambia sola la emoción elegida. Borrar un momento borra también su edición. |
| 2026-12-29 | La portada lleva una pegatina en la esquina inferior derecha para compartir la app (QR o menú del móvil). Solo pasa la dirección de la web, nunca nada del diario, y no sale durante un registro. |

**Com estam?** es una web app de registro emocional para un grupo familiar, hecha con React, TypeScript, Tailwind, Vite, Vitest y pnpm.

## Qué es

Cada persona registra en privado lo que siente y decide, cada vez, si comparte algo con los demás. Tiene dos partes:

- **Què tens?** (privada): registro guiado de un momento, rueda de emociones y diario personal.
- **Com estam?** (común): un tablero con lo que cada uno ha querido compartir hoy.

El objetivo es que sea más fácil empezar una conversación. La app no la sustituye, no vigila a nadie y no diagnostica.
| 2026-12-26 | La rueda explica cada emoción en tres niveles (`src/data/descripciones.ts`): la familia dice qué es y dónde se nota; la rama acota y ayuda a elegir entre sus dos matices; el matiz trae cómo suena por dentro y con qué se confunde. El centro muestra la descripción de la familia (con un «?» cuando hay otra palabra elegida) y ya no sirve para volver: en la rueda se vuelve con la flecha o deslizando, y en «Ponle nombre» con «Buscar en otra emoción». |
| 2026-12-26 | Se puede registrar un momento desde cualquier nivel de la rueda, no solo desde los matices: obligar a afinar llevaría a elegir una palabra que no encaja. En «Ponle nombre» se puede concretar más. |
| 2026-12-26 | Vacío y Autodesprecio recuerdan el 024 y el 112; Pánico, la atención médica; Apatía, consultarlo si dura. |
| 2026-12-26 | Registrar un momento es la acción principal y fija abajo en el diario y en el momento guardado; si hay uno a medias, lo retoma. Tras guardar, «Diario» va en la cabecera, como en la rueda. Si el momento pide ayuda, registrar otro deja de ser fijo y principal para no competir con el aviso. |
| 2026-12-26 | Copiar y exportar van juntos bajo «Llévate tu diario», con un único aviso de que salen sin cifrar. «Borrar mis datos», abajo a la izquierda y en rojo como en la Rueda de la vida, pide confirmación y borra también lo que está a medias. Desde la pantalla de inicio del iPhone, exportar abre el menú del sistema en vez de descargar, como la hoja. |
| 2026-12-26 | Miedo pasa de lila a gris pizarra y Rechazo de verde lima a oliva, también en el icono y en la hoja. El miedo se asocia sobre todo con el negro, que se perdería sobre el fondo berenjena; el oliva se acerca al amarillo oscuro y al marrón del asco. El nombre va siempre junto al color. |
| 2026-12-26 | Un momento nuevo empieza siempre en la rueda: «Registrar un momento» (diario) y «Registrar otro momento» (tras guardar) llevan a ella sin nada señalado, no a la primera pregunta. «Seguir con el registro» retoma el que está a medias en su paso, sin pasar por la rueda. |
| 2026-12-29 | El centro de la rueda ofrece varias hojas para imprimir y se elige una antes de bajarla o compartirla (`FORMATOS`, en `src/papel/entrega.ts`). Se suma «Para la nevera»: seis cajas con tres caritas cada una, para señalar con un imán. La genera `scripts/generar-nevera.mjs`. |
| 2026-12-29 | En la hoja de la nevera, las seis emociones las pone el mismo personaje, para que ninguna parezca tocarle a alguien concreto de la familia. Sus seis cajas no son las ocho familias de la app: es un vocabulario aparte, más corto. |
| 2026-12-29 | Cada rama se despliega en una dirección propia de `workers.dev` para revisarla antes de publicar (`preview_urls` y `previews` en `wrangler.jsonc`). Tiene otro origen: no ve el diario de `comestam.estoyenello.app`. |
| 2026-12-29 | La rueda en papel deja de ser copia literal de la hoja del grupo. Se corrigen tres malas traducciones («loco» → «enfadado», «revoltoso» → «asqueado», «abstinencia» → «evitación») y se cambian tres juicios sobre uno mismo por lo que se siente («inferior» → «cohibido», «inútil» → «intimidado», «insignificante» → «empequeñecido»). La app cita las palabras nuevas; el diario no guarda ninguna de ellas. |

## Punto de partida

`docs/prototipo-que-tens.html` es un prototipo que funciona, en un solo archivo. Se reutiliza:

- `F`: 8 familias, cada una con 3 ramas y 6 matices, con definición y «qué suele pedir».
- `Q`: opciones de cuerpo, tono, energía, impulso, qué estaba en juego y qué hice después, con sus pesos.
- `rank()`: suma pistas y propone hasta 3 familias. Es una heurística propia, no un test validado. Conviértela en una función pura con tests.
- `narr()`: avisa cuando el «hecho» se convierte en explicación.
- El aspecto visual: berenjena, amarillo y un color por familia.

No reutilices su guardado: usa `window.claude`, que solo existe dentro de claude.ai.

El vocabulario de la rueda está pendiente de contrastar con una ruleta en papel. Déjalo como datos editables, separado de los componentes. Usa sus palabras como referencia, sin copiar su diseño gráfico.

## Reglas no negociables

1. **Lo privado es privado para todos, también para quien administra.** El hecho escrito, el cuerpo, el impulso y el diario no pueden leerse desde el panel de la base de datos.
2. **Compartir es un acto explícito.** Nada pasa al tablero de forma automática. Antes de publicar se ve exactamente lo que verán los demás.
3. **Se comparte lo mínimo:** familia de emoción, matiz opcional y «qué me iría bien». Nunca el hecho ni la intensidad, salvo que la persona escriba una nota.
4. **Lo compartido caduca a las 24 horas** y se puede retirar antes. No hay historial, gráficos ni comparaciones de otras personas.
5. **No compartir no se nota.** El tablero muestra solo a quien ha compartido. No enseña última conexión, rachas ni quién falta.
6. **Nadie registra ni interpreta la emoción de otro.**
7. **Solo adultos en la v1.**
8. **Sin analítica, sin rastreadores y sin enviar emociones a ningún modelo de IA.**
9. **No es un canal de urgencias.** Si alguien marca «Necesito hablar hoy», la app le propone llamar a una persona concreta y recuerda el 112. No da por hecho que alguien haya leído el aviso.

## Pantalla común

Una tarjeta por persona que haya compartido: nombre, color y emoción, hora aproximada y una de estas peticiones:

- Solo quería que lo supierais
- Me iría bien compañía
- Necesito un rato a solas
- Necesito hablar hoy

Los demás responden con un gesto: «Te leo», «Te llamo luego» o «Voy a verte». No hay chat: para eso ya está WhatsApp.

## Acceso y WhatsApp

- Alta solo por invitación, con una lista cerrada de correos. Sin registro abierto.
- Por WhatsApp se comparte solo la dirección de la app. El enlace no da acceso por sí mismo y su vista previa no muestra ningún dato.
- Passkey (decidido). Probar el alta con cada persona, sobre todo con quien menos usa el móvil.
- Instalable en la pantalla de inicio (PWA). Ten en cuenta que en iPhone un enlace mágico puede abrirse en Safari y no en la app instalada.

## Arquitectura

- React, TypeScript, Vite, Tailwind y Vitest, con pnpm.
- ~~Supabase~~ → Cloudflare Pages + Workers + D1 (ver «Persistencia y autenticación»). Autorización comprobada en el Worker para cada petición.
- Despliegue estático con HTTPS, CSP estricta y `noindex`.
- Datos privados: local primero en IndexedDB, con sincronización cifrada de extremo a extremo (ver «Persistencia y autenticación»).

Comprueba en la documentación actual los límites, precios y condiciones de cada servicio antes de recomendarlo. No te fíes de lo que recuerdes.

Modelo mínimo en el servidor:

- `miembros`: id, nombre visible, activo
- `compartidos`: id, miembro_id, familia, matiz, peticion, nota, creado_en, caduca_en
- `gestos`: compartido_id, miembro_id, tipo

La caducidad debe borrar los datos de verdad, además de ocultarlos en pantalla.

## Alcance

**Fase 1, una persona**
- [x] Portar el registro, la rueda y el diario a React.
- [x] Tests de `rank()`, `narr()` y la frase final (contra 60 casos del prototipo).
- [x] Guardado privado local (IndexedDB) tras `DiarioRepo`.
- [x] Exportación en texto legible.
- [ ] Passkey con PRF y sincronización cifrada con D1.

**Fase 2, dos personas**
- [ ] Autenticación con lista cerrada.
- [ ] Compartir, retirar y caducar.
- [ ] Tablero y gestos.
- [ ] Tests de autorización del Worker: un extraño no lee nada y un miembro no modifica lo ajeno.

**Fase 3, la familia**
- [ ] Pantalla de bienvenida que explique qué se ve y qué no.
- [ ] Salir y borrar todos mis datos del servidor (los del dispositivo ya se borran desde el diario).
- [ ] Instalación en iPhone probada con cada persona.

**Fuera de la v1:** notificaciones, menores, informes, IA, chat y estadísticas de grupo.

Criterio para pasar de la fase 2 a la 3: dos semanas de uso entre dos personas y que ambas digan que les ha ayudado a hablar.

## Repositorio y despliegue

- Repositorio público. Sin datos reales en el código, los tests ni las capturas.
- La fase 1 se publica como web estática en https://comestam.estoyenello.app con Cloudflare Workers (`wrangler.jsonc`). No tiene servidor propio: el diario se queda en el navegador.

## Idioma

Interfaz en castellano, con «Com estam?» y «Què tens?» como nombres. Textos cortos, sin jerga psicológica.

## Persistencia y autenticación (decidido)

- **Cloudflare Pages** sirve la app estática; **Workers** expone la API; **D1** guarda miembros, credenciales de passkey, blobs cifrados del diario y lo compartido. Plan gratuito: 5 M filas leídas y 100 k escritas al día, 5 GB, sin pausa por inactividad.
- **Entrada con passkey** (Face ID, huella o código del dispositivo) mediante WebAuthn. La biometría nunca sale del dispositivo. Alta solo por invitación: enlace de un solo uso que caduca.
- **Cifrado del diario:** en cada sesión, `get()` con la extensión PRF devuelve 32 bytes; con HKDF se obtiene una clave que envuelve (AES-KW o AES-GCM) una clave de datos aleatoria. El diario se cifra con AES-GCM antes de salir del móvil. Requiere iOS/iPadOS 18.4+ o macOS 15.4+ con el llavero de iCloud.
- **Local primero:** IndexedDB es la copia de trabajo y se sincroniza con D1 cuando hay conexión.
- **Recuperación:** clave de recuperación impresa o guardada al crear la cuenta (envuelve también la clave de datos). Sin ella y sin passkey, el diario no se puede recuperar: se dice en la bienvenida.
- **Dispositivos sin PRF:** contraseña local como alternativa para envolver la clave (por definir).
- Lo compartido en el tablero no va cifrado de extremo a extremo: quien administre D1 puede leerlo. Se explica en la bienvenida.

## Preguntas abiertas

1. ¿Todos ven a todos, o cada uno elige con quién comparte?
2. ¿Qué palabras de la ruleta en papel entran en la rueda?

## Iteraciones posteriores

- Bloqueo de la app con biometría del dispositivo (Face ID, Touch ID o huella) mediante passkeys/WebAuthn, con código del dispositivo como alternativa. Nunca con imágenes de la cara enviadas a un servicio externo.
