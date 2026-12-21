/** Ids are interpolated into inline scripts, so anything off-format counts as unset. */
const valid = (value: string | undefined, format: RegExp): string | undefined =>
  value && format.test(value) ? value : undefined;

export const gaId = (value = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) => valid(value, /^G-[A-Z0-9]{4,20}$/);
export const pixelId = (value = process.env.NEXT_PUBLIC_META_PIXEL_ID) => valid(value, /^\d{5,20}$/);
