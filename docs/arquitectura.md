# Arquitectura de Com estam?

> Estado: diario local implementado (fase 1). Cloudflare, passkeys y sincronización están diseñados, no implementados.
> Los diagramas son Mermaid: se ven en GitHub, en VS Code (extensión Markdown Preview Mermaid) o en mermaid.live.

## 1. Cómo se guarda hoy el diario

El diario no usa `localStorage` ni `sessionStorage`. Usa **IndexedDB**, la base de datos transaccional del navegador, a través de `idb`, que la envuelve en promesas.

- Base `com-estam`, versión 1, con dos almacenes:
  - `registros`: clave `id` (UUID) e índice por `ts`.
  - `estado`: guarda la clave `borrador`, que es el registro a medias.
- Todo el acceso pasa por `DiarioRepo` (`src/diario/repo.ts`). La UI no sabe qué hay detrás.
- Al arrancar, la app llama a `navigator.storage.persist()` para pedir que el navegador no lo borre.

**Por qué sobrevive al refresco:** IndexedDB pertenece al origen (`http://localhost:5173` en desarrollo) y vive en el disco del perfil del navegador, no en la memoria de la pestaña.

**Cuándo se pierde:**

| Situación | ¿Se pierde? |
|---|---|
| Refrescar, cerrar la pestaña, reiniciar | No |
| Otro navegador, otro dispositivo u otro origen (p. ej. `localhost:4173`) | No se ve: es otra base |
| «Borrar datos del sitio» o navegación privada | Sí |
| Safari: 7 días sin abrir una web **no instalada** | Sí (ITP) |
| Cambiar de móvil | Sí, hasta que exista la sincronización |

Las tres últimas filas justifican la sincronización cifrada con Cloudflare.

## 2. Cloudflare (no CloudFront)

CloudFront es la CDN de AWS. Elegimos **Cloudflare**, que da tres piezas con plan gratuito y sin pausas por inactividad:

| Pieza | Papel | Equivalente AWS aproximado |
|---|---|---|
| **Pages** | Sirve los estáticos de la PWA (HTML, JS, CSS) desde su CDN | S3 + CloudFront |
| **Workers** | API en el borde: autenticación, sincronización, tablero | Lambda@Edge / Lambda + API Gateway |
| **D1** | SQLite gestionado para los datos del servidor | RDS / DynamoDB |
| **Cron Triggers** | Borrar lo compartido caducado | EventBridge Scheduler |

El navegador sigue siendo la **fuente de verdad del diario**. Cloudflare solo guarda una copia cifrada que no puede leer.

## 3. Vista de contenedores

```mermaid
flowchart LR
  subgraph Dispositivo["📱 Dispositivo (PWA en el navegador)"]
    direction TB
    UI["UI React<br/>rueda · registro · diario · tablero"]
    DOM["Dominio puro<br/>proponer · frase · estadísticas"]
    DATA["Datos de la rueda<br/>src/data"]
    REPO["DiarioRepo<br/>IndexedDB"]
    CRIPTO["Cifrado<br/>WebCrypto AES-GCM"]
    AUTH["Autenticador de plataforma<br/>Face ID · huella · código"]
    UI --> DOM --> DATA
    UI --> REPO
    REPO --> CRIPTO
    CRIPTO -. "clave vía PRF" .-> AUTH
  end

  subgraph CF["☁️ Cloudflare"]
    direction TB
    PAGES["Pages<br/>estáticos + CSP"]
    W["Worker /api<br/>auth · sync · compartidos · gestos"]
    CRON["Cron<br/>caducidad 24 h"]
    D1[("D1<br/>SQLite")]
    W --> D1
    CRON --> D1
  end

  UI -- "HTTPS GET" --> PAGES
  REPO -- "blobs cifrados" --> W
  UI -- "compartir / gestos" --> W
  AUTH -- "WebAuthn" --> W
```

## 4. Dominios y acoplamiento

```mermaid
flowchart TB
  subgraph Cliente["Solo en el cliente"]
    REG["Registro emocional<br/>(Què tens?)"]
    VOC["Vocabulario<br/>rueda + preguntas"]
    DIA["Diario"]
  end
  subgraph Compartido["Cliente + servidor"]
    ID["Identidad<br/>miembros · passkeys · invitaciones"]
    SYNC["Sincronización<br/>blobs opacos"]
    TAB["Tablero<br/>(Com estam?)"]
    GES["Gestos"]
  end
  REG --> VOC
  DIA --> REG
  DIA --> SYNC
  SYNC --> ID
  TAB --> ID
  TAB -. "solo familia + matiz" .-> VOC
  GES --> TAB
```

