/**
 * One fixed colour per provider, shared by every chart. The CSS variables live in globals.css;
 * their slot order passes the colour-blind adjacency and 3:1 contrast checks, so series are
 * stacked in this order. Seven slots at most: any other provider is grouped as "Other".
 */
export const PROVIDER_ORDER = ["anthropic", "nan", "xai", "openai", "opencode-go", "devin", "deepseek"] as const;

export const SERIES_COLORS = PROVIDER_ORDER.map((_, index) => `var(--chart-${index + 1})`);
export const OTHER_COLOR = "var(--chart-other)";

const slotOf = (provider: string): number =>
  (PROVIDER_ORDER as readonly string[]).indexOf(provider === "grok" ? "xai" : provider);

export const hasSlot = (provider: string): boolean => slotOf(provider) >= 0;

export const providerColor = (provider: string): string => SERIES_COLORS[slotOf(provider)] ?? OTHER_COLOR;

/** Display order of providers: fixed slot first, unmapped ones last. */
export const providerRank = (provider: string): number => (hasSlot(provider) ? slotOf(provider) : PROVIDER_ORDER.length);

/**
 * Colours for the model series on screen. Each model asks for its provider's colour and takes the
 * next free slot when another one holds it, so two series never share a colour. Pass the models in
 * a stable order (all-time volume) to keep the assignment steady across periods.
 */
export function modelColors(models: readonly { key: string; provider: string }[]): Map<string, string> {
  const taken = new Set<number>();
  const colors = new Map<string, string>();
  for (const { key, provider } of models) {
    let slot = Math.max(0, slotOf(provider));
    for (let step = 0; step < SERIES_COLORS.length && taken.has(slot); step += 1) slot = (slot + 1) % SERIES_COLORS.length;
    colors.set(key, taken.has(slot) ? OTHER_COLOR : SERIES_COLORS[slot]);
    taken.add(slot);
  }
  return colors;
}
