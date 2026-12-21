# Pendientes por confirmar

Marca cada punto cuando lo confirmes. Las rutas son relativas a la raíz del repo.
Las páginas actuales todavía leen `src/config/data.ts`, así que lo de abajo aplica al contenido nuevo (`src/content/`) y a las páginas rediseñadas.

## Cifras sin publicar

- [ ] **Alquadre: USD 800,000 procesados al mes.**
  - Dónde aparecería: caso de Alquadre, experiencia freelance, `llms.txt`, `llms-full.txt` y JSON-LD.
  - Al confirmar: en `src/content/claims.ts`, pon `confirmed: true` en `alquadre-volume`. La frase se publica sola y las pruebas dejan de prohibir la cifra. Corre `pnpm check:content`.
- [ ] **Meta Ads: presupuestos de hasta USD 3,000 al mes por cliente.**
  - Dónde aparecería: servicio de Meta Ads, experiencia de Meta Ads, `llms.txt`, `llms-full.txt` y JSON-LD.
  - Al confirmar: igual que arriba, con `ads-budget`.

## Datos publicados que conviene confirmar

- [ ] **Universidad Alejandro de Humboldt.**
  - Dónde aparece: frase de posicionamiento (`src/content/profile.ts`), `llms.txt`, `llms-full.txt` y la descripción de la persona en JSON-LD.
  - Al confirmar: se puede añadir `alumniOf` al JSON-LD (`src/lib/jsonld.ts`). Hoy no se emite porque el dato no estaba en el repo. Si no es correcto, se quita de la frase.
- [ ] **Reducción del 30 % en el tiempo de seguimiento de incidencias y 10+ proyectos de seguridad electrónica.**
  - Dónde aparece: solo en la experiencia de COP'S, en Sobre mí.
  - Al confirmar: no cambia nada. Si no puedes sostenerlos, se borran de `src/content/experience.ts`.
- [ ] **«Respondo en menos de 24 horas».**
  - Dónde aparece: contacto, preguntas frecuentes, `llms.txt` y la descripción de la página de contacto.
  - Al confirmar: no cambia nada. Si no puedes cumplirlo, se quita de `src/content/faqs.ts`, `src/i18n/ui.ts`, `src/lib/llms.ts` y `src/lib/metadata.ts`.
- [ ] **Inicio como freelance: 2022 o 2025.** Los datos del sitio dicen 2022 y `AGENTS.md` dice 2025 (y Meta Ads desde 2023).
  - Dónde aparece: experiencia en Sobre mí y `llms-full.txt`.
  - Al confirmar: se corrige el período en `src/content/experience.ts` o se actualiza `AGENTS.md`.
- [ ] **Stack de Alquadre: Prisma o NestJS.** La ficha del proyecto dice Prisma y la lista de plataformas anterior decía NestJS. Se publicó Prisma.
  - Al confirmar: si usa NestJS, se añade a `stack` en `src/content/projects.ts`.
- [ ] **Nombre del agente de Tropico: Carlos o Guacama.** Las capturas dicen Guacama y los textos anteriores decían Carlos. Ahora se escribe «un agente de IA financiero», sin nombre.
  - Al confirmar: se añade el nombre en `src/content/projects.ts`.
- [ ] **GitHub Copilot Dev Days: ganador o medalla de plata.** El texto dice «Ganador» y antes llevaba un icono de segundo lugar.
  - Dónde aparece: reconocimientos en Sobre mí, `llms.txt`, `llms-full.txt` y el `award` del JSON-LD.
  - Al confirmar: si fue segundo lugar, se corrige `src/content/recognitions.ts`.

## Capturas de Alquadre

- [ ] **Las capturas `01.webp` y `02.webp` de `public/projects/invictus-erp/` no se usan.**
  - El sitio no las enlaza, pero los archivos siguen en `public/`.
  - Recomendación: borrarlas.
- [ ] **¿Puede el caso de Alquadre mostrar la marca del cliente?** Las capturas `03.webp` y `04.webp`, que sí se usan, muestran su nombre.
  - El JSON-LD ya las omite, y no deben usarse en imágenes para redes.
  - Al confirmar que sí: se quita `shotsShowClientBrand` en `src/content/projects.ts` si quieres que aparezcan en el JSON-LD. Si no: hay que tachar la marca y renombrar la carpeta, o dejar el caso sin capturas.

## Material que falta

- [ ] **CV.** No existe el archivo, así que no hay enlace de descarga. Cuando lo entregues, se añade a `public/` y se enlaza.
- [ ] **Capturas de COPS Platform.** El caso sale solo con texto. Con capturas sin datos reales, se agregan a `shots`.
- [ ] **Capturas de Churupitos en mayor resolución.** Las actuales miden 512 × 410 y no se pueden mostrar más grandes. Con versiones de al menos 1280 de ancho, se reemplazan.

## Repositorios y limpieza

- [ ] **Cinco repositorios responden 404 (privados):** `raor00/Tropico`, `raor00/v0-ip-hone-store-erp`, `raor00/alcuadre`, `raor00/Heavenly` y `churupitos/frontend-churupitos`. El contenido nuevo no los enlaza.
  - Al confirmar: si haces público alguno, se añade `repoUrl` al proyecto y se ajusta la prueba en `src/testing/guards.ts`.
- [ ] **`raor00/dolarYA`.** No estaba entre los que se sabe que funcionan ni entre los que fallan, así que no se enlazó.
  - Al confirmar que es público: se añade `repoUrl` en `src/content/projects.ts`.
- [ ] **`public/logo.png` (608 KB) ya no se usa.** El JSON-LD apunta ahora a `/icons/icon-512.png`.
  - Recomendación: borrarlo con `git rm public/logo.png`.
- [ ] **`src/app/api/github/repos/route.ts` es un proxy abierto que nada en `src` usa.**
  - Recomendación: eliminarlo.
