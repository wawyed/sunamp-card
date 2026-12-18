import type { InfoItem, States } from './types';

export const DASH = '–';

/** The state as text, or null when it is missing, unavailable, unknown or empty. */
export function raw(states: States | undefined, id: string | undefined): string | null {
  const s = id && states ? states[id] : undefined;
  if (!s || s.state === undefined || s.state === null) return null;
  const v = String(s.state);
  return ['unavailable', 'unknown', 'none', ''].includes(v.toLowerCase()) ? null : v;
}

export function num(states: States | undefined, id: string | undefined): number | null {
  const v = raw(states, id);
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export const attrs = (states: States | undefined, id: string | undefined): Record<string, unknown> =>
  (states && id && states[id] && states[id].attributes) || {};

const unitOf = (states: States | undefined, id: string | undefined) =>
  attrs(states, id).unit_of_measurement as string | undefined;

/** Power in W; kW and MW sensors are converted. Missing unit = W. */
export function watts(states: States | undefined, id: string | undefined): number | null {
  const n = num(states, id);
  if (n === null) return null;
  const u = String(unitOf(states, id) || 'W').toLowerCase();
  return u === 'kw' ? n * 1000 : u === 'mw' ? n * 1e6 : n;
}

export function power(w: number | null | undefined): string {
  if (w === null || w === undefined) return DASH;
  return Math.abs(w) < 999.5 ? `${Math.round(w)} W` : `${(w / 1000).toFixed(1)} kW`;
}

export const temp = (n: number | null | undefined, unit?: string): string =>
  n === null || n === undefined ? DASH : `${n.toFixed(1)} ${unit || '°C'}`;

const PER_MINUTE: Record<string, number> = { s: 1 / 60, min: 1, h: 60, d: 1440 };

/** Minutes from a duration sensor (s, min, h, d) or a timestamp of when it will be ready. */
export function duration(states: States | undefined, id: string | undefined, nowMs: number): number | null {
  const v = raw(states, id);
  if (v === null) return null;
  const a = attrs(states, id);
  const unit = a.unit_of_measurement as string | undefined;
  if (a.device_class === 'timestamp' || (!unit && !Number.isFinite(Number(v)))) {
    const t = Date.parse(v);
    if (!Number.isFinite(t)) return null;
    return Math.max(0, Math.round((t - nowMs) / 60000));
  }
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  const f = PER_MINUTE[unit || 'min'];
  return f === undefined ? null : Math.max(0, Math.round(n * f));
}

/** kWh with 1 decimal; Wh and MWh are converted, any other unit is shown as it is. */
export function energyText(e: number, unit?: string): string {
  const u = unit || 'kWh';
  if (u === 'Wh') return `${(e / 1000).toFixed(1)} kWh`;
  if (u === 'MWh') return `${(e * 1000).toFixed(1)} kWh`;
  return `${e.toFixed(1)} ${u}`;
}

export function minutes(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60),
    r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

/** "<value>[ <unit>]": numbers of 10 or more and whole numbers without decimals, others 1 decimal; text as it is. */
export function withUnit(states: States, id: string): string {
  const v = raw(states, id);
  if (v === null) return DASH;
  const n = Number(v);
  const val = Number.isFinite(n)
    ? Math.abs(n) >= 10 || Number.isInteger(n)
      ? String(Math.round(n))
      : n.toFixed(1)
    : v;
  const u = unitOf(states, id);
  return u ? `${val} ${u}` : val;
}

export function infoText(states: States, i: InfoItem): string {
  const t = withUnit(states, i.entity);
  return t !== DASH && i.label ? `${t} ${i.label}` : t;
}
