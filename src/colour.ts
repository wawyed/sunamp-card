const hex2rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (c: number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

function mix(a: string, b: string, f: number): string {
  const x = hex2rgb(a),
    y = hex2rgb(b),
    k = Math.min(1, Math.max(0, f));
  return rgb2hex(x.map((v, i) => v + (y[i] - v) * k));
}

const SOLID_COLD = '#01579b',
  SOLID_WARM = '#4fc3f7',
  MOLTEN_LOW = '#ffa726',
  MOLTEN_HOT = '#e64a19';
const MIXED_LOW = '#ffe082',
  MIXED_HIGH = '#ffca28';
export const UNAVAILABLE = '#5f6368';

/** Follows the phase bands: blues for solid (melt-18 .. melt-4), light amber to amber for mixed
 * (melt-4 .. melt+2), oranges to red for molten (melt+2 .. melt+14). */
export function color(t: number, melt: number): string {
  if (t < melt - 4) return mix(SOLID_COLD, SOLID_WARM, (t - (melt - 18)) / 14);
  if (t < melt + 2) return mix(MIXED_LOW, MIXED_HIGH, (t - (melt - 4)) / 6);
  return mix(MOLTEN_LOW, MOLTEN_HOT, (t - (melt + 2)) / 12);
}

/** Dark text on light colours, white on dark ones (relative luminance). */
export function textOn(hex: string): string {
  const [r, g, b] = hex2rgb(hex).map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#1c1c1e' : '#fff';
}

/** Phase from a temperature alone. The material rests on a plateau a little below its melt point whether it
 * is mostly melted or mostly frozen, so the band melt-4 .. melt+2 is "mixed". */
export function phaseWord(t: number, melt: number): 'solid' | 'mixed' | 'molten' {
  if (t < melt - 4) return 'solid';
  return t < melt + 2 ? 'mixed' : 'molten';
}