| Dominio | Dónde vive | Conoce a | Lo que el servidor ve |
|---|---|---|---|
| Vocabulario | `src/data` | Nadie | Nada |
| Registro emocional | `src/domain`, `src/registro`, `src/rueda` | Vocabulario | Nada |
| Diario | `src/diario` | Registro, Sincronización | Blob cifrado, tamaño, fecha |
| Identidad | Cliente + Worker | Nadie | Miembro, clave pública de la passkey |
| Sincronización | Cliente + Worker | Identidad | Blob cifrado (no sabe qué contiene) |
| Tablero | Cliente + Worker | Identidad, Vocabulario (solo ids) | Familia, matiz, petición, nota, caducidad |
| Gestos | Cliente + Worker | Tablero | Quién reaccionó y con qué gesto |

**Reglas de acoplamiento:**

1. **El dominio emocional no depende de nada externo.** `src/domain` y `src/data` no importan React, IndexedDB ni red. Por eso se prueban con 60 casos del prototipo sin montar nada.
2. **El servidor es tonto con lo privado.** La sincronización trata el diario como bytes opacos: el Worker no puede validar ni interpretar su contenido, y está hecho así a propósito (regla 1).
3. **Lo único del vocabulario que cruza la red es un id** (`familia`, `matiz`). Si se cambian las palabras de la rueda, el servidor no se entera.
4. **El tablero no lee el diario.** Compartir crea un registro nuevo y mínimo. No es una vista del diario.
5. **Los dominios se acoplan por interfaces.** `DiarioRepo` hoy es IndexedDB. Mañana será IndexedDB más sincronización, sin tocar la UI.

## 5. Flujos clave

### Entrar y desbloquear el diario (passkey + PRF)

```mermaid
sequenceDiagram
  autonumber
  actor P as Persona
  participant A as App (navegador)
  participant OS as Face ID / huella
  participant W as Worker
  participant D as D1
  A->>W: POST /auth/reto
  W-->>A: challenge
  A->>OS: navigator.credentials.get(challenge, prf.salt)
  P->>OS: mira o toca
  OS-->>A: firma + 32 bytes PRF
  A->>W: POST /auth/verificar(firma)
  W->>D: clave pública del miembro
  W-->>A: cookie de sesión (HttpOnly)
  A->>A: HKDF(PRF) → clave que envuelve
  A->>W: GET /diario/clave
  W-->>A: clave de datos envuelta
  A->>A: desenvuelve → clave AES-GCM en memoria
```

La biometría nunca sale del dispositivo, y los 32 bytes PRF nunca salen del navegador. El servidor solo guarda la clave de datos **envuelta**, que sin la passkey o la clave de recuperación es inútil.

### Sincronizar el diario

```mermaid
sequenceDiagram
  participant UI
  participant R as DiarioRepo
  participant IDB as IndexedDB
  participant W as Worker
  UI->>R: guardar(registro)
  R->>IDB: put (en claro, en el dispositivo)
  R->>R: AES-GCM(registro) → blob
  R->>W: PUT /diario/{id} (blob, versión)
  Note over W: no puede leerlo
  W-->>R: ok / conflicto
```

Resolución de conflictos: gana la última escritura por registro. Es suficiente porque cada diario tiene un solo autor.

### Compartir y caducar

```mermaid
sequenceDiagram
  participant A as App
  participant W as Worker
  participant D as D1
  participant C as Cron (cada hora)
  A->>A: vista previa de lo que verán
  A->>W: POST /compartidos {familia, matiz?, peticion, nota?}
  W->>D: INSERT ... caduca_en = ahora + 24 h
  C->>D: DELETE WHERE caduca_en < ahora
```

## 6. Qué dato vive dónde

| Dato | Dispositivo | Cloudflare | ¿Quién puede leerlo en el servidor? |
|---|---|---|---|
| Hecho, cuerpo, impulso, juego | IndexedDB (en claro) | Blob cifrado | Nadie |
| Clave de datos | Memoria (sesión) | Envuelta | Nadie |
| Passkey | Llavero (iCloud / Google) | Clave pública | Es pública |
| Compartido de hoy | Caché | D1 en claro, 24 h | Quien administre D1 |
| Gestos | Caché | D1 en claro, 24 h | Quien administre D1 |
| Fuentes | — | Google Fonts | Google ve la IP (excepción aceptada) |

## 7. Estructura del repositorio

Hoy (`src/`):

```mermaid
flowchart LR
  App --> registro & rueda & diario & ui
  registro --> domain & rueda
  diario --> domain & registro
  rueda --> domain
  domain --> data
```

Propuesta al añadir el Worker: un monorepo pnpm con el dominio compartido solo donde haga falta.

```
com-estam/
├─ apps/
│  ├─ web/        # la PWA actual (src/ se mueve aquí)
│  └─ api/        # Worker + migraciones D1 + wrangler.toml
├─ packages/
│  └─ contratos/  # tipos de las peticiones HTTP (zod), compartidos por web y api
└─ docs/
```

`api` **no** importa `src/domain` ni `src/data`: el servidor no necesita el vocabulario. Solo comparten `contratos`.
