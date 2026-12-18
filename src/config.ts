import type { Config } from './types';

const DEFAULTS = { melt_point: 58, active_threshold: 50, settle_minutes: 20, low_temp: 45 };

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Checks the YAML config and fills in defaults. Throws `sunamp-card: <what is wrong>`. */
export function normalizeConfig(raw: unknown): Config {
  const err = (m: string): never => {
    throw new Error(`sunamp-card: ${m}`);
  };
  if (!raw || typeof raw !== 'object') return err('config is missing');
  const given = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined && v !== null));
  const c = { ...DEFAULTS, ...given } as Record<string, unknown>;
  if (c.temperatures === undefined) c.temperatures = [];
  if (c.info === undefined) c.info = [];
  if (c.buttons === undefined) c.buttons = [];
  if (!Array.isArray(c.temperatures)) err('temperatures must be a list of entities, top to bottom');
  if (!Array.isArray(c.info)) err('info must be a list');
  if (!Array.isArray(c.buttons)) err('buttons must be a list');
  const temps = c.temperatures as unknown[];
  if (!c.percent && temps.length === 0) err('set percent or at least one temperature');
  if (temps.some((t) => typeof t !== 'string' || !t)) err('temperatures must be entity ids');
  if (!isNumber(c.melt_point)) err('melt_point must be a number');
  if (!isNumber(c.settle_minutes) || c.settle_minutes < 0) err('settle_minutes must be a number, 0 or more');
  if (!isNumber(c.active_threshold)) err('active_threshold must be a number');
  if (!isNumber(c.low_temp)) err('low_temp must be a number');
  (c.info as Array<{ entity?: unknown } | null>).forEach((i, n) => {
    if (!i || !i.entity) err(`info ${n + 1} needs an entity`);
  });
  (c.buttons as Array<{ tap_action?: unknown } | null>).forEach((b, n) => {
    if (!b || !b.tap_action) err(`button ${n + 1} needs a tap_action`);
  });
  return c as Config;
}
