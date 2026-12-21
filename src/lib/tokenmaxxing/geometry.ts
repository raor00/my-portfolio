export const PLOT_WIDTH = 1000;
export const PLOT_HEIGHT = 300;

export interface Stack {
  /** Upper and lower edge of each series, in the same order as the input. */
  bands: { top: [number, number][]; bottom: [number, number][] }[];
  totals: number[];
  max: number;
}

const round = (value: number): number => Math.round(value * 100) / 100;

/**
 * Stacked area edges in SVG coordinates. Points are joined with straight segments: a smoothed
 * curve overshoots between days and would draw usage below zero.
 */
export function stackSeries(values: readonly (readonly number[])[], count: number): Stack {
  const totals = Array.from({ length: count }, (_, index) =>
    values.reduce((sum, series) => sum + Math.max(0, series[index] ?? 0), 0),
  );
  const max = Math.max(0, ...totals);
  const x = (index: number) => round(count <= 1 ? PLOT_WIDTH / 2 : (index * PLOT_WIDTH) / (count - 1));
  const y = (value: number) => round(PLOT_HEIGHT - (max > 0 ? (value / max) * PLOT_HEIGHT : 0));
  const base = new Array<number>(count).fill(0);

  const bands = values.map((series) => {
    const top: [number, number][] = [];
    const bottom: [number, number][] = [];
    for (let index = 0; index < count; index += 1) {
      bottom.push([x(index), y(base[index])]);
      base[index] += Math.max(0, series[index] ?? 0);
      top.push([x(index), y(base[index])]);
    }
    return { top, bottom };
  });

  return { bands, totals, max };
}

export const areaPath = ({ top, bottom }: Stack["bands"][number]): string =>
  `M${[...top, ...[...bottom].reverse()].map((point) => point.join(",")).join("L")}Z`;
