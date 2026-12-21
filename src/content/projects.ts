import type { ServiceId } from "@/lib/site";
import type { Localized } from "./types";

export type ProjectStatus = "live" | "live-demo" | "hackathon" | "implemented" | "in-use" | "evolving" | "private";

export const STATUS_LABELS: Record<ProjectStatus, Localized> = {
  live: { es: "En producción", en: "In production" },
  "live-demo": { es: "Demo en vivo", en: "Live demo" },
  hackathon: { es: "Hackathon", en: "Hackathon" },
  implemented: { es: "Implementado", en: "Implemented" },
  "in-use": { es: "En uso", en: "In use" },
  evolving: { es: "En evolución", en: "Evolving" },
  private: { es: "Privado", en: "Private" },
};

export interface Shot {
  src: string;
  width: number;
  height: number;
  alt: Localized;
  caption: Localized;
}

export interface Project {
  slug: string;
  title: Localized;
  headline: Localized;
  /** One or two sentences, at most 160 characters: meta description and list line. */
  summary: Localized;
  description: Localized;
  role: Localized;
  status: ProjectStatus;
  featured: boolean;
  /** Software you use, as opposed to a website: drives the JSON-LD type. */
  isApp: boolean;
  service: Exclude<ServiceId, "otro">;
  problem: Localized;
  solution: Localized;
  results: Localized<string[]>;
  /** Modules named in the description, shown where a case has no screenshots. */
  scope?: Localized<string[]>;
  stack: string[];
  shots: Shot[];
  /** Keeps the shots out of metadata, OG images and structured data. */
  shotsShowClientBrand?: boolean;
  liveUrl?: string;
  repoUrl?: string;
  updatedAt: string;
}

const RECENT = "2026-12-01";
const EARLIER = "2026-11-19";

const same = (value: string): Localized => ({ es: value, en: value });

const wide = { width: 1280, height: 800 };
const small = { width: 512, height: 410 };
const phone = { width: 780, height: 1688 };

