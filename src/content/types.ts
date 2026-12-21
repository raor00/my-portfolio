export type Lang = "es" | "en";

export const LANGS = ["es", "en"] as const satisfies readonly Lang[];

export type Localized<T = string> = { es: T; en: T };
