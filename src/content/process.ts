import type { Localized } from "./types";

export const PROCESS_STEPS: readonly { title: Localized; description: Localized }[] = [
  {
    title: { es: "Conversamos", en: "We talk" },
    description: {
      es: "Me cuentas la idea, el problema y el resultado que buscas. Sin compromiso.",
      en: "You share the idea, the problem and the outcome you want. No commitment.",
    },
  },
  {
    title: { es: "Propuesta", en: "Proposal" },
    description: {
      es: "Te devuelvo alcance, stack y un plan claro para llegar a producción.",
      en: "I come back with scope, stack and a clear path to production.",
    },
  },
  {
    title: { es: "Construyo", en: "I build" },
    description: {
      es: "Desarrollo, te muestro avances y ajustamos sobre producto real.",
      en: "I develop, show progress, and we iterate on a real product.",
    },
  },
  {
    title: { es: "Lanzamos", en: "We launch" },
    description: {
      es: "Despliegue, medición y acompañamiento para que el sistema quede vivo.",
      en: "Deploy, measurement and support so the system stays alive.",
    },
  },
];