/** Ordered as they are listed on the site: featured first. */
export const PROJECTS: readonly Project[] = [
  {
    slug: "tropico-wallet",
    title: same("Tropico Wallet"),
    headline: {
      es: "Wallet Solana que conecta USDC con la banca venezolana en tiempo real",
      en: "Solana wallet bridging USDC and the Venezuelan banking system in real time",
    },
    summary: {
      es: "Wallet no custodial en Solana que conecta USDC con Pago Móvil, con un agente de IA financiero.",
      en: "Non-custodial Solana wallet connecting USDC with Pago Móvil, with an AI financial agent.",
    },
    description: {
      es: "Tropico Wallet es una wallet no custodial en Solana que actúa como riel entre USDC y el sistema bancario venezolano (Pago Móvil). Incluye BsX, un protocolo JIT propio en Anchor, y un agente de IA financiero construido sobre el runtime Lumen.",
      en: "Tropico Wallet is a non-custodial Solana wallet acting as a rail between USDC and the Venezuelan banking system (Pago Móvil). It includes BsX, a custom JIT Anchor protocol, and an AI financial agent built on the Lumen runtime.",
    },
    role: { es: "Arquitectura full-stack, Anchor y agente de IA", en: "Full-stack architecture, Anchor and AI agent" },
    status: "live-demo",
    featured: true,
    isApp: true,
    service: "ai",
    problem: {
      es: "Venezuela opera con dos sistemas monetarios paralelos sin un puente digital confiable entre USDC on-chain y la banca local.",
      en: "Venezuela runs two parallel monetary systems with no reliable digital bridge between on-chain USDC and local banking.",
    },
    solution: {
      es: "Se diseñó un protocolo JIT (BsX) en Anchor que mintea y quema entre USDC y BsX, conectado a Pago Móvil, con un agente de IA que asiste las transacciones.",
      en: "A JIT protocol (BsX) in Anchor mints and burns between USDC and BsX, connected to Pago Móvil, with an AI agent that assists transactions.",
    },
    results: {
      es: [
        "Protocolo Anchor propio con más de 25 rutas: wallet de consumo, pagos a comercios, P2P, yield y firma offline.",
        "Interfaz en 4 idiomas (ES, EN, PT, FR) con i18n propio.",
        "Integración con bot de WhatsApp mediante Cloud API.",
        "#1 Venezuela, Top 9 LATAM y #28 entre 386 proyectos en Dev3pack 2026.",
      ],
      en: [
        "Custom Anchor program with 25+ routes: consumer wallet, merchant payments, P2P, yield and offline signing.",
        "Interface in 4 languages (ES, EN, PT, FR) with custom i18n.",
        "WhatsApp bot integration via Cloud API.",
        "#1 Venezuela, Top 9 LATAM and #28 of 386 projects at Dev3pack 2026.",
      ],
    },
    stack: ["Solana", "Anchor", "Next.js", "TypeScript", "AI Agent"],
    shots: [
      {
        ...wide,
        src: "/projects/tropico-wallet/01.webp",
        alt: { es: "Tropico Wallet: pantalla de wallet y saldo", en: "Tropico Wallet: wallet and balance screen" },
        caption: { es: "Wallet y saldo en tiempo real", en: "Real-time wallet and balance" },
      },
      {
        ...wide,
        src: "/projects/tropico-wallet/02.webp",
        alt: { es: "Tropico Wallet: envío a Pago Móvil", en: "Tropico Wallet: Pago Móvil transfer flow" },
        caption: { es: "Envío a Pago Móvil venezolano", en: "Send to Venezuelan Pago Móvil" },
      },
      {
        ...wide,
        src: "/projects/tropico-wallet/03.webp",
        alt: { es: "Tropico Wallet: agente de IA financiero", en: "Tropico Wallet: AI financial agent" },
        caption: { es: "Agente de IA financiero", en: "AI financial agent" },
      },
    ],
    liveUrl: "https://tropico.vercel.app",
    updatedAt: EARLIER,
  },
  {
    slug: "fiapact",
    title: same("Fiapact"),
    headline: {
      es: "Crédito productivo con custodia y auditoría en Solana",
      en: "Purpose-bound productive credit with custody and auditing on Solana",
    },
    summary: {
      es: "Crédito para trabajar que paga directo al proveedor y queda auditado en Solana. #2 en Dev3Pack Solana 2026.",
      en: "Work credit paid straight to the supplier and audited on Solana. #2 at Dev3Pack Solana 2026.",
    },
    description: {
      es: "Fiapact financia una compra concreta para trabajar, paga directamente al proveedor y recupera el crédito desde los ingresos del beneficiario. Construido sobre Solana devnet con Anchor, PWA multi-rol y auditoría pública de eventos on-chain.",
      en: "Fiapact funds a concrete work-related purchase, pays the supplier directly and recovers the credit from the beneficiary's income. Built on Solana devnet with Anchor, a multi-role PWA and public on-chain event auditing.",
    },
    role: { es: "Arquitectura full-stack, Anchor y producto", en: "Full-stack architecture, Anchor and product" },
    status: "live-demo",
    featured: true,
    isApp: true,
    service: "webapp",
    problem: {
      es: "Personas y negocios pequeños necesitan financiar inventario, herramientas o cursos, pero el crédito informal pierde trazabilidad y el dinero puede desviarse de su propósito.",
      en: "Individuals and small businesses need to finance inventory, tools or courses, but informal credit lacks traceability and money can drift from its purpose.",
    },
    solution: {
      es: "Se diseñó un Pact on-chain: un financiador verificado fondea un propósito específico, el programa paga al proveedor y los repagos salen de los ingresos del beneficiario. Solana es la capa auditable de custodia, niveles y eventos.",
      en: "An on-chain Pact: a verified funder finances a specific purpose, the program pays the supplier and repayments come from the beneficiary's income. Solana is the auditable custody, level and event layer.",
    },
    results: {
      es: [
        "#2 en Dev3Pack Solana, segunda edición 2026.",
        "Programa Anchor desplegado en devnet con 23 instrucciones y 29 eventos.",
        "PWA multi-rol para beneficiario, financiador, proveedor y oficial.",
        "Auditoría pública con eventos enlazados al explorer de Solana.",
      ],
      en: [
        "#2 at Dev3Pack Solana, second edition 2026.",
        "Anchor program deployed on devnet with 23 instructions and 29 events.",
        "Multi-role PWA for borrower, funder, supplier and officer.",
        "Public audit trail with events linked to the Solana explorer.",
      ],
    },
    stack: ["Solana", "Anchor", "Next.js", "PWA", "TypeScript"],
    shots: [
      {
        ...phone,
        src: "/projects/fiapact/01-borrower-profile-levels.webp",
        alt: { es: "Fiapact: perfil del beneficiario y niveles de crédito", en: "Fiapact: borrower profile and credit levels" },
        caption: { es: "Perfil del beneficiario y niveles", en: "Borrower profile and levels" },
      },
      {
        ...phone,
        src: "/projects/fiapact/03-borrower-pact-confirm-modal.webp",
        alt: { es: "Fiapact: confirmación del pacto", en: "Fiapact: pact confirmation" },
        caption: { es: "Confirmación del pacto", en: "Pact confirmation" },
      },
      {
        width: 1440,
        height: 900,
        src: "/projects/fiapact/10-public-audit.webp",
        alt: { es: "Fiapact: página pública de auditoría on-chain", en: "Fiapact: public on-chain audit page" },
        caption: { es: "Auditoría pública on-chain", en: "Public on-chain audit" },
      },
    ],
    liveUrl: "https://fiapact.vercel.app",
    repoUrl: "https://github.com/raor00/fiapact",
    updatedAt: RECENT,
  },
  {
    slug: "llave",
    title: same("Llave"),
    headline: {
      es: "Marketplace de alquiler venezolano con un agente de IA y sin depósitos abusivos",
      en: "Venezuelan rental marketplace with an AI agent and no abusive advance deposits",
    },
    summary: {
      es: "Marketplace de alquiler sin meses de depósito, con Llavero, un agente de IA sobre Claude API.",
      en: "Rental marketplace without months of deposit, with Llavero, an AI agent on Claude API.",
    },
    description: {
      es: "Llave es un marketplace de alquiler venezolano que elimina los depósitos de meses por adelantado, habituales en el mercado local. Incluye Llavero, un agente de IA sobre Claude API que ayuda a ambas partes a usar la plataforma.",
      en: "Llave is a Venezuelan rental marketplace that removes the months-in-advance deposits standard in the local market. It includes Llavero, an AI agent on Claude API that helps both parties use the platform.",
    },
    role: { es: "Full-stack y agente de IA con Claude API", en: "Full-stack and AI agent with Claude API" },
    status: "hackathon",
    featured: true,
    isApp: true,
    service: "ai",
    problem: {
      es: "El mercado de alquiler en Venezuela exige depósitos de varios meses por adelantado y excluye a inquilinos con capacidad real de pago.",
      en: "The Venezuelan rental market demands multi-month advance deposits, excluding renters with real payment capacity.",
    },
    solution: {
      es: "Se construyó un marketplace con un modelo de garantía alternativo y Llavero, un agente de IA que asiste a los usuarios durante el alquiler.",
      en: "A marketplace with an alternative guarantee model and Llavero, an AI agent that assists users throughout the rental process.",
    },
    results: {
      es: [
        "Agente Llavero integrado con Claude API para soporte conversacional.",
        "Flujo de alquiler sin depósitos tradicionales.",
        "Seleccionado en Platanus · Anthropic Hackathon 2026.",
      ],
      en: [
        "Llavero agent integrated with Claude API for conversational support.",
        "Rental flow without traditional deposits.",
        "Selected at Platanus · Anthropic Hackathon 2026.",
      ],
    },
    stack: ["Claude API", "Next.js", "AI Agent", "Marketplace"],
    shots: [],
    repoUrl: "https://github.com/raor00/llave",
    updatedAt: EARLIER,
  },
  {
    slug: "cops-platform",
    title: same("COPS Platform"),
    headline: {
      es: "Plataforma empresarial para soporte y operación técnica",
      en: "Enterprise platform for support and technical operations",
    },
    summary: {
      es: "Tickets, seguimiento de casos y control del ciclo de atención en un solo sistema.",
      en: "Tickets, case tracking and support lifecycle control in one system.",
    },
    description: {
      es: "COPS Platform centraliza el soporte de una empresa tecnológica con módulos de tickets, seguimiento de casos, estados y control operativo para mejorar los tiempos de respuesta.",
      en: "COPS Platform centralizes support for a tech company with ticketing, case tracking, status workflows and operational control to improve response times.",
    },
    role: { es: "Arquitectura y desarrollo full stack", en: "Architecture and full stack development" },
    status: "implemented",
    featured: true,
    isApp: true,
    service: "erp",
    problem: {
      es: "La gestión de soporte estaba repartida entre varios canales y no había trazabilidad clara por caso.",
      en: "Support was fragmented across channels and there was no clear case traceability.",
    },
    solution: {
      es: "Se diseñó una plataforma con flujo de tickets, estado por caso y visibilidad operativa para agilizar la atención.",
      en: "A platform with ticket workflows, case status tracking and operational visibility to speed up support.",
    },
    results: {
      es: [
        "Seguimiento de casos con historial claro por cliente.",
        "Mejor control interno para priorizar y cerrar tickets.",
        "Base sólida para hacer crecer la operación de soporte.",
      ],
      en: [
        "Case tracking with a clear history per customer.",
        "Better internal control to prioritize and close tickets.",
        "Solid foundation to scale support operations.",
      ],
    },
    scope: {
      es: ["Tickets", "Seguimiento de casos", "Estados", "Control operativo"],
      en: ["Ticketing", "Case tracking", "Status workflows", "Operational control"],
    },
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Workflow"],
    shots: [],
    repoUrl: "https://github.com/raor00/cops-platform",
    updatedAt: EARLIER,
  },
  {
    slug: "churupitos-finanzas",
    title: same("Churupitos"),
    headline: {
      es: "App de finanzas personales hecha para Venezuela",
      en: "Personal finance app built for Venezuela",
    },
    summary: {
      es: "Gastos, cuentas y metas en dólares, bolívares y USDT, con tasas en vivo. PWA instalable.",
      en: "Expenses, accounts and goals in USD, bolívares and USDT with live rates. Installable PWA.",
    },
    description: {
      es: "Churupitos es una app de finanzas personales para el día a día venezolano: registrar ingresos y gastos, ver saldos por cuenta, convertir entre Bs, USD y USDT con tasas en vivo y organizar suscripciones y metas. PWA instalable en iOS y Android, con frontend en React y API NestJS y PostgreSQL en producción.",
      en: "Churupitos is a personal finance app for everyday life in Venezuela: log income and expenses, see balances by account, convert between Bs, USD and USDT with live rates, and organize subscriptions and goals. Installable PWA on iOS and Android, with a React frontend and a NestJS and PostgreSQL API in production.",
    },
    role: { es: "Producto, frontend y arquitectura de la API", en: "Product, frontend and API architecture" },
    status: "live",
    featured: true,
    isApp: true,
    service: "webapp",
    problem: {
      es: "En Venezuela se opera en bolívares, dólares y USDT a la vez. Las apps genéricas no entienden tasas paralelas, cuentas mixtas ni el hábito de anotar un gasto rápido.",
      en: "Venezuela runs on bolívares, dollars and USDT at the same time. Generic apps don't handle parallel rates, mixed accounts or the habit of logging a quick expense.",
    },
    solution: {
      es: "Se construyó una PWA con autenticación (correo y PIN), cuentas, movimientos, categorías, suscripciones, metas y una calculadora de cambio con BCV y paralelo. Backend propio con NestJS, Postgres y Redis.",
      en: "A PWA with auth (email and PIN), accounts, transactions, categories, subscriptions, goals and an FX calculator with BCV and parallel rates. Custom backend with NestJS, Postgres and Redis.",
    },
    results: {
      es: [
        "App en producción en app.churupitos.com, instalable como PWA.",
        "Multimoneda real: USD, Bs y USDT con tasas en vivo.",
        "Cuentas, gastos, transferencias, suscripciones y metas de ahorro.",
      ],
      en: [
        "Live app at app.churupitos.com, installable as a PWA.",
        "Real multi-currency: USD, Bs and USDT with live rates.",
        "Accounts, expenses, transfers, subscriptions and savings goals.",
      ],
    },
    stack: ["React", "Vite", "NestJS", "PostgreSQL", "Redis", "PWA"],
    shots: [
      {
        ...small,
        src: "/projects/churupitos/01.webp",
        alt: { es: "Churupitos: panel con patrimonio y tasas en vivo", en: "Churupitos: dashboard with net worth and live rates" },
        caption: { es: "Visión general: patrimonio, ingresos y tasas en vivo", en: "Overview: net worth, income and live rates" },
      },
      {
        ...small,
        src: "/projects/churupitos/02.webp",
        alt: { es: "Churupitos: movimientos en varias monedas", en: "Churupitos: multi-currency ledger" },
        caption: { es: "Movimientos en USD, Bs y USDT", en: "Ledger in USD, Bs and USDT" },
      },
      {
        ...small,
        src: "/projects/churupitos/03.webp",
        alt: { es: "Churupitos: calculadora de cambio BCV y paralelo", en: "Churupitos: BCV and parallel FX calculator" },
        caption: { es: "Calculadora BCV y paralelo", en: "BCV and parallel FX calculator" },
      },
      {
        ...small,
        src: "/projects/churupitos/04.webp",
        alt: { es: "Churupitos: apartados de ahorro y metas", en: "Churupitos: savings buckets and goals" },
        caption: { es: "Metas y apartados de ahorro", en: "Savings buckets and goals" },
      },
    ],
    liveUrl: "https://app.churupitos.com",
    updatedAt: EARLIER,
  },
  {
    slug: "alquadre",
    title: same("Alquadre"),
    headline: {
      es: "ERP white-label para retail y caja multi-tienda",
      en: "White-label ERP for multi-store retail and checkout",
    },
    summary: {
      es: "Inventario, ventas, facturación y caja para varias tiendas en una sola plataforma white-label.",
      en: "Inventory, sales, invoicing and cash control for multiple stores in one white-label platform.",
    },
    description: {
      es: "Alquadre es un ERP white-label para retail y caja multi-tienda: inventario, ventas, facturación, caja y reportes operativos, con marca y módulos configurados por tenant. Corre en producción sobre Next.js, PostgreSQL y Prisma, con despliegues multi-tenant en VPS.",
      en: "Alquadre is a white-label ERP for multi-store retail and checkout: inventory, sales, invoicing, cash control and operational reporting, with tenant-specific branding and modules. It runs in production on Next.js, PostgreSQL and Prisma, with multi-tenant VPS deployments.",
    },
    role: { es: "Arquitectura y desarrollo full stack", en: "Full stack architecture and development" },
    status: "private",
    featured: true,
    isApp: true,
    service: "erp",
    problem: {
      es: "Las tiendas dependían de planillas y sistemas desconectados para controlar inventario, ventas, caja y facturación.",
      en: "Stores relied on spreadsheets and disconnected systems to control inventory, sales, cash and invoicing.",
    },
    solution: {
      es: "Se construyó una plataforma ERP white-label y multi-tenant con inventario, ventas, facturación, caja, reportes y configuración por tienda.",
      en: "A white-label, multi-tenant ERP with inventory, sales, invoicing, cash control, reporting and per-store configuration.",
    },
    results: {
      es: [
        "Operación centralizada para varias tiendas y tenants.",
        "Inventario, ventas, caja y facturación en una sola plataforma.",
        "Despliegues white-label con configuración por tenant.",
      ],
      en: [
        "Centralized operations across multiple stores and tenants.",
        "Inventory, sales, cash control and invoicing in one platform.",
        "White-label deployments with tenant-specific configuration.",
      ],
    },
    stack: ["Next.js", "PostgreSQL", "Prisma", "TypeScript", "Tailwind CSS"],
    shotsShowClientBrand: true,
    // Shots 01 and 02 are intentionally unused: never reference them.
    shots: [
      {
        ...wide,
        src: "/projects/invictus-erp/03.webp",
        alt: { es: "Alquadre: registro de ventas", en: "Alquadre: sales register" },
        caption: { es: "Registro de ventas", en: "Sales register" },
      },
      {
        ...wide,
        src: "/projects/invictus-erp/04.webp",
        alt: { es: "Alquadre: reportes de cierre de tienda", en: "Alquadre: store closing reports" },
        caption: { es: "Reportes de cierre", en: "Closing reports" },
      },
    ],
    updatedAt: RECENT,
  },
  {
    slug: "iparts-platform",
    title: same("iParts Platform"),
    headline: {
      es: "ERP operativo en producción para una operación especializada",
      en: "Operational ERP in production for a specialized operation",
    },
    summary: {
      es: "ERP privado con trazabilidad, control financiero e inventario para una operación especializada.",
      en: "Private ERP with traceability, financial control and inventory for a specialized operation.",
    },
    description: {
      es: "ERP operativo en producción para una operación especializada. Centraliza trazabilidad, control financiero, inventario y flujos internos en una plataforma full-stack. Se omiten el alcance funcional y los datos operativos por confidencialidad.",
      en: "Operational ERP in production for a specialized operation. It centralizes traceability, financial control, inventory and internal workflows in a full-stack platform. Functional scope and operational details are omitted for confidentiality.",
    },
    role: { es: "Arquitectura del producto, API y frontend", en: "Product architecture, API and frontend" },
    status: "private",
    featured: true,
    isApp: true,
    service: "erp",
    problem: {
      es: "La operación dependía de procesos dispersos y herramientas desconectadas para seguimiento interno, inventario, control financiero y trabajo diario.",
      en: "Operations depended on scattered processes and disconnected tools for internal tracking, inventory, financial control and daily work.",
    },
    solution: {
      es: "Se construyó una plataforma modular full-stack con reglas de negocio centralizadas, permisos internos, trazabilidad operativa y manejo financiero consistente.",
      en: "A modular full-stack platform with centralized business rules, internal permissions, operational traceability and consistent financial handling.",
    },
    results: {
      es: [
        "Operación centralizada en una sola plataforma.",
        "Trazabilidad interna de principio a fin.",
        "Control financiero e inventario integrados.",
      ],
      en: [
        "Operations centralized in one platform.",
        "End-to-end internal traceability.",
        "Integrated financial and inventory control.",
      ],
    },
    stack: ["Next.js", "NestJS", "Prisma", "PostgreSQL", "TypeScript"],
    shots: [],
    updatedAt: RECENT,
  },
  {
    slug: "erp-tienda-iphone",
    title: { es: "ERP para tienda iPhone", en: "iPhone store ERP" },
    headline: {
      es: "ERP para controlar toda una operación comercial",
      en: "ERP for end-to-end control of a retail operation",
    },
    summary: {
      es: "Inventario, ventas, clientes, reparaciones y reportes conectados en un mismo panel.",
      en: "Inventory, sales, customers, repairs and reports connected in one dashboard.",
    },
    description: {
      es: "ERP diseñado para una tienda de iPhone con enfoque operativo: centraliza los procesos clave del negocio para reducir la fricción diaria y decidir con datos.",
      en: "ERP designed for an iPhone store with an operational focus: it centralizes core business processes to reduce daily friction and support data-driven decisions.",
    },
    role: { es: "Producto, backend y frontend", en: "Product, backend and frontend" },
    status: "implemented",
    featured: true,
    isApp: true,
    service: "erp",
    problem: {
      es: "El equipo trabajaba con procesos dispersos para inventario, ventas y reparaciones, y eso generaba retrabajo.",
      en: "The team ran disconnected inventory, sales and repair processes, causing rework.",
    },
    solution: {
      es: "Se construyó un ERP modular para centralizar la operación y generar reportes útiles para las decisiones comerciales.",
      en: "A modular ERP to centralize operations and deliver useful reports for commercial decisions.",
    },
    results: {
      es: [
        "Operación más ordenada entre ventas e inventario.",
        "Mejor visibilidad sobre clientes y reparaciones.",
        "Reportes para el seguimiento financiero y operativo.",
      ],
      en: [
        "Cleaner day-to-day operations across sales and inventory.",
        "Better visibility over customers and repairs.",
        "Reports for financial and operational tracking.",
      ],
    },
    stack: ["Next.js", "TypeScript", "Supabase", "ERP"],
    shots: [],
    updatedAt: EARLIER,
  },
  {
    slug: "iparts-servicio-repuestos",
    title: { es: "Sistema operativo interno", en: "Internal operating system" },
    headline: {
      es: "Sistema interno para soporte y control comercial",
      en: "Internal system for support and commercial control",
    },
    summary: {
      es: "Soporte, seguimiento, insumos y ventas en una sola plataforma interna.",
      en: "Support, tracking, supplies and sales in one internal platform.",
    },
    description: {
      es: "Sistema operativo interno que centraliza soporte, seguimiento, control de insumos y ventas en una sola plataforma. Se omite el alcance operativo por confidencialidad.",
      en: "Internal operating system that centralizes support, tracking, supplies control and sales in one platform. Operational scope omitted for confidentiality.",
    },
    role: { es: "Desarrollo full stack", en: "Full stack development" },
    status: "private",
    featured: false,
    isApp: true,
    service: "erp",
    problem: {
      es: "Los flujos de soporte y control comercial vivían separados, sin un sistema común.",
      en: "Support and commercial-control workflows lived separately, with no shared system.",
    },
    solution: {
      es: "Se construyó una app sobre Convex que comparte inicio de sesión, menú y base de datos entre ambos módulos.",
      en: "An app on Convex sharing one login, sidebar and database across both modules.",
    },
    results: {
      es: ["Seguimiento operativo centralizado.", "Control comercial integrado.", "Panel unificado de la operación."],
      en: ["Centralized operational tracking.", "Integrated commercial control.", "Unified operations dashboard."],
    },
    stack: ["Next.js", "Convex", "TypeScript", "Tailwind CSS"],
    shots: [],
    updatedAt: RECENT,
  },
  {
    slug: "ventas-en-usa",
    title: same("Ventas en USA"),
    headline: {
      es: "Web comercial para presencia digital y captación",
      en: "Commercial website for digital presence and lead capture",
    },
    summary: {
      es: "Sitio comercial para generar confianza y captar oportunidades en el mercado estadounidense.",
      en: "Commercial site built to earn trust and capture leads in the US market.",
    },
    description: {
      es: "Sitio web comercial creado para reforzar la presencia digital de la marca y convertir visitas en conversaciones de negocio en el mercado estadounidense.",
      en: "Commercial website built to strengthen the brand's digital presence and turn visits into business conversations in the US market.",
    },
    role: { es: "Estrategia digital y desarrollo web", en: "Digital strategy and web development" },
    status: "in-use",
    featured: false,
    isApp: false,
    service: "web",
    problem: {
      es: "La marca necesitaba una presencia web sólida para captar oportunidades fuera de su red.",
      en: "The brand needed a stronger web presence to capture opportunities beyond its network.",
    },
    solution: {
      es: "Se desarrolló una página comercial centrada en una propuesta clara y contacto directo.",
      en: "A commercial website with a clear value proposition and direct contact flow.",
    },
    results: {
      es: ["Mejor presentación digital de la marca.", "Canal claro de contacto comercial.", "Base para futuras campañas de captación."],
      en: ["Stronger digital brand presentation.", "Clear channel for commercial inquiries.", "Foundation for future acquisition campaigns."],
    },
    stack: ["Next.js", "Landing page", "SEO", "Lead generation"],
    shots: [],
    repoUrl: "https://github.com/raor00/VentasUSA",
    updatedAt: EARLIER,
  },
  {
    slug: "dolarya",
    title: same("dolarYA"),
    headline: {
      es: "Consulta de tasas del dólar en Venezuela",
      en: "Dollar rate tracker for Venezuela",
    },
    summary: {
      es: "Consulta rápida de referencias de cambio en Venezuela para decidir precios.",
      en: "Quick exchange rate references for pricing decisions in Venezuela.",
    },
    description: {
      es: "Plataforma para consultar las tasas del dólar en Venezuela, pensada para usuarios y negocios que necesitan referencias actualizadas de forma simple.",
      en: "Platform for dollar rate lookup in Venezuela, for users and businesses that need up-to-date references quickly.",
    },
    role: { es: "Desarrollo full stack y UX de consulta", en: "Full stack development and lookup UX" },
    status: "in-use",
    featured: false,
    isApp: true,
    service: "webapp",
    problem: {
      es: "Los usuarios necesitaban consultar referencias de tipo de cambio de forma confiable y rápida.",
      en: "Users needed fast and reliable access to exchange rate references.",
    },
    solution: {
      es: "Se creó una plataforma ligera de consulta pensada para el uso diario.",
      en: "A lightweight lookup platform structured for daily use.",
    },
    results: {
      es: ["Consulta rápida desde móvil y escritorio.", "Interfaz clara para las referencias cambiarias.", "Producto útil para la operación comercial diaria."],
      en: ["Fast lookup on mobile and desktop.", "Clear interface for exchange references.", "Useful for daily commercial operations."],
    },
    stack: ["Vercel", "Node.js", "APIs"],
    shots: [],
    updatedAt: EARLIER,
  },
  {
    slug: "heavenly-store",
    title: same("heavenly-store"),
    headline: {
      es: "E-commerce full stack orientado a conversión",
      en: "Conversion-driven full stack e-commerce",
    },
    summary: {
      es: "Tienda online propia con catálogo, checkout y una arquitectura que puede crecer.",
      en: "A custom online store with catalog, checkout and room to scale.",
    },
    description: {
      es: "Proyecto e-commerce full stack centrado en la experiencia de compra, la administración del catálogo y una base técnica preparada para crecer.",
      en: "Full stack e-commerce project focused on the purchase experience, catalog management and technical scalability.",
    },
    role: { es: "Arquitectura, frontend y backend", en: "Architecture, frontend and backend" },
    status: "evolving",
    featured: false,
    isApp: false,
    service: "web",
    problem: {
      es: "El negocio necesitaba una tienda online propia con control del catálogo y las ventas.",
      en: "The business needed its own online store with control over catalog and sales.",
    },
    solution: {
      es: "Se implementó una arquitectura e-commerce full stack centrada en conversión y mantenibilidad.",
      en: "A full stack e-commerce architecture focused on conversion and maintainability.",
    },
    results: {
      es: ["Base lista para escalar tráfico pago.", "Mejor experiencia al navegar los productos.", "Estructura preparada para nuevas integraciones."],
      en: ["Foundation ready to scale paid traffic.", "Better product browsing.", "Structure ready for new integrations."],
    },
    stack: ["Next.js", "Supabase", "E-commerce", "Stripe-ready"],
    shots: [],
    updatedAt: EARLIER,
  },
  {
    slug: "mi-gimnasio",
    title: same("Mi Gimnasio"),
    headline: {
      es: "Aplicación para gestionar rutinas y progreso",
      en: "App for workout routines and progress",
    },
    summary: {
      es: "Rutinas, sesiones, estadísticas y progreso del entrenamiento en una app simple.",
      en: "Routines, sessions, stats and training progress in one simple app.",
    },
    description: {
      es: "Aplicación para entrenamiento personal: organiza rutinas y sesiones, registra el progreso y ofrece estadísticas para ganar constancia.",
      en: "Personal training app: it organizes routines and sessions, tracks progress and provides stats to build consistency.",
    },
    role: { es: "Producto, frontend y backend", en: "Product, frontend and backend" },
    status: "evolving",
    featured: false,
    isApp: true,
    service: "webapp",
    problem: {
      es: "Los usuarios no tenían una forma clara de registrar sesiones y ver su progreso real.",
      en: "Users lacked a clear way to log sessions and see real progress over time.",
    },
    solution: {
      es: "Se desarrolló una app con gestión de rutinas, historial de sesiones y métricas de avance.",
      en: "An app with routine management, session history and progression metrics.",
    },
    results: {
      es: ["Seguimiento visual del progreso por períodos.", "Base lista para nuevas funciones premium."],
      en: ["Visual progress tracking across periods.", "Foundation ready for premium features."],
    },
    stack: ["Astro", "TypeScript", "Supabase"],
    shots: [],
    repoUrl: "https://github.com/raor00/mi-gimnasio",
    updatedAt: EARLIER,
  },
  {
    slug: "itools-backup-recovery",
    title: same("iTools"),
    headline: {
      es: "Recuperación y reparación de backups de iPhone",
      en: "iPhone backup recovery and repair tool",
    },
    summary: {
      es: "Herramienta técnica para recuperar y reparar backups dañados de iPhone.",
      en: "Technical tool to recover and repair damaged iPhone backups.",
    },
    description: {
      es: "Herramienta de recuperación y reparación de backups de iPhone para soporte técnico, con procesos guiados para minimizar la pérdida de datos y acelerar las intervenciones.",
      en: "Recovery and repair tool for iPhone backups for technical support, with guided flows to minimize data loss and speed up interventions.",
    },
    role: { es: "Desarrollo de producto y lógica de recuperación", en: "Product development and recovery logic" },
    status: "implemented",
    featured: false,
    isApp: true,
    service: "webapp",
    problem: {
      es: "Recuperar backups dañados requería procesos manuales, lentos y de alto riesgo.",
      en: "Recovering damaged backups relied on slow, high-risk manual processes.",
    },
    solution: {
      es: "Se diseñó una herramienta con flujos técnicos más seguros para recuperar y reparar.",
      en: "A tool with safer technical workflows for backup recovery and repair.",
    },
    results: {
      es: ["Menos pasos manuales en incidentes críticos.", "Mayor consistencia en los procesos de recuperación.", "Base técnica reutilizable para soporte especializado."],
      en: ["Fewer manual steps in critical incidents.", "More consistent recovery workflows.", "Reusable technical foundation for specialized support."],
    },
    stack: ["Electron", "TypeScript", "Python"],
    shots: [],
    updatedAt: EARLIER,
  },
];

export const HOME_CASE_STUDY_SLUGS = ["tropico-wallet", "churupitos-finanzas", "cops-platform", "alquadre"] as const;

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
