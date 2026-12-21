# roviedo.dev

Portfolio de **Rafael Oviedo**: software a medida, SaaS, ERPs, agentes de IA y pauta paga en Meta Ads.

**Sitio:** [roviedo.dev](https://roviedo.dev) · **Contacto:** [devraor00@gmail.com](mailto:devraor00@gmail.com)

Next.js 15 (App Router), TypeScript, Tailwind CSS v4 y la fuente Archivo. Se despliega en Vercel.

## Rutas

El idioma es parte de la URL: español en la raíz e inglés bajo `/en`. Cada idioma tiene su propio layout raíz.

| Español | Inglés | Qué hay |
|---|---|---|
| `/` | `/en` | Presentación, reconocimientos, servicios, casos, proceso y preguntas |
| `/proyectos` | `/en/projects` | Destacados y lista completa |
| `/proyectos/[slug]` | `/en/projects/[slug]` | Caso: problema, solución y resultado |
| `/sobre-mi` | `/en/about` | Biografía, experiencia y stack |
| `/contacto` | `/en/contact` | Formulario y canales directos |
| `/tokenmaxxing` | `/en/tokenmaxxing` | Consumo de tokens de IA |

La página 404 es una sola (`src/app/global-not-found.tsx`) y muestra los dos idiomas.

## Cómo funciona el contenido

- `src/content/` es la única fuente de datos: perfil, servicios, proyectos, experiencia, reconocimientos, preguntas, proceso y stack. Cada texto visible lleva `es` y `en`.
- `src/i18n/ui.ts` tiene solo textos de interfaz (botones, etiquetas, errores).
- Las páginas, los metadatos, el JSON-LD, `llms.txt`, `llms-full.txt` y el sitemap salen de esos archivos. Para cambiar un dato se edita ahí y nada más.
- Al editar un proyecto, un servicio, las preguntas o el perfil, sube a mano su `updatedAt` o `*_UPDATED_AT` en `src/content/`: el sitemap los usa como fecha de modificación (`lastModified`).
- Los elementos de `scope` se escriben en minúscula (salvo siglas y nombres propios); el sitio los une en una frase o les pone mayúscula en las listas.
- Las cifras sin confirmar viven en `src/content/claims.ts` y no se publican hasta poner `confirmed: true`. Los pendientes están en `docs/pendientes-rafael.md`.

## Scripts

```bash
pnpm install
pnpm dev             # desarrollo
pnpm build           # compilación de producción
pnpm start           # sirve la compilación
pnpm lint
pnpm check:content   # pruebas (bun test): contenido, SEO, llms.txt, analítica y formulario
pnpm check           # pruebas, tsc y lint
pnpm check:html      # revisa el HTML generado; requiere un build previo
pnpm tokenmaxxing    # regenera src/data/tokenmaxxing.json desde los registros locales
pnpm exec tsc --noEmit
```

Las pruebas necesitan [Bun](https://bun.sh).

Para revisar lo que reciben los buscadores, compila y revisa el HTML:

```bash
pnpm build && pnpm check:html
```

`check:html` lee `.next/server/app` y comprueba cada página pública en los dos idiomas: texto principal, `lang`, título y descripción únicos, canonical y hreflang, enlace a `llms.txt`, imagen social, un solo H1, JSON-LD, FAQ igual al texto visible y enlaces internos. Las zonas marcadas con `data-live` (cifras de Tokenmaxxing) quedan fuera de las revisiones de texto.

## Variables de entorno

Todas son opcionales. Las `NEXT_PUBLIC_*` se leen al compilar, así que un cambio pide un nuevo despliegue.

| Variable | Para qué sirve | Sin ella |
|---|---|---|
| `CONTACT_EMAIL` | Buzón que recibe el formulario | `devraor00@gmail.com` |
| `RESEND_API_KEY` | Envía el correo con [Resend](https://resend.com) | El envío pasa por FormSubmit, que también queda de respaldo si Resend falla |
| `RESEND_FROM` | Remitente en Resend | `roviedo.dev <onboarding@resend.dev>` |
| `NEXT_PUBLIC_SITE_URL` | URL canónica | El dominio de producción de Vercel o `https://roviedo.dev` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Número con código de país (8 a 15 dígitos) | No aparece ningún enlace de WhatsApp |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | ID de Google Analytics 4 (`G-XXXXXXXXXX`) | No se carga Google Analytics |
| `NEXT_PUBLIC_META_PIXEL_ID` | ID del Meta Pixel (solo dígitos) | No se carga el Pixel |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Código de verificación de Search Console | No se añade la etiqueta |

## Analítica y leads

Vercel Web Analytics y Speed Insights están siempre activos. Para activar GA4 o el Pixel:

1. Añade `NEXT_PUBLIC_GA_MEASUREMENT_ID` o `NEXT_PUBLIC_META_PIXEL_ID` en Vercel (Settings, Environment Variables).
2. Vuelve a desplegar.
3. Verifica en DebugView (GA4) o en el Administrador de eventos (Meta).

Un ID con formato inválido se ignora.

**Conversiones a marcar:**

| Acción | GA4 (evento clave) | Meta Pixel |
|---|---|---|
| Formulario enviado | `generate_lead` | `Lead` |
| Clic en WhatsApp | `whatsapp_click` | `Contact` |
| Clic o copia del correo | `email_click` | `Contact` |

Otros eventos: `contact_form_start`, `contact_submit_error`, `cta_hire_click`, `cta_contact_click`, `project_card_open`, `project_demo_open`, `project_live_click`, `github_click`, `linkedin_click`, `language_switch` y `section_view`. En Vercel cada evento lleva como máximo dos propiedades, y ninguno lleva datos personales.

**Origen del lead:** en la primera visita de la sesión se guardan los parámetros `utm_*`, el dominio de referencia y la página de entrada. Esos datos llegan en el correo del formulario, bajo «Origen».

**Cookies y consentimiento:** GA4 y el Meta Pixel instalan cookies. Si recibes visitas desde la Unión Europea, puede que necesites pedir consentimiento antes de activarlos. El sitio no incluye un aviso de cookies.

## Reconocimientos

- Dev3pack Global Hackathon 2026, con Tropico Wallet: #1 Venezuela, Top 9 LATAM, #28 de 386.
- Dev3Pack Solana, 2ª edición 2026, con Fiapact: #2.
- Platanus · Anthropic Hackathon 2026, con Llave.
