# Portfolio — roviedo.dev

Portfolio de **Rafael Oviedo**: software a medida, SaaS, ERPs, agentes de IA y pauta paga en Meta Ads.

## Stack
- **Framework**: Next.js 15 (App Router), TypeScript estricto
- **Estilos**: Tailwind CSS v4 (`@import "tailwindcss"` en globals.css, NO directivas `@tailwind`)
- **Animaciones**: solo CSS; no hay librería de animación ni de gráficos
- **Fuente**: Archivo variable (`next/font/google`, eje `wdth`)
- **Package manager**: pnpm (instala y quita con `--ignore-workspace`); las pruebas corren con Bun
- **Deploy**: Vercel (conectado al repo GitHub `raor00/my-portfolio`)

## Diseño
- Solo tema claro. Los colores y la escala tipográfica se definen únicamente en `src/app/globals.css`
- Fondo `--paper`, sección alterna `--mist`, sección oscura y pie `--petrol`, texto `--ink` / `--ink-2`
- `--amber` es el relleno del botón principal (texto en `--ink`, nunca blanco); `--amber-ink` cuando es texto
- Titulares Archivo expandida (116 %, peso 640); cuerpo 16–17 px; nada por debajo de 14 px
- Sin tarjetas como patrón, degradados, vidrio, monoespaciada, etiquetas en mayúsculas ni cadenas con punto medio
- Objetivos táctiles de 44 px o más y foco visible

## Estructura de páginas
El idioma es parte de la URL: español en la raíz e inglés bajo `/en`, con un layout raíz por idioma en `src/app/(es)` y `src/app/(en)`.

| Español | Inglés |
|---|---|
| `/` | `/en` |
| `/proyectos` y `/proyectos/[slug]` | `/en/projects` y `/en/projects/[slug]` |
| `/sobre-mi` | `/en/about` |
| `/contacto` | `/en/contact` |
| `/tokenmaxxing` | `/en/tokenmaxxing` |

- Las rutas son finas (metadatos y `<Vista lang="…" />`); las vistas de `src/views/` son componentes de servidor
- Todo enlace interno sale de `src/lib/routes.ts`
- `"use client"` solo en islas: menú móvil, analítica, formulario de contacto, copiar correo y dashboard de Tokenmaxxing
- La 404 es `src/app/global-not-found.tsx`

## Internacionalización
- El cambio de idioma es un enlace a la misma página en el otro idioma; no hay detección automática ni estado en el cliente
- `src/i18n/ui.ts`: textos de interfaz (`getUi(lang)`); `src/i18n/tokenmaxxing.ts`: textos de Tokenmaxxing
- Español natural de Venezuela con tuteo; el voseo está prohibido y las pruebas lo detectan

## Contenido
- `src/content/` es la única fuente de datos (perfil, servicios, proyectos, experiencia, reconocimientos, preguntas, proceso y stack), con `es` y `en`
- De ahí salen páginas, metadatos, JSON-LD, `llms.txt`, `llms-full.txt` y sitemap. Al editar, actualiza `updatedAt`
- No inventes métricas, clientes, fechas ni resultados. Las cifras sin confirmar viven en `src/content/claims.ts` y no se publican; los pendientes están en `docs/pendientes-rafael.md`

## Animación
- Solo transiciones CSS cortas en enlaces, botones e imágenes; la media del hero se asienta una vez con `transform`
- Ningún contenido renderizado en servidor puede quedar oculto (sin `opacity:0` ni contadores)
- `prefers-reduced-motion` apaga todo

## Verificación
- `pnpm check` (pruebas, tsc y lint)
- `pnpm build && pnpm check:html`
- En HTML, marca con `data-live` las cifras que cambian con el snapshot diario

## Reglas importantes
- Git: rama `main`, historial limpio
- `.gitignore` incluye `.next/` y `node_modules/`

## Tokenmaxxing
- Manual refresh: `bun scripts/tokenmaxxing/index.ts`; writes `src/data/tokenmaxxing.json`.
- Paseo schedule `tokenmaxxing-daily-refresh` (`9d69fcf0`) runs `scripts/tokenmaxxing-daily-sync.sh` daily at 23:30 America/Caracas with `pi/opencode-go/deepseek-v4.1-flash`; the script refreshes the snapshot, commits only `src/data/tokenmaxxing.json`, and pushes `main` so Vercel deploys the updated page. It skips when the branch is not `main` or local `main` differs from `origin/main`, and refuses to push if the remote moved during generation.
- The old launchd job `dev.roviedo.tokenmaxxing` was disabled because macOS blocked launchd access to `~/Documents` with `Operation not permitted`; do not re-enable it without resolving that permission boundary and reviewing its commit/push behavior.
